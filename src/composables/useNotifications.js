import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { getSession } from '../services/auth'
import { useOperationsContext } from './useOperationsContext'

const ALLOWED_ROLES = new Set(['admin', 'manager', 'operator'])
const STORAGE_PREFIX = 'aeroeye_notifications_v1'

const seenAnomalyIds = ref(new Set())
const baselineKeys = ref(new Set())
const hasInitializedBaseline = ref(false)
const activeStorageKey = ref(null)

const realtimeAlerts = ref([])
const isPulseDismissed = ref(false)
const activeChannels = new Map()

function toNumericId(value) {
  if (value == null || typeof value === 'boolean') return null
  const str = String(value).trim()
  if (!/^\d+$/.test(str)) return null
  const num = Number(str)
  return Number.isSafeInteger(num) && num > 0 ? num : null
}

function isResolvedAnomaly(item) {
  if (!item || typeof item !== 'object') return false
  return (
    item.is_resolved === true ||
    item.status === 'resolved' ||
    item.solved_at != null
  )
}

function getItemKey(item) {
  if (!item || typeof item !== 'object') return String(item)
  const numericId = toNumericId(item.anomaly_id ?? item.id)
  if (numericId != null) return `anomaly:${numericId}`
  const historyId = toNumericId(item.history_id)
  if (historyId != null) return `history:${historyId}`
  return String(item.id ?? '')
}

function getFactoryId(item) {
  if (!item || typeof item !== 'object') return null
  return toNumericId(item.factory_id ?? item.machine?.factory_id)
}

function buildStorageKey(user, enterpriseId) {
  if (!user?.id) return null
  const ent = enterpriseId != null ? String(enterpriseId) : 'all'
  return `${STORAGE_PREFIX}:user:${user.id}:ent:${ent}`
}

function readPersistedState(storageKey) {
  if (!storageKey || typeof window === 'undefined') {
    return { seen: new Set(), baseline: new Set(), initialized: false }
  }
  try {
    const raw = window.localStorage.getItem(storageKey)
    if (!raw) {
      return { seen: new Set(), baseline: new Set(), initialized: false }
    }
    const parsed = JSON.parse(raw)
    return {
      seen: new Set(Array.isArray(parsed?.seen) ? parsed.seen : []),
      baseline: new Set(Array.isArray(parsed?.baseline) ? parsed.baseline : []),
      initialized: Boolean(parsed?.initialized),
    }
  } catch {
    return { seen: new Set(), baseline: new Set(), initialized: false }
  }
}

function persistState(storageKey) {
  if (!storageKey || typeof window === 'undefined') return
  try {
    window.localStorage.setItem(
      storageKey,
      JSON.stringify({
        seen: Array.from(seenAnomalyIds.value),
        baseline: Array.from(baselineKeys.value),
        initialized: hasInitializedBaseline.value,
      })
    )
  } catch {
    // ignora erros de quota/storage
  }
}

export function disconnectAnomalyChannels() {
  const echo = window.Echo
  for (const [channelName, channel] of activeChannels.entries()) {
    try {
      channel?.stopListening?.('.anomalies.detected')
      echo?.leave?.(channelName)
    } catch {
      // ignora erros ao desmontar
    }
  }
  activeChannels.clear()
}

export function resetNotificationsState({ clearStorage = false } = {}) {
  if (clearStorage && activeStorageKey.value && typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(activeStorageKey.value)
    } catch {
      // ignora
    }
  }
  seenAnomalyIds.value = new Set()
  baselineKeys.value = new Set()
  hasInitializedBaseline.value = false
  realtimeAlerts.value = []
  isPulseDismissed.value = false
  disconnectAnomalyChannels()
}

function collectFactoryIds(factoriesList, visibleAnomaliesList, summary, sessionUser) {
  const ids = new Set()

  const pushId = (val) => {
    const n = toNumericId(val)
    if (n != null) ids.add(n)
  }

  if (Array.isArray(factoriesList)) {
    for (const f of factoriesList) pushId(f?.id ?? f?.factory_id)
  }
  if (Array.isArray(visibleAnomaliesList)) {
    for (const a of visibleAnomaliesList) pushId(a?.factory_id ?? a?.machine?.factory_id)
  }
  if (summary && typeof summary === 'object') {
    pushId(summary.factory_id)
    if (Array.isArray(summary.factories)) {
      for (const f of summary.factories) pushId(f?.id ?? f?.factory_id)
    }
  }
  if (sessionUser && typeof sessionUser === 'object') {
    pushId(sessionUser.factory_id)
    if (Array.isArray(sessionUser.factories)) {
      for (const f of sessionUser.factories) pushId(f?.id ?? f?.factory_id)
    }
  }

  return Array.from(ids)
}

