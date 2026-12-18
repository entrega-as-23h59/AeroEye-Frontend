import {
  delay,
  MOCK_ANOMALIES,
  MOCK_DRONES,
  MOCK_FACTORIES,
  MOCK_HISTORY,
  MOCK_MACHINES,
  MOCK_USERS,
  getFormattedNow,
} from './mockDb'
import { resolveActiveUser } from './mockAuth'
import { getAllowedFactorySet } from './mockMachines'

const ANOMALY_UPDATE_ROLES = new Set(['admin', 'manager', 'operator'])

export const ANOMALY_STATUSES = [
  'detected',
  'assigned',
  'in_progress',
  'verified',
  'resolved',
]

export const ANOMALY_TYPES = [
  'temperature',
  'noise',
  'smoke',
  'oil',
]

const ANOMALY_TYPE_SEARCH_TERMS = {
  temperature: ['temperature', 'temperatura', 'termica', 'térmica', 'thermal'],
  noise: ['noise', 'ruido', 'ruído', 'acustico', 'acústico', 'acustica', 'acústica', 'acoustic'],
  smoke: ['smoke', 'fumo'],
  oil: ['oil', 'oleo', 'óleo'],
}

function normalizeSearchText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase()
}

// Resolve as relações das anomalias.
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

// Id da fábrica que a anomalia pertence.
function getAnomalyFactoryId(anomaly) {
  const { factory } = resolveAnomalyRelations(anomaly)
  return factory ? Number(factory.id) : null
}

function assertAnomalyAllowed(anomaly, allowedSet) {
  if (!allowedSet) return
  const factoryId = getAnomalyFactoryId(anomaly)
  if (!factoryId || !allowedSet.has(factoryId)) {
    throw new Error('Não tem permissão para gerir esta anomalia.')
  }
}

// Acrescenta dados da anomalia.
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
    technician_email: technician ? technician.email : null,
  }
}

// Todas as anomalias, filtradas, do utilizador ativo.
export async function getAnomalies({
  factoryId = 'all',
  resolutionFilter = 'all',
  statusFilter = 'all',
  typeFilter = 'all',
  search = '',
} = {}) {
  await delay(140)

  const activeUser = resolveActiveUser()
  const allowedSet = getAllowedFactorySet(activeUser)

  let list = MOCK_ANOMALIES.filter((a) => !a.deleted_at).map(enrichAnomaly)

  if (allowedSet) {
    list = list.filter((a) => a.factory_id != null && allowedSet.has(Number(a.factory_id)))
  }

  if (factoryId !== 'all' && factoryId != null) {
    const numericFactoryId = Number(factoryId)
    if (allowedSet && !allowedSet.has(numericFactoryId)) {
      return {
        anomalies: [],
      }
    }
    list = list.filter((a) => Number(a.factory_id) === numericFactoryId)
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

  const term = normalizeSearchText(search)
  if (term) {
    list = list.filter((a) => {
      const typeTerms = ANOMALY_TYPE_SEARCH_TERMS[a.type] || [a.type]
      const matchesType = typeTerms.some((label) =>
        normalizeSearchText(label).includes(term)
      )

      return (
        normalizeSearchText(a.machine_location).includes(term) ||
        normalizeSearchText(a.machine_code).includes(term) ||
        normalizeSearchText(a.factory_name).includes(term) ||
        matchesType ||
        (a.technician_name && normalizeSearchText(a.technician_name).includes(term))
      )
    })
  }

  list.sort((a, b) => b.id - a.id)

  return {
    anomalies: list,
  }
}

// Atualiza anomalia.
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

  const current = MOCK_ANOMALIES[index]

  const alreadyResolved = current.status === 'resolved' || current.solved_at != null
  if (alreadyResolved) {
    throw new Error('Anomalias resolvidas não podem ser alteradas nem reabertas.')
  }

  assertAnomalyAllowed(current, getAllowedFactorySet(activeUser))

  if (status === 'assigned' && current.status !== 'assigned') {
    throw new Error('O estado Atribuída é definido automaticamente ao atribuir um técnico.')
  }

  const requestedStatus = status !== undefined ? status : current.status
  if (!ANOMALY_STATUSES.includes(requestedStatus)) {
    throw new Error('Estado de anomalia inválido.')
  }

  if (activeUser.role === 'operator') {
    if (
      technicianId !== undefined &&
      Number(technicianId || 0) !== Number(current.technician_id || 0)
    ) {
      throw new Error('Um operador não pode alterar o técnico atribuído.')
    }

    if (requestedStatus !== current.status) {
      const allowedOperatorTransition =
        (current.status === 'detected' && requestedStatus === 'verified') ||
        (current.status === 'verified' && requestedStatus === 'detected')

      if (!allowedOperatorTransition) {
        throw new Error('Um operador só pode alternar entre Detetada e Verificada.')
      }
    }
  }

  const hasTechnicianInput = technicianId !== undefined
  const normalizedTechId =
    activeUser.role === 'operator'
      ? (current.technician_id ?? null)
      : hasTechnicianInput
        ? technicianId === '' || technicianId === null
          ? null
          : Number(technicianId)
        : (current.technician_id ?? null)

  if (normalizedTechId !== null) {
    if (
      current.technician_id != null &&
      Number(current.technician_id) !== normalizedTechId
    ) {
      throw new Error(
        'Já existe um técnico atribuído. Edite os dados do técnico atual ou remova-o antes de atribuir outro.'
      )
    }

    const techExists = MOCK_USERS.some(
      (u) => !u.deleted_at && Number(u.id) === normalizedTechId && u.role === 'technician'
    )
    if (!techExists) {
      throw new Error('O técnico selecionado não é válido.')
    }

    const isAssigningNewOrChanging =
      Number(current.technician_id || 0) !== normalizedTechId || current.status === 'verified'
    if (isAssigningNewOrChanging && !['verified', 'assigned'].includes(current.status)) {
      throw new Error('Só pode atribuir um técnico a uma anomalia no estado Verificada.')
    }
  }

  let nextStatus = requestedStatus

  if (
    activeUser.role !== 'operator' &&
    normalizedTechId !== null &&
    current.status === 'verified' &&
    status === undefined
  ) {
    nextStatus = 'assigned'
  }

  if (
    activeUser.role !== 'operator' &&
    hasTechnicianInput &&
    normalizedTechId === null &&
    current.status === 'assigned' &&
    status === undefined
  ) {
    nextStatus = 'verified'
  }

  if (nextStatus !== current.status) {
    if (
      current.status === 'verified' &&
      nextStatus !== 'detected' &&
      !(nextStatus === 'assigned' && normalizedTechId !== null)
    ) {
      throw new Error(
        'Uma anomalia Verificada só pode regressar a Detetada ou passar a Atribuída ao atribuir um técnico.'
      )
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