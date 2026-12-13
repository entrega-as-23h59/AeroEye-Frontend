import {
  delay,
  getFormattedNow,
  MOCK_ANOMALIES,
  MOCK_DRONES,
  MOCK_FACTORIES,
  MOCK_HISTORY,
} from './mockDb'
import { resolveActiveUser } from './mockAuth'
import { getAllowedFactorySet } from './mockMachines'

const DRONE_WRITE_ROLES = new Set(['admin', 'manager'])
const NON_DRONE_ROLES = new Set(['super_admin', 'technician'])

// Bloqueia se o perfil não puder criar, editar ou remover drones.
function assertCanWriteDrones(user, actionLabel = 'gerir drones') {
  if (!user || !DRONE_WRITE_ROLES.has(user.role)) {
    throw new Error(`Não tem permissão para ${actionLabel}.`)
  }
}

// Bloqueia se houver restrição de fábricas e a fábrica não estiver permitida.
function assertFactoryAllowed(factoryId, allowedSet) {
  if (!allowedSet) return
  if (!allowedSet.has(Number(factoryId))) {
    throw new Error('Não tem permissão para operar nesta fábrica.')
  }
}

// Última leitura do drone.
function getLatestDronePing(droneId) {
  const latest = MOCK_HISTORY
    .filter((h) => !h.deleted_at && Number(h.drone_id) === Number(droneId) && h.created_at)
    .sort((a, b) => Number(b.id) - Number(a.id))[0]

  return latest ? latest.created_at : '-'
}

// Quantas anomalias ativas foram registadas por um drone específico.
function countDroneAnomalies(droneId) {
  const historyIds = new Set(
    MOCK_HISTORY
      .filter((h) => !h.deleted_at && Number(h.drone_id) === Number(droneId))
      .map((h) => h.id)
  )
  return MOCK_ANOMALIES.filter(
    (a) =>
      !a.deleted_at &&
      a.solved_at == null &&
      a.status !== 'resolved' &&
      historyIds.has(a.history_id)
  ).length
}

// Dados a serem mostrados na view.
function enrichDrone(drone) {
  const factory = MOCK_FACTORIES.find(
    (f) => Number(f.id) === Number(drone.factory_id) && !f.deleted_at
  )
  return {
    ...drone,
    factory_name: factory ? factory.name : 'Fábrica desconhecida',
    enterprise_id: factory ? factory.enterprise_id : null,
    anomalies_count: countDroneAnomalies(drone.id),
    last_ping: getLatestDronePing(drone.id),
  }
}

// Listar drones filtrados por fábrica, empresa e pesquisa.
export async function getDrones({ factoryId = 'all', enterpriseId = null, search = '' } = {}) {
  await delay(120)

  const activeUser = resolveActiveUser()
  if (!activeUser || NON_DRONE_ROLES.has(activeUser.role)) {
    return []
  }

  const allowedSet = getAllowedFactorySet(activeUser)
  let list = MOCK_DRONES.filter((d) => !d.deleted_at).map(enrichDrone)

  if (allowedSet) {
    list = list.filter((d) => allowedSet.has(Number(d.factory_id)))
  }

  if (enterpriseId != null && enterpriseId !== 'all') {
    list = list.filter((d) => Number(d.enterprise_id) === Number(enterpriseId))
  }

  if (factoryId !== 'all' && factoryId != null) {
    const numericFactoryId = Number(factoryId)
    if (allowedSet && !allowedSet.has(numericFactoryId)) {
      return []
    }
    list = list.filter((d) => Number(d.factory_id) === numericFactoryId)
  }

  const term = String(search || '').trim().toLowerCase()
  if (term) {
    list = list.filter(
      (d) =>
        d.name.toLowerCase().includes(term) ||
        d.serial_number.toLowerCase().includes(term) ||
        d.factory_name.toLowerCase().includes(term)
    )
  }

  return list
}

// Criar novo drone.
export async function createDrone(payload = {}) {
  await delay(150)

  const activeUser = resolveActiveUser()
  assertCanWriteDrones(activeUser, 'criar drones')

  const name = String(payload?.name || '').trim()
  const serialNumber = String(payload?.serial_number || '').trim()
  const factoryId = Number(payload?.factory_id)

  if (!name) throw new Error('O nome do drone é obrigatório.')
  if (!serialNumber) throw new Error('O número de série é obrigatório.')
  if (!factoryId) throw new Error('Selecione uma fábrica.')

  assertFactoryAllowed(factoryId, getAllowedFactorySet(activeUser))

  const nextId =
    MOCK_DRONES.reduce((max, d) => Math.max(max, Number(d.id) || 0), 0) + 1
  const now = getFormattedNow()

  const newDrone = {
    id: nextId,
    factory_id: factoryId,
    name,
    serial_number: serialNumber,
    battery_level: 100,
    is_active: true,
    active_since: '-',
    last_ping: '-',
    created_at: now,
    updated_at: now,
    deleted_at: null,
  }

  MOCK_DRONES.push(newDrone)
  return enrichDrone(newDrone)
}

// Atualizar drone.
export async function updateDrone(id, payload = {}) {
  await delay(150)

  const activeUser = resolveActiveUser()
  assertCanWriteDrones(activeUser, 'editar drones')

  const index = MOCK_DRONES.findIndex((d) => Number(d.id) === Number(id) && !d.deleted_at)
  if (index === -1) throw new Error('Drone não encontrado.')

  const allowedSet = getAllowedFactorySet(activeUser)
  assertFactoryAllowed(MOCK_DRONES[index].factory_id, allowedSet)

  const name = String(payload?.name || '').trim()
  const serialNumber = String(payload?.serial_number || '').trim()
  const factoryId = Number(payload?.factory_id)

  if (!name) throw new Error('O nome do drone é obrigatório.')
  if (!serialNumber) throw new Error('O número de série é obrigatório.')
  if (!factoryId) throw new Error('Selecione uma fábrica.')

  assertFactoryAllowed(factoryId, allowedSet)

  const now = getFormattedNow()
  const updated = {
    ...MOCK_DRONES[index],
    name,
    serial_number: serialNumber,
    factory_id: factoryId,
    updated_at: now,
  }

  MOCK_DRONES[index] = updated
  return enrichDrone(updated)
}

// Eliminar drone.
export async function deleteDrone(id) {
  await delay(120)

  const activeUser = resolveActiveUser()
  assertCanWriteDrones(activeUser, 'remover drones')

  const index = MOCK_DRONES.findIndex((d) => Number(d.id) === Number(id) && !d.deleted_at)
  if (index === -1) throw new Error('Drone não encontrado.')

  assertFactoryAllowed(MOCK_DRONES[index].factory_id, getAllowedFactorySet(activeUser))

  if (countDroneAnomalies(Number(id)) > 0) {
    throw new Error('Não é possível remover este drone enquanto tiver anomalias abertas.')
  }

  const now = getFormattedNow()
  MOCK_DRONES[index] = {
    ...MOCK_DRONES[index],
    deleted_at: now,
    updated_at: now,
  }

  return true
}