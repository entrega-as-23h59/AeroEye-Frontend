import { apiRequest, ApiError } from './api'
import { isMockAuthEnabled } from './auth'
import {
  getDashboardSummary as getMockDashboardSummary,
  getUserEnterprise as getMockUserEnterprise,
} from '../data/mockDashboard'
import { getEnterprises as getMockEnterprises } from '../data/mockManagement/mockEnterprise'

const ANOMALY_TYPE_TITLES = {
  noise: 'Padrão acústico anormal',
  temperature: 'Temperatura acima do limite',
  smoke: 'Deteção de fumo',
  oil: 'Fuga de óleo',
}

export function isMockDashboardEnabled() {
  const explicit = import.meta.env.VITE_USE_MOCK_DASHBOARD
  if (explicit !== undefined && explicit !== '') {
    return String(explicit).toLowerCase() === 'true'
  }
  return isMockAuthEnabled()
}

const EMPTY_SUMMARY = {
  enterprise: null,
  allEnterprises: [],
  currentEnterprise: null,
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

function mapFactoryWithStats(factory) {
  const openAnomalies = Number(factory.openAnomalies ?? 0)
  return {
    ...factory,
    openAnomalies,
    openAnomaliesCount: openAnomalies,
  }
}

function hasNumber(value) {
  return (
    value !== null &&
    value !== undefined &&
    value !== '' &&
    !Number.isNaN(Number(value))
  )
}

function formatAlertMeasurements(anomaly) {
  const type = anomaly?.type

  if (type === 'temperature') {
    const maxTemp = anomaly?.temperature ?? anomaly?.max_temperature
    return {
      registered_value: hasNumber(anomaly?.registered_temperature)
        ? `${Number(anomaly.registered_temperature)}°C`
        : null,
      limit_label: hasNumber(maxTemp) ? `Máx: ${Number(maxTemp)}°C` : null,
    }
  }

  if (type === 'noise') {
    const maxNoise = anomaly?.noise ?? anomaly?.max_noise
    return {
      registered_value: hasNumber(anomaly?.registered_noise)
        ? `${Number(anomaly.registered_noise)} dB`
        : null,
      limit_label: hasNumber(maxNoise) ? `Máx: ${Number(maxNoise)} dB` : null,
    }
  }

  if (type === 'smoke' || type === 'oil') {
    return {
      registered_value: 'Inspeção visual',
      limit_label: null,
    }
  }

  return {
    registered_value: null,
    limit_label: null,
  }
}

function mapAnomalyAlert(anomaly) {
  const isElevatedTemperature =
    anomaly?.type === 'temperature' &&
    (anomaly?.status === 'in_progress' || anomaly?.status === 'assigned')

  const title = isElevatedTemperature
    ? 'Temperatura elevada'
    : ANOMALY_TYPE_TITLES[anomaly?.type] || 'Anomalia detetada'

  const { registered_value, limit_label } = formatAlertMeasurements(anomaly)

  return {
    ...anomaly,
    title,
    machine_name: anomaly?.machine?.name || anomaly?.machine?.location || 'Equipamento',
    machine_code: anomaly?.machine?.code || '',
    factory_id: anomaly?.factory?.id ?? null,
    registered_temperature: anomaly?.registered_temperature ?? null,
    temperature: anomaly?.temperature ?? anomaly?.max_temperature ?? null,
    registered_noise: anomaly?.registered_noise ?? null,
    noise: anomaly?.noise ?? anomaly?.max_noise ?? null,
    registered_value,
    limit_label,
  }
}

export async function getDashboardSummary({
  enterpriseId = 'all',
  factoryId = 'all',
  userId = null,
} = {}) {
  if (isMockDashboardEnabled()) {
    return getMockDashboardSummary({ enterpriseId, factoryId, userId })
  }

  const query =
    factoryId !== 'all' && factoryId != null && factoryId !== ''
      ? `?factoryId=${encodeURIComponent(factoryId)}`
      : ''

  try {
    const payload = await apiRequest(`/api/dashboard/summary${query}`, {
      method: 'GET',
    })

    const stats = payload?.stats || {}

    return {
      enterprise: payload?.enterprise ?? null,
      allEnterprises: payload?.enterprise ? [payload.enterprise] : [],
      currentEnterprise: payload?.enterprise ?? null,
      enterpriseFactories: Array.isArray(payload?.enterpriseFactories)
        ? payload.enterpriseFactories
        : [],
      currentFactory: payload?.currentFactory ?? null,
      factoriesWithStats: Array.isArray(payload?.factoriesWithStats)
        ? payload.factoriesWithStats.map(mapFactoryWithStats)
        : [],
      anomalies: Array.isArray(payload?.anomalies)
        ? payload.anomalies.map(mapAnomalyAlert)
        : [],
      stats: {
        totalFactories: stats.totalFactories ?? 0,
        totalMachines: stats.totalMachines ?? 0,
        operationalMachines: stats.operationalMachines ?? 0,
        anomalousMachines: stats.anomalousMachines ?? 0,
        openAnomalies: stats.openAnomalies ?? 0,
        healthPercentage: stats.healthPercentage ?? 100,
      },
    }
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) {
      return { ...EMPTY_SUMMARY }
    }
    throw err
  }
}

export async function getUserEnterprise(userId) {
  if (isMockDashboardEnabled()) {
    return getMockUserEnterprise(userId)
  }
  return null
}

export async function getEnterprises() {
  if (isMockDashboardEnabled()) {
    return getMockEnterprises()
  }

  try {
    const payload = await apiRequest('/api/enterprises', { method: 'GET' })
    return Array.isArray(payload)
      ? payload
      : Array.isArray(payload?.data)
        ? payload.data
        : []
  } catch {
    return []
  }
}