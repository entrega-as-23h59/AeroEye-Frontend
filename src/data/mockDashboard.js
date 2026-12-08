// src/data/mockDashboard.js
import {
  delay,
  MOCK_ANOMALIES,
  MOCK_ENTERPRISES,
  MOCK_FACTORIES,
  MOCK_HISTORY,
  MOCK_MACHINES,
} from './mockDb'

// Informação necessária para o alerta da anomalia na dashboard.
function buildAnomalyAlert(anomaly) {
  const historyEntry =
    MOCK_HISTORY.find((h) => h.id === anomaly.history_id && h.deleted_at === null) || null
  const machine = historyEntry
    ? MOCK_MACHINES.find((m) => m.id === historyEntry.machine_id && m.deleted_at === null) || null
    : null
  const factory = machine
    ? MOCK_FACTORIES.find((f) => f.id === machine.factory_id && f.deleted_at === null) || null
    : null

  const isNoise = anomaly.type === 'noise'
  const isTemperature = anomaly.type === 'temperature'
  const isSmoke = anomaly.type === 'smoke'
  const isOil = anomaly.type === 'oil'

  const title = isNoise
    ? 'Padrão acústico anormal'
    : isTemperature
      ? anomaly.status === 'assigned'
        ? 'Temperatura elevada'
        : 'Temperatura acima do limite'
      : isSmoke
        ? 'Deteção de fumo'
        : isOil
          ? 'Fuga de óleo'
          : 'Anomalia detetada'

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
  const active = MOCK_ENTERPRISES.filter((e) => e.deleted_at === null)
  if (!userId) return active[0] || null
  return active.find((e) => e.user_id === Number(userId)) || active[0] || null
}

// Informação que vai ser mostrada na dashboard.
export async function getDashboardSummary({
  enterpriseId,
  factoryId = 'all',
} = {}) {
  await delay(150)

  const activeEnterprises = MOCK_ENTERPRISES.filter((e) => e.deleted_at === null)
  const rawEnterprise =
    activeEnterprises.find((e) => e.id === Number(enterpriseId)) ||
    activeEnterprises[0] ||
    null

  const enterprise = rawEnterprise
    ? {
      id: rawEnterprise.id,
      name: rawEnterprise.name,
      code: rawEnterprise.code,
    }
    : null

  const allEnterpriseFactories = enterprise
    ? MOCK_FACTORIES.filter(
      (f) => f.enterprise_id === enterprise.id && f.deleted_at === null
    ).map(({ id, enterprise_id, name, code, location }) => ({
      id,
      enterprise_id,
      name,
      code,
      location,
    }))
    : []

  const selectedFactory =
    factoryId !== 'all' && factoryId !== null && factoryId !== undefined
      ? allEnterpriseFactories.find((f) => f.id === Number(factoryId)) || null
      : null

  const visibleFactories = selectedFactory
    ? [selectedFactory]
    : allEnterpriseFactories

  const allAlerts = MOCK_ANOMALIES.filter((a) => a.deleted_at === null).map(
    buildAnomalyAlert
  )

  const anomalies = allAlerts
    .filter((anomaly) => {
      if (!enterprise || anomaly.enterprise_id !== enterprise.id) return false
      if (selectedFactory) return anomaly.factory_id === selectedFactory.id
      return true
    })
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))

  const factoriesWithStats = visibleFactories.map((factory) => {
    const factoryMachines = MOCK_MACHINES.filter(
      (m) => m.factory_id === factory.id && m.deleted_at === null
    )
    const factoryAnomalies = allAlerts.filter(
      (a) => a.factory_id === factory.id && a.status !== 'resolved'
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