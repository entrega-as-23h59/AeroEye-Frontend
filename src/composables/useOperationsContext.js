import { computed, ref, watch } from 'vue'
import { MOCK_FACTORY_USERS } from '../data/mockDb'
import { getSession } from '../data/mockAuth'
import {
  getDashboardSummary,
  getUserEnterprise,
} from '../data/mockDashboard'
import { getEnterprises } from '../data/mockManagement/mockEnterprise'

const FACTORY_SCOPED_ROLES = new Set(['manager', 'operator'])
const NON_OPERATIONAL_ROLES = new Set(['technician', 'super_admin'])

const enterprises = ref([])
const selectedEnterpriseId = ref('all')
const selectedFactoryId = ref('all')
const isLoadingSummary = ref(false)
const summaryError = ref('')

const summaryData = ref({
  enterprise: null,
  enterpriseFactories: [],
  currentFactory: null,
  factoriesWithStats: [],
  anomalies: [],
  stats: {
    totalFactories: 0,
    totalMachines: 0,
    operationalMachines: 0,
    anomalousMachines: 0,
    openAnomalies: 0,
    healthPercentage: 100,
  },
})

// Evita inicialização duplicada e ignora respostas de pedidos antigos.
let initialized = false
let latestRequestId = 0

// Vai buscar o utilizador ativo.
function getSessionUser() {
  return getSession()?.user || null
}

// Id's das fábricas do user ativo(se for 'manager' ou 'operator').
function getAllowedFactoryIdsForUser(user) {
  if (!user || !FACTORY_SCOPED_ROLES.has(user.role)) {
    return null
  }

  if (Array.isArray(user.factory_ids)) {
    return Array.from(
      new Set(
        user.factory_ids
          .map((id) => Number(id))
          .filter((id) => !Number.isNaN(id) && id > 0)
      )
    )
  }

  return Array.from(
    new Set(
      MOCK_FACTORY_USERS
        .filter((rel) => Number(rel.user_id) === Number(user.id))
        .map((rel) => Number(rel.factory_id))
        .filter((id) => !Number.isNaN(id) && id > 0)
    )
  )
}

// Atualiza a lista de empresas disponíveis.
async function refreshEnterprises() {
  try {
    enterprises.value = await getEnterprises()
  } catch {
    enterprises.value = []
  }
}

// Atualiza resumo operacional conforme sessão, permissões e filtros selecionados.
async function refreshSummary() {
  const user = getSessionUser()

  if (NON_OPERATIONAL_ROLES.has(user?.role)) {
    isLoadingSummary.value = false
    return
  }

  const allowedIds = getAllowedFactoryIdsForUser(user)
  if (allowedIds && selectedFactoryId.value !== 'all') {
    const allowedSet = new Set(allowedIds)
    if (!allowedSet.has(Number(selectedFactoryId.value))) {
      selectedFactoryId.value = 'all'
      return
    }
  }

  const requestId = ++latestRequestId
  isLoadingSummary.value = true
  summaryError.value = ''

  try {
    const data = await getDashboardSummary({
      enterpriseId: selectedEnterpriseId.value,
      factoryId: selectedFactoryId.value,
      userId: user?.id ?? null,
    })

    if (requestId !== latestRequestId) return
    summaryData.value = data
  } catch (err) {
    if (requestId !== latestRequestId) return
    summaryError.value = err?.message || 'Não foi possível carregar o resumo operacional.'
  } finally {
    if (requestId === latestRequestId) {
      isLoadingSummary.value = false
    }
  }
}

// Carrega empresas, define filtros iniciais e obtém o primeiro resumo.
async function initContext() {
  if (initialized) return
  initialized = true

  const user = getSessionUser()
  if (NON_OPERATIONAL_ROLES.has(user?.role)) {
    return
  }

  await refreshEnterprises()

  const allowedIds = getAllowedFactoryIdsForUser(user)
  const initialFactoryId =
    allowedIds && allowedIds.length === 1 ? allowedIds[0] : 'all'

  let initialEnterpriseId = 'all'
  if (user?.id) {
    const userEnterprise = await getUserEnterprise(user.id)
    initialEnterpriseId =
      userEnterprise?.id ?? enterprises.value[0]?.id ?? 'all'
  } else {
    initialEnterpriseId = enterprises.value.length > 0 ? 'all' : null
  }

  selectedFactoryId.value = initialFactoryId
  selectedEnterpriseId.value = initialEnterpriseId

  await refreshSummary()
}

// Repõe o estado do contexto operacional.
export function resetOperationsContext() {
  initialized = false
  latestRequestId = 0
  isLoadingSummary.value = false
  summaryError.value = ''
  enterprises.value = []
  selectedEnterpriseId.value = 'all'
  selectedFactoryId.value = 'all'
  summaryData.value = {
    enterprise: null,
    enterpriseFactories: [],
    currentFactory: null,
    factoriesWithStats: [],
    anomalies: [],
    stats: {
      totalFactories: 0,
      totalMachines: 0,
      operationalMachines: 0,
      anomalousMachines: 0,
      openAnomalies: 0,
      healthPercentage: 100,
    },
  }
}

// Recarrega o resumo sempre que os filtros de empresa ou fábrica mudam.
watch([selectedEnterpriseId, selectedFactoryId], () => {
  if (initialized) {
    refreshSummary()
  }
})

// Expõe estado reativo e ações do contexto operacional.
export function useOperationsContext() {
  initContext()

  const allowedFactoryIds = computed(() =>
    getAllowedFactoryIdsForUser(getSessionUser())
  )
  const currentEnterprise = computed(() => summaryData.value.enterprise)
  const enterpriseFactories = computed(
    () => summaryData.value.enterpriseFactories
  )
  const currentFactory = computed(() => summaryData.value.currentFactory)
  const factoriesWithStats = computed(
    () => summaryData.value.factoriesWithStats
  )
  const visibleAnomalies = computed(() => summaryData.value.anomalies)
  const summaryStats = computed(() => summaryData.value.stats)

  // Altera empresa ativa e limpa fábrica selecionada (bloqueado para manager/operator).
  function setEnterprise(enterpriseId) {
    if (enterpriseId == null) return
    const user = getSessionUser()
    if (user && FACTORY_SCOPED_ROLES.has(user.role)) {
      return
    }
    selectedEnterpriseId.value =
      enterpriseId === 'all' ? 'all' : Number(enterpriseId)
    selectedFactoryId.value = 'all'
  }

  // Altera fábrica ativa se estiver dentro das fábricas permitidas.
  function setFactory(factoryId) {
    if (factoryId === 'all') {
      selectedFactoryId.value = 'all'
      return
    }
    const numericId = Number(factoryId)
    const allowed = allowedFactoryIds.value
    if (allowed && !allowed.includes(numericId)) {
      return
    }
    selectedFactoryId.value = numericId
  }

  // Atualiza empresas e resumo operacional em paralelo.
  async function syncAll() {
    await Promise.all([refreshEnterprises(), refreshSummary()])
  }

  return {
    enterprises,
    allowedFactoryIds,
    currentEnterprise,
    enterpriseFactories,
    currentFactory,
    selectedEnterpriseId,
    selectedFactoryId,
    factoriesWithStats,
    visibleAnomalies,
    summaryStats,
    isLoadingSummary,
    summaryError,
    setEnterprise,
    setFactory,
    refreshSummary: syncAll,
  }
}