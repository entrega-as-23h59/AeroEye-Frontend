import { computed, ref, watch } from 'vue'
import { getSession } from '../data/mockAuth'
import {
  getDashboardSummary,
  getUserEnterprise,
} from '../data/mockDashboard'

const selectedEnterpriseId = ref(null)
const selectedFactoryId = ref('all')
const isLoadingSummary = ref(false)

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

let initialized = false
let latestRequestId = 0

// Vai buscar o resumo atualizado da empresa/fábrica.
async function refreshSummary() {
  const requestId = ++latestRequestId
  isLoadingSummary.value = true

  try {
    const data = await getDashboardSummary({
      enterpriseId: selectedEnterpriseId.value,
      factoryId: selectedFactoryId.value,
    })

    if (requestId === latestRequestId) {
      summaryData.value = data
    }
  } finally {
    if (requestId === latestRequestId) {
      isLoadingSummary.value = false
    }
  }
}

// Arranque inicial.
async function initContext() {
  if (initialized) return
  initialized = true

  const userId = getSession()?.user?.id
  const userEnterprise = await getUserEnterprise(userId)

  if (userEnterprise) {
    selectedEnterpriseId.value = userEnterprise.id
  }

  await refreshSummary()
}

// Limpa o estado ao terminar sessão.
export function resetOperationsContext() {
  initialized = false
  latestRequestId = 0
  selectedEnterpriseId.value = null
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

// Recarrega o resumo sempre que a fábrica muda.
watch(selectedFactoryId, () => {
  if (initialized) {
    refreshSummary()
  }
})

// Dados a serem usados.
export function useOperationsContext() {
  initContext()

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

  function setFactory(factoryId) {
    selectedFactoryId.value = factoryId === 'all' ? 'all' : Number(factoryId)
  }

  return {
    currentEnterprise,
    enterpriseFactories,
    currentFactory,
    selectedEnterpriseId,
    selectedFactoryId,
    factoriesWithStats,
    visibleAnomalies,
    summaryStats,
    isLoadingSummary,
    setFactory,
    refreshSummary,
  }
}