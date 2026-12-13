import {
  delay,
  MOCK_ANOMALIES,
  MOCK_ENTERPRISES,
  MOCK_FACTORIES,
  MOCK_FACTORY_USERS,
  MOCK_HISTORY,
  MOCK_MACHINES,
} from './mockDb'
import { resolveActiveUser } from './mockAuth'
import { getAllowedFactorySet } from './mockMachines'

const NON_OPERATIONAL_ROLES = new Set(['super_admin', 'technician'])

//Títulos dos tipos de anomalia.
const ANOMALY_TYPE_TITLES = {
  noise: 'Padrão acústico anormal',
  smoke: 'Deteção de fumo',
  oil: 'Fuga de óleo',
}

// Criação do sumário para depois ser preenchido.
function emptyDashboardSummary() {
  return {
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
}

// Combina a informação necessária para mostrar no aviso da anomalia.
function buildAnomalyAlert(anomaly) {
  const historyEntry =
    MOCK_HISTORY.find((h) => h.id === anomaly.history_id && h.deleted_at == null) || null
  const machine = historyEntry
    ? MOCK_MACHINES.find((m) => m.id === historyEntry.machine_id && m.deleted_at == null) || null
    : null
  const factory = machine
    ? MOCK_FACTORIES.find((f) => f.id === machine.factory_id && f.deleted_at == null) || null
    : null

  const isNoise = anomaly.type === 'noise'
  const isTemperature = anomaly.type === 'temperature'

  const title = isTemperature
    ? anomaly.status === 'assigned'
      ? 'Temperatura elevada'
      : 'Temperatura acima do limite'
    : ANOMALY_TYPE_TITLES[anomaly.type] || 'Anomalia detetada'

  const registeredValue = isNoise
    ? `${historyEntry?.registered_noise ?? 0} dB`
    : isTemperature
      ? `${historyEntry?.registered_temperature ?? 0}°C`
      : 'Inspeção visual'

  const limitLabel = isNoise
    ? `Máx: ${machine?.max_noise ?? 0} dB`
    : isTemperature
      ? `Máx: ${machine?.max_temperature ?? 0}°C`
      : null

  return {
    id: anomaly.id,
    type: anomaly.type,
    status: anomaly.status,
    created_at: anomaly.created_at,
    enterprise_id: factory?.enterprise_id ?? null,
    factory_id: factory?.id ?? null,
    machine_id: machine?.id ?? null,
    factory_name: factory?.name || 'Fábrica',
    title,
    machine_name: machine?.location || 'Equipamento',
    machine_code: machine?.code || 'N/A',
    registered_value: registeredValue,
    limit_label: limitLabel,
  }
}

// Empresa a que o user pertence.
export async function getUserEnterprise(userId) {
  await delay(100)
  const active = MOCK_ENTERPRISES.filter((e) => e.deleted_at == null)
  const user = resolveActiveUser(userId)
  if (!user || user.role === 'super_admin' || user.role === 'technician') {
    return null
  }

  const owned = active.find((e) => Number(e.user_id) === Number(user.id))
  if (owned) return owned

  const allowedSet = getAllowedFactorySet(user)
  if (allowedSet && allowedSet.size > 0) {
    const userFactory = MOCK_FACTORIES.find(
      (f) => f.deleted_at == null && allowedSet.has(Number(f.id))
    )
    if (userFactory) {
      return (
        active.find((e) => Number(e.id) === Number(userFactory.enterprise_id)) ||
        null
      )
    }
  }

  return null
}

// Informação que vai ser mostrada na dashboard.
export async function getDashboardSummary({
  enterpriseId = 'all',
  factoryId = 'all',
  userId = null,
} = {}) {
  await delay(150)

  const user = resolveActiveUser(userId)
  if (!user || NON_OPERATIONAL_ROLES.has(user.role)) {
    return emptyDashboardSummary()
  }

  const allowedFactorySet = getAllowedFactorySet(user)

  const allEnterprises = MOCK_ENTERPRISES
    .filter((e) => e.deleted_at == null)
    .filter((e) => {
      if (user.role === 'admin') {
        return Number(e.user_id) === Number(user.id)
      }
      return true
    })
    .map(({ id, name, code, user_id }) => ({
      id,
      name,
      code,
      user_id,
    }))

  const selectedEnterprise =
    enterpriseId !== 'all' && enterpriseId !== null && enterpriseId !== undefined
      ? allEnterprises.find((e) => Number(e.id) === Number(enterpriseId)) || null
      : null

  const enterprise = selectedEnterprise
    ? {
        id: selectedEnterprise.id,
        name: selectedEnterprise.name,
        code: selectedEnterprise.code,
      }
    : null

  const visibleEnterprises = selectedEnterprise
    ? [selectedEnterprise]
    : allEnterprises

  const visibleEnterpriseIds = new Set(visibleEnterprises.map((e) => Number(e.id)))

  const allEnterpriseFactories = MOCK_FACTORIES.filter((f) => {
    if (f.deleted_at != null) return false
    if (!visibleEnterpriseIds.has(Number(f.enterprise_id))) return false
    if (allowedFactorySet && !allowedFactorySet.has(Number(f.id))) return false
    return true
  }).map(({ id, enterprise_id, name, code, location }) => ({
    id,
    enterprise_id,
    name,
    code,
    location,
  }))

  const selectedFactory =
    factoryId !== 'all' && factoryId !== null && factoryId !== undefined
      ? allEnterpriseFactories.find((f) => Number(f.id) === Number(factoryId)) || null
      : null

  const visibleFactories = selectedFactory
    ? [selectedFactory]
    : allEnterpriseFactories

  const visibleFactoryIds = new Set(visibleFactories.map((f) => Number(f.id)))

  const allAlerts = MOCK_ANOMALIES.filter((a) => a.deleted_at == null).map(
    buildAnomalyAlert
  )

  const anomalies = allAlerts
    .filter((anomaly) => {
      if (!visibleFactoryIds.has(Number(anomaly.factory_id))) return false
      if (selectedFactory) return Number(anomaly.factory_id) === Number(selectedFactory.id)
      return true
    })
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))

  const factoriesWithStats = visibleFactories.map((factory) => {
    const factoryMachines = MOCK_MACHINES.filter(
      (m) => Number(m.factory_id) === Number(factory.id) && m.deleted_at == null
    )
    const factoryAnomalies = allAlerts.filter(
      (a) =>
        Number(a.factory_id) === Number(factory.id) && a.status !== 'resolved'
    )

    const machinesTotal = factoryMachines.length
    const anomalousMachineIds = new Set(
      factoryAnomalies.map((a) => a.machine_id).filter(Boolean)
    )
    const machinesAnomalous = Math.min(machinesTotal, anomalousMachineIds.size)
    const machinesOperational = Math.max(0, machinesTotal - machinesAnomalous)

    return {
      ...factory,
      machines_total: machinesTotal,
      machines_operational: machinesOperational,
      machines_anomalous: machinesAnomalous,
      openAnomaliesCount: factoryAnomalies.length,
    }
  })

  const totalFactories = factoriesWithStats.length
  const totalMachines = factoriesWithStats.reduce(
    (acc, f) => acc + f.machines_total,
    0
  )
  const operationalMachines = factoriesWithStats.reduce(
    (acc, f) => acc + f.machines_operational,
    0
  )
  const anomalousMachines = factoriesWithStats.reduce(
    (acc, f) => acc + f.machines_anomalous,
    0
  )
  const openAnomalies = anomalies.filter(
    (a) => a.status !== 'resolved'
  ).length
  const healthPercentage =
    totalMachines > 0
      ? Math.round((operationalMachines / totalMachines) * 100)
      : 100

  return {
    enterprise,
    allEnterprises,
    currentEnterprise: selectedEnterprise,
    enterpriseFactories: allEnterpriseFactories,
    currentFactory: selectedFactory,
    factoriesWithStats,
    anomalies,
    stats: {
      totalFactories,
      totalMachines,
      operationalMachines,
      anomalousMachines,
      openAnomalies,
      healthPercentage,
    },
  }
}