import {
  delay,
  MOCK_ANOMALIES,
  MOCK_DRONES,
  MOCK_FACTORIES,
  MOCK_HISTORY,
} from './mockDb'

// Formata data/hora.
function formatPing(isoString) {
  if (!isoString) return '-'
  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) return '-'

  const pad = (n) => String(n).padStart(2, '0')
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()} ${pad(date.getHours())}:${pad(date.getMinutes())}`
}

// Última leitura do drone.
function getLatestDronePing(droneId) {
  const latest = MOCK_HISTORY
    .filter((h) => !h.deleted_at && h.drone_id === droneId && h.created_at)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))[0]

  return latest ? formatPing(latest.created_at) : '-'
}

// Data atual.
function formatTodayDate() {
  const today = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${pad(today.getDate())}/${pad(today.getMonth() + 1)}/${today.getFullYear()}`
}

// Quantas anomalias ativas foram registadas por um drone específico.
function countDroneAnomalies(droneId) {
  const historyIds = new Set(
    MOCK_HISTORY.filter((h) => !h.deleted_at && h.drone_id === droneId).map((h) => h.id)
  )
  return MOCK_ANOMALIES.filter(
    (a) => !a.deleted_at && a.solved_at == null && historyIds.has(a.history_id)
  ).length
}

// Dados a serem mostrados na view.
function enrichDrone(drone) {
  const factory = MOCK_FACTORIES.find((f) => f.id === drone.factory_id && !f.deleted_at)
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

  let list = MOCK_DRONES.filter((d) => !d.deleted_at).map(enrichDrone)

  if (enterpriseId != null) {
    list = list.filter((d) => d.enterprise_id === Number(enterpriseId))
  }

  if (factoryId !== 'all' && factoryId != null) {
    list = list.filter((d) => d.factory_id === Number(factoryId))
  }

  const term = search.trim().toLowerCase()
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
export async function createDrone(payload) {
  await delay(150)

  const name = String(payload.name || '').trim()
  const serialNumber = String(payload.serial_number || '').trim()
  const factoryId = Number(payload.factory_id)

  if (!name) throw new Error('O nome do drone é obrigatório.')
  if (!serialNumber) throw new Error('O número de série é obrigatório.')
  if (!factoryId) throw new Error('Selecione uma fábrica.')

  const nextId = MOCK_DRONES.reduce((max, d) => Math.max(max, d.id), 0) + 1
  const now = new Date().toISOString()

  const newDrone = {
    id: nextId,
    factory_id: factoryId,
    name,
    serial_number: serialNumber,
    battery_level: 100,
    is_active: true,
    active_since: formatTodayDate(),
    last_ping: '-',
    created_at: now,
    updated_at: now,
    deleted_at: null,
  }

  MOCK_DRONES.push(newDrone)
  return enrichDrone(newDrone)
}

// Atualizar drone.
export async function updateDrone(id, payload) {
  await delay(150)

  const index = MOCK_DRONES.findIndex((d) => d.id === Number(id) && !d.deleted_at)
  if (index === -1) throw new Error('Drone não encontrado.')

  const name = String(payload.name || '').trim()
  const serialNumber = String(payload.serial_number || '').trim()
  const factoryId = Number(payload.factory_id)

  if (!name) throw new Error('O nome do drone é obrigatório.')
  if (!serialNumber) throw new Error('O número de série é obrigatório.')
  if (!factoryId) throw new Error('Selecione uma fábrica.')

  const updated = {
    ...MOCK_DRONES[index],
    name,
    serial_number: serialNumber,
    factory_id: factoryId,
    updated_at: new Date().toISOString(),
  }

  MOCK_DRONES[index] = updated
  return enrichDrone(updated)
}

// Eliminar drone.
export async function deleteDrone(id) {
  await delay(120)

  const drone = MOCK_DRONES.find((d) => d.id === Number(id) && !d.deleted_at)
  if (!drone) throw new Error('Drone não encontrado.')

  drone.deleted_at = new Date().toISOString()
  return true
}