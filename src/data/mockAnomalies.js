import {
  delay,
  MOCK_ANOMALIES,
  MOCK_DRONES,
  MOCK_FACTORIES,
  MOCK_HISTORY,
  MOCK_MACHINES,
  MOCK_USERS,
} from './mockDb'

export const ANOMALY_STATUSES = ['detected', 'assigned', 'in_progress', 'resolved']
export const ANOMALY_TYPES = ['temperature', 'noise', 'smoke', 'oil']

function getFormattedNow() {
  const now = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()} ${pad(now.getHours())}:${pad(now.getMinutes())}`
}

function getTechniciansList() {
  return MOCK_USERS
    .filter((u) => !u.deleted_at && u.role === 'technician')
    .map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
    }))
}

function enrichAnomaly(anomaly) {
  const history = MOCK_HISTORY.find((h) => h.id === anomaly.history_id && !h.deleted_at) || null
  const machine = history
    ? MOCK_MACHINES.find((m) => m.id === history.machine_id && !m.deleted_at) || null
    : null
  const factory = machine
    ? MOCK_FACTORIES.find((f) => f.id === machine.factory_id && !f.deleted_at) || null
    : null
  const drone = history?.drone_id
    ? MOCK_DRONES.find((d) => d.id === history.drone_id && !d.deleted_at) || null
    : null
  const technician = anomaly.technician_id
    ? MOCK_USERS.find((u) => u.id === anomaly.technician_id && !u.deleted_at) || null
    : null

  const isResolved = anomaly.status === 'resolved' || anomaly.solved_at != null

  return {
    ...anomaly,
    status: isResolved ? 'resolved' : anomaly.status,
    is_resolved: isResolved,
    enterprise_id: factory ? factory.enterprise_id : null,
    factory_id: factory ? factory.id : null,
    factory_name: factory ? factory.name : 'Sem fábrica',
    machine_id: machine ? machine.id : null,
    machine_code: machine ? machine.code : '—',
    machine_location: machine ? machine.location : 'Máquina desconhecida',
    max_temperature: machine ? machine.max_temperature : null,
    max_noise: machine ? machine.max_noise : null,
    registered_temperature: history ? history.registered_temperature : null,
    registered_noise: history ? history.registered_noise : null,
    drone_id: drone ? drone.id : null,
    drone_name: drone ? drone.name : null,
    technician_name: technician ? technician.name : null,
  }
}

export async function getAnomalies({
  factoryId = 'all',
  enterpriseId = null,
  resolutionFilter = 'all',
  statusFilter = 'all',
  typeFilter = 'all',
  search = '',
} = {}) {
  await delay(140)

  let list = MOCK_ANOMALIES.filter((a) => !a.deleted_at).map(enrichAnomaly)

  if (enterpriseId != null) {
    list = list.filter((a) => a.enterprise_id === Number(enterpriseId))
  }

  if (factoryId !== 'all' && factoryId != null) {
    list = list.filter((a) => a.factory_id === Number(factoryId))
  }

  if (resolutionFilter === 'active') {
    list = list.filter((a) => !a.is_resolved)
  } else if (resolutionFilter === 'resolved') {
    list = list.filter((a) => a.is_resolved)
  }

  if (statusFilter !== 'all') {
    list = list.filter((a) => a.status === statusFilter)
  }

  if (typeFilter !== 'all') {
    list = list.filter((a) => a.type === typeFilter)
  }

  const term = search.trim().toLowerCase()
  if (term) {
    list = list.filter(
      (a) =>
        a.machine_location.toLowerCase().includes(term) ||
        a.machine_code.toLowerCase().includes(term) ||
        a.factory_name.toLowerCase().includes(term) ||
        a.type.toLowerCase().includes(term) ||
        (a.technician_name && a.technician_name.toLowerCase().includes(term))
    )
  }

  list.sort((a, b) => b.id - a.id)

  return {
    anomalies: list,
    technicians: getTechniciansList(),
  }
}

export async function updateAnomaly(id, { technicianId, status } = {}) {
  await delay(150)

  const index = MOCK_ANOMALIES.findIndex((a) => a.id === Number(id) && !a.deleted_at)
  if (index === -1) {
    throw new Error('Anomalia não encontrada.')
  }

  const current = MOCK_ANOMALIES[index]
  const alreadyResolved = current.status === 'resolved' || current.solved_at != null

  if (alreadyResolved) {
    throw new Error('Anomalias resolvidas não podem ser alteradas nem reabertas.')
  }

  const nextStatus = status !== undefined ? status : current.status
  if (!ANOMALY_STATUSES.includes(nextStatus)) {
    throw new Error('Estado de anomalia inválido.')
  }

  const normalizedTechId =
    technicianId === '' || technicianId === undefined || technicianId === null
      ? null
      : Number(technicianId)

  if (normalizedTechId !== null) {
    const techExists = MOCK_USERS.some(
      (u) => !u.deleted_at && u.id === normalizedTechId && u.role === 'technician'
    )
    if (!techExists) {
      throw new Error('O técnico selecionado não é válido.')
    }
  }

  const formattedNow = getFormattedNow()

  const updated = {
    ...current,
    technician_id: normalizedTechId,
    status: nextStatus,
    solved_at: nextStatus === 'resolved' ? formattedNow : null,
    updated_at: formattedNow,
  }

  MOCK_ANOMALIES[index] = updated
  return enrichAnomaly(updated)
}