export function useNotifications() {
  const router = useRouter()
  const {
    summaryStats,
    visibleAnomalies,
    selectedFactoryId,
    currentEnterprise,
    factories,
  } = useOperationsContext()

  const echoTick = ref(0)

  const sessionUser = computed(() => getSession()?.user || null)
  const role = computed(() => sessionUser.value?.role || null)
  const canShowBell = computed(() => ALLOWED_ROLES.has(role.value))

  // Sincroniza baseline e lidas por utilizador + empresa ativa
  watch(
    [() => sessionUser.value?.id, () => currentEnterprise.value?.id],
    () => {
      const key = buildStorageKey(sessionUser.value, currentEnterprise.value?.id)
      activeStorageKey.value = key
      const persisted = readPersistedState(key)
      seenAnomalyIds.value = persisted.seen
      baselineKeys.value = persisted.baseline
      hasInitializedBaseline.value = persisted.initialized
      realtimeAlerts.value = []
      isPulseDismissed.value = false
    },
    { immediate: true }
  )

  // Na primeira carga do summary, regista o estado atual como baseline (sem despejar histórico)
  watch(
    visibleAnomalies,
    (list) => {
      if (!canShowBell.value) return
      const items = Array.isArray(list) ? list : []
      if (items.length === 0 && !hasInitializedBaseline.value) return

      const openKeys = items
        .filter((item) => !isResolvedAnomaly(item))
        .map(getItemKey)
        .filter(Boolean)

      if (!hasInitializedBaseline.value) {
        baselineKeys.value = new Set(openKeys)
        hasInitializedBaseline.value = true
        persistState(activeStorageKey.value)
        return
      }

      // Se alguma anomalia ficou resolvida entretanto, remove-a das notificações em tempo real
      const resolvedKeys = new Set(
        items.filter(isResolvedAnomaly).map(getItemKey).filter(Boolean)
      )
      if (resolvedKeys.size > 0) {
        realtimeAlerts.value = realtimeAlerts.value.filter(
          (a) => !resolvedKeys.has(getItemKey(a))
        )
      }
    },
    { immediate: true }
  )

  const alertsList = computed(() => {
    if (!canShowBell.value) return []

    const seenKeys = new Set()
    const result = []

    for (const item of realtimeAlerts.value) {
      if (isResolvedAnomaly(item)) continue
      const key = getItemKey(item)
      if (!key) continue
      if (seenKeys.has(key) || seenAnomalyIds.value.has(key)) continue
      seenKeys.add(key)
      result.push(item)
    }

    return result
  })

  const totalOpenCount = computed(() => {
    if (!canShowBell.value) return 0
    return alertsList.value.length
  })

  const hasUnseenAnomaly = computed(() => {
    if (!canShowBell.value || isPulseDismissed.value) return false
    return alertsList.value.length > 0
  })

  function markAnomalyAsSeen(anomalyOrId) {
    if (anomalyOrId == null) return
    const key =
      typeof anomalyOrId === 'object'
        ? getItemKey(anomalyOrId)
        : getItemKey({ id: anomalyOrId })
    if (!key) return

    const next = new Set(seenAnomalyIds.value)
    next.add(key)
    seenAnomalyIds.value = next

    realtimeAlerts.value = realtimeAlerts.value.filter(
      (a) => getItemKey(a) !== key
    )

    if (alertsList.value.length === 0) {
      isPulseDismissed.value = true
    }

    persistState(activeStorageKey.value)
  }

  function clearNotifications() {
    const next = new Set(seenAnomalyIds.value)
    for (const item of realtimeAlerts.value) {
      const key = getItemKey(item)
      if (key) next.add(key)
    }
    seenAnomalyIds.value = next
    realtimeAlerts.value = []
    isPulseDismissed.value = true
    persistState(activeStorageKey.value)
  }

  function pushRealtimeAnomaly(anomaly) {
    if (!canShowBell.value) return

    const rawObj =
      typeof anomaly === 'object' && anomaly !== null
        ? { ...anomaly }
        : {
            id: `rt-${Date.now()}`,
            title: 'Nova anomalia detetada',
            machine_name: 'Máquina',
            machine_code: 'RT-01',
            registered_value: 'Alerta ativo',
          }

    if (isResolvedAnomaly(rawObj)) return

    const numericId = toNumericId(rawObj.anomaly_id ?? rawObj.id)
    const historyId = toNumericId(rawObj.history_id)
    const factoryId = getFactoryId(rawObj)

    const item = {
      ...rawObj,
      id:
        rawObj.id ??
        (numericId != null
          ? numericId
          : historyId != null
            ? `history-${historyId}`
            : `rt-${Date.now()}`),
      factory_id: factoryId ?? rawObj.factory_id ?? null,
      history_id: historyId ?? rawObj.history_id ?? null,
    }

    const key = getItemKey(item)

    // Se já existia na baseline inicial e não veio com flag explícita de evento novo, ignora
    if (
      !rawObj.__fromEvent &&
      hasInitializedBaseline.value &&
      baselineKeys.value.has(key) &&
      !seenAnomalyIds.value.has(key)
    ) {
      return
    }

    const nextSeen = new Set(seenAnomalyIds.value)
    nextSeen.delete(key)
    seenAnomalyIds.value = nextSeen

    realtimeAlerts.value = [
      item,
      ...realtimeAlerts.value.filter((a) => getItemKey(a) !== key),
    ]
    isPulseDismissed.value = false
    persistState(activeStorageKey.value)
  }

  function pushSimulatedAnomaly(anomaly) {
    pushRealtimeAnomaly({ ...anomaly, __fromEvent: true })
  }

  function handleAnomaliesDetected(payload, fallbackFactoryId) {
    const factoryId = getFactoryId(payload) ?? toNumericId(fallbackFactoryId)
    const historyId = toNumericId(payload?.history_id)
    const list = Array.isArray(payload?.anomalies) ? payload.anomalies : []

    if (list.length === 0) {
      pushRealtimeAnomaly({
        __fromEvent: true,
        id: historyId != null ? `history-${historyId}` : `rt-${Date.now()}`,
        factory_id: factoryId,
        history_id: historyId,
        machine_id: toNumericId(payload?.machine_id),
        machine_name: payload?.machine_name ?? 'Máquina',
        registered_temperature: payload?.registered_temperature,
        registered_noise: payload?.registered_noise,
        recorded_at: payload?.recorded_at,
      })
      return
    }

    for (const anomaly of list) {
      const anomalyId = toNumericId(anomaly?.id ?? anomaly?.anomaly_id)
      pushRealtimeAnomaly({
        ...anomaly,
        __fromEvent: true,
        id: anomalyId ?? anomaly?.id ?? `rt-${Date.now()}`,
        factory_id: factoryId,
        history_id: historyId,
        machine_id: toNumericId(payload?.machine_id),
        machine_name: payload?.machine_name ?? 'Máquina',
        registered_temperature: payload?.registered_temperature,
        registered_noise: payload?.registered_noise,
        recorded_at: payload?.recorded_at,
      })
    }
  }

  function syncAnomalyChannels(factoryIds = []) {
    const echo = window.Echo
    if (!echo || !canShowBell.value) {
      disconnectAnomalyChannels()
      return
    }

    const targetIds = new Set(
      (factoryIds || [])
        .map((id) => toNumericId(id))
        .filter((id) => id != null)
    )

    for (const [channelName, channel] of activeChannels.entries()) {
      const factoryId = toNumericId(channelName.match(/^factories\.(\d+)$/)?.[1])
      if (!targetIds.has(factoryId)) {
        channel?.stopListening?.('.anomalies.detected')
        echo.leave(channelName)
        activeChannels.delete(channelName)
      }
    }

    for (const factoryId of targetIds) {
      const channelName = `factories.${factoryId}`
      if (activeChannels.has(channelName)) continue

      const channel = echo
        .private(channelName)
        .listen('.anomalies.detected', (payload) => {
          handleAnomaliesDetected(payload, factoryId)
        })

      activeChannels.set(channelName, channel)
    }
  }

  const targetFactoryIds = computed(() =>
    collectFactoryIds(
      factories?.value,
      visibleAnomalies?.value,
      summaryStats?.value,
      sessionUser.value
    )
  )

  watch(
    [canShowBell, targetFactoryIds, echoTick],
    ([allowed, ids]) => {
      if (!allowed) {
        realtimeAlerts.value = []
        isPulseDismissed.value = false
        disconnectAnomalyChannels()
        return
      }
      syncAnomalyChannels(ids)
    },
    { immediate: true }
  )

  const echoPollId = window.setInterval(() => {
    if (!canShowBell.value) return
    if (!window.Echo) return
    if (targetFactoryIds.value.length > 0 && activeChannels.size === 0) {
      echoTick.value += 1
    }
  }, 1500)

  onBeforeUnmount(() => {
    window.clearInterval(echoPollId)
  })

  function goToAnomalies(anomaly = null) {
    if (anomaly != null) {
      markAnomalyAsSeen(anomaly)

      const factoryId = getFactoryId(anomaly)
      if (
        selectedFactoryId &&
        selectedFactoryId.value !== 'all' &&
        factoryId != null &&
        String(selectedFactoryId.value) !== String(factoryId)
      ) {
        selectedFactoryId.value = factoryId
      }
    } else {
      isPulseDismissed.value = true
    }

    if (!router) return

    const anomalyId = toNumericId(anomaly?.anomaly_id ?? anomaly?.id)
    const historyId = toNumericId(anomaly?.history_id)
    const factoryId = getFactoryId(anomaly)

    const query = {}
    if (anomalyId != null) query.anomalyId = String(anomalyId)
    else if (historyId != null) query.historyId = String(historyId)
    if (factoryId != null) query.factoryId = String(factoryId)

    router.push({
      name: 'anomalies',
      query,
    })
  }

  return {
    canShowBell,
    totalOpenCount,
    hasUnseenAnomaly,
    alertsList,
    markAnomalyAsSeen,
    clearNotifications,
    pushRealtimeAnomaly,
    pushSimulatedAnomaly,
    syncAnomalyChannels,
    disconnectAnomalyChannels,
    goToAnomalies,
    resetNotificationsState,
  }
}
