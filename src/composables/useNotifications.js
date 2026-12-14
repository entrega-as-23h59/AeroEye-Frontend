import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { getSession } from '../data/mockAuth'
import { useOperationsContext } from './useOperationsContext'

const ALLOWED_ROLES = new Set(['admin', 'manager', 'operator'])

const seenAnomalyIds = ref(new Set())
const simulatedAlerts = ref([])
const isPulseDismissed = ref(false)
const knownAlertIds = ref(new Set())

export function resetNotificationsState() {
  seenAnomalyIds.value = new Set()
  simulatedAlerts.value = []
  knownAlertIds.value = new Set()
  isPulseDismissed.value = false
}

export function useNotifications() {
  const router = useRouter()
  const { summaryStats, visibleAnomalies, selectedFactoryId } = useOperationsContext()

  const role = computed(() => getSession()?.user?.role || null)
  const canShowBell = computed(() => ALLOWED_ROLES.has(role.value))

  const allAlertsList = computed(() => {
    const base = Array.isArray(visibleAnomalies?.value) ? visibleAnomalies.value : []
    return [...simulatedAlerts.value, ...base]
  })

  watch(
    allAlertsList,
    (list) => {
      const nextKnown = new Set(knownAlertIds.value)
      let foundBrandNew = false

      for (const item of list) {
        if (item?.id == null) continue
        const key = String(item.id)
        if (!nextKnown.has(key) && !seenAnomalyIds.value.has(key)) {
          foundBrandNew = true
        }
        nextKnown.add(key)
      }

      knownAlertIds.value = nextKnown
      if (foundBrandNew) {
        isPulseDismissed.value = false
      }
    },
    { immediate: true }
  )

  const alertsList = computed(() =>
    allAlertsList.value.filter((anomaly) => {
      if (anomaly?.id == null) return true
      return !seenAnomalyIds.value.has(String(anomaly.id))
    })
  )

  const totalOpenCount = computed(() => {
    if (!canShowBell.value) return 0
    if (allAlertsList.value.length > 0) {
      return alertsList.value.length
    }
    return Math.max(0, Number(summaryStats?.value?.openAnomalies ?? 0))
  })

  const hasUnseenAnomaly = computed(() => {
    if (!canShowBell.value || isPulseDismissed.value) return false
    if (allAlertsList.value.length > 0) {
      return alertsList.value.length > 0
    }
    return Number(summaryStats?.value?.openAnomalies ?? 0) > 0
  })

  function markAnomalyAsSeen(anomalyId) {
    if (anomalyId == null) return
    const key = String(anomalyId)
    const next = new Set(seenAnomalyIds.value)
    next.add(key)
    seenAnomalyIds.value = next
    simulatedAlerts.value = simulatedAlerts.value.filter(
      (a) => String(a.id) !== key
    )
    isPulseDismissed.value = true
  }

  function pushSimulatedAnomaly(anomaly) {
    if (!canShowBell.value) return
    const id =
      typeof anomaly === 'object' && anomaly !== null
        ? (anomaly.id ?? `sim-${Date.now()}`)
        : (anomaly ?? `sim-${Date.now()}`)

    const item =
      typeof anomaly === 'object' && anomaly !== null
        ? { ...anomaly, id }
        : {
            id,
            title: 'Nova anomalia detetada',
            machine_name: 'Máquina simulada',
            machine_code: 'SIM-01',
            registered_value: 'Alerta ativo',
          }

    const key = String(id)
    const nextSeen = new Set(seenAnomalyIds.value)
    nextSeen.delete(key)
    seenAnomalyIds.value = nextSeen

    const nextKnown = new Set(knownAlertIds.value)
    nextKnown.add(key)
    knownAlertIds.value = nextKnown

    simulatedAlerts.value = [
      item,
      ...simulatedAlerts.value.filter((a) => String(a.id) !== key),
    ]
    isPulseDismissed.value = false
  }

  function goToAnomalies(anomaly = null) {
    if (anomaly?.id != null) {
      markAnomalyAsSeen(anomaly.id)

      if (
        selectedFactoryId &&
        selectedFactoryId.value !== 'all' &&
        anomaly.factory_id != null &&
        String(selectedFactoryId.value) !== String(anomaly.factory_id)
      ) {
        selectedFactoryId.value = anomaly.factory_id
      }
    } else {
      isPulseDismissed.value = true
    }

    if (!router) return

    if (anomaly?.id != null) {
      router.push({
        name: 'anomalies',
        query: { anomalyId: String(anomaly.id) },
      })
      return
    }

    router.push({ name: 'anomalies' })
  }

  watch(canShowBell, (allowed) => {
    if (!allowed) {
      simulatedAlerts.value = []
      isPulseDismissed.value = false
    }
  })

  return {
    canShowBell,
    totalOpenCount,
    hasUnseenAnomaly,
    alertsList,
    markAnomalyAsSeen,
    pushSimulatedAnomaly,
    goToAnomalies,
    resetNotificationsState,
  }
}