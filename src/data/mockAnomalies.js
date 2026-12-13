import {
  delay,
  MOCK_ANOMALIES,
  MOCK_DRONES,
  MOCK_FACTORIES,
  MOCK_FACTORY_USERS,
  MOCK_HISTORY,
  MOCK_MACHINES,
  MOCK_USERS,
  getFormattedNow,
} from './mockDb'
import { resolveActiveUser } from './mockAuth'
import { getAllowedFactorySet } from './mockMachines'

const ANOMALY_UPDATE_ROLES = new Set(['admin', 'manager', 'technician'])

// Ver por causa do técnico.
const TECHNICIAN_ALLOWED_TRANSITIONS = {
  assigned: ['in_progress', 'verified', 'resolved'],
  in_progress: ['verified', 'resolved'],
  verified: ['resolved'],
}

// Status que as anomalias podem ter.
export const ANOMALY_STATUSES = [
  'detected',
  'assigned',
  'in_progress',
  'verified',
  'resolved',
]

// Tipos de anomalias.
export const ANOMALY_TYPES = [
  'temperature',
  'noise',
  'smoke',
  'oil',
]

// Percorre a bd para retornar as relações necessárias.
function resolveAnomalyRelations(anomaly) {
  const history = anomaly.history_id
    ? MOCK_HISTORY.find((h) => Number(h.id) === Number(anomaly.history_id) && !h.deleted_at) || null
    : null
  const machine = history
    ? MOCK_MACHINES.find((m) => Number(m.id) === Number(history.machine_id) && !m.deleted_at) || null
    : null
  const factory = machine
    ? MOCK_FACTORIES.find((f) => Number(f.id) === Number(machine.factory_id) && !f.deleted_at) || null
    : null
  const drone = history?.drone_id
    ? MOCK_DRONES.find((d) => Number(d.id) === Number(history.drone_id) && !d.deleted_at) || null
    : null
  const technician = anomaly.technician_id
    ? MOCK_USERS.find((u) => Number(u.id) === Number(anomaly.technician_id) && !u.deleted_at) || null
    : null

  return { history, machine, factory, drone, technician }
}

// Id da fábrica que contém aquela anomalia.
function getAnomalyFactoryId(anomaly) {
  const { factory } = resolveAnomalyRelations(anomaly)
  return factory ? Number(factory.id) : null
}

// Bloqueia se houver restrição de fábricas e a anomalia ficar fora dela.
function assertAnomalyAllowed(anomaly, allowedSet) {
  if (!allowedSet) return
  const factoryId = getAnomalyFactoryId(anomaly)
  if (!factoryId || !allowedSet.has(factoryId)) {
    throw new Error('Não tem permissão para gerir esta anomalia.')
  }
}

// Verificar do técnico.
function getTechniciansList() {
  return MOCK_USERS
    .filter((u) => !u.deleted_at && u.role === 'technician')
    .map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
    }))
}

// Acrescenta dados da fábrica.
function enrichAnomaly(anomaly) {
  const { history, machine, factory, drone, technician } = resolveAnomalyRelations(anomaly)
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

// Todas as anomalias do utilizador ativo.
export async function getAnomalies({
  factoryId = 'all',
  enterpriseId = null,
  resolutionFilter = 'all',
  statusFilter = 'all',
  typeFilter = 'all',
  search = '',
} = {}) {
  await delay(140)

  const activeUser = resolveActiveUser()
  const isTechnician = activeUser?.role === 'technician'
  const allowedSet = getAllowedFactorySet(activeUser)

  let list = MOCK_ANOMALIES.filter((a) => !a.deleted_at).map(enrichAnomaly)

  if (isTechnician) {
    list = list.filter(
      (a) => a.technician_id != null && Number(a.technician_id) === Number(activeUser.id)
    )
  } else {
    if (allowedSet) {
      list = list.filter((a) => a.factory_id != null && allowedSet.has(Number(a.factory_id)))
    }

    if (enterpriseId != null && enterpriseId !== 'all') {
      list = list.filter((a) => Number(a.enterprise_id) === Number(enterpriseId))
    }

    if (factoryId !== 'all' && factoryId != null) {
      const numericFactoryId = Number(factoryId)
      if (allowedSet && !allowedSet.has(numericFactoryId)) {
        return {
          anomalies: [],
          technicians: getTechniciansList(),
        }
      }
      list = list.filter((a) => Number(a.factory_id) === numericFactoryId)
    }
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

//Atualiza anomalia.
export async function updateAnomaly(id, { technicianId, status } = {}) {
  await delay(150)

  const activeUser = resolveActiveUser()
  if (!activeUser || !ANOMALY_UPDATE_ROLES.has(activeUser.role)) {
    throw new Error('Não tem permissão para alterar estados ou atribuir técnicos.')
  }

  const index = MOCK_ANOMALIES.findIndex((a) => Number(a.id) === Number(id) && !a.deleted_at)
  if (index === -1) {
    throw new Error('Anomalia não encontrada.')
  }

  const isTechnician = activeUser.role === 'technician'
  const current = MOCK_ANOMALIES[index]

  const alreadyResolved = current.status === 'resolved' || current.solved_at != null
  if (alreadyResolved) {
    throw new Error('Anomalias resolvidas não podem ser alteradas nem reabertas.')
  }

  const nextStatus = status !== undefined ? status : current.status
  if (!ANOMALY_STATUSES.includes(nextStatus)) {
    throw new Error('Estado de anomalia inválido.')
  }

  if (isTechnician) {
    if (Number(current.technician_id) !== Number(activeUser.id)) {
      throw new Error('Só pode atualizar anomalias que lhe estão atribuídas.')
    }

    if (
      technicianId !== undefined &&
      Number(technicianId || 0) !== Number(current.technician_id || 0)
    ) {
      throw new Error('Um técnico não pode alterar o técnico atribuído.')
    }

    if (nextStatus !== current.status) {
      const allowedNext = TECHNICIAN_ALLOWED_TRANSITIONS[current.status] || []
      if (!allowedNext.includes(nextStatus)) {
        throw new Error(
          'Transição de estado inválida. A partir de Atribuída só pode avançar para Em curso, Verificada ou Resolvida, de Em curso para Verificada ou Resolvida, e de Verificada para Resolvida.'
        )
      }
    }
  } else {
    assertAnomalyAllowed(current, getAllowedFactorySet(activeUser))
  }

  const normalizedTechId = isTechnician
    ? Number(current.technician_id)
    : technicianId === '' || technicianId === undefined || technicianId === null
      ? null
      : Number(technicianId)

  if (!isTechnician && normalizedTechId !== null) {
    const techExists = MOCK_USERS.some(
      (u) => !u.deleted_at && Number(u.id) === normalizedTechId && u.role === 'technician'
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