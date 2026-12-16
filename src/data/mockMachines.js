import {
  delay,
  getFormattedNow,
  MOCK_ANOMALIES,
  MOCK_FACTORIES,
  MOCK_FACTORY_USERS,
  MOCK_HISTORY,
  MOCK_MACHINES,
} from './mockDb'
import { resolveActiveUser } from './mockAuth'

const FACTORY_SCOPED_ROLES = new Set(['manager', 'operator'])
const MACHINE_WRITE_ROLES = new Set(['admin', 'manager'])
const NON_MACHINE_ROLES = new Set(['super_admin'])

// Bloqueia se o perfil não puder criar, editar ou remover máquinas.
function assertCanWriteMachines(user, actionLabel = 'gerir máquinas') {
  if (!user || !MACHINE_WRITE_ROLES.has(user.role)) {
    throw new Error(`Não tem permissão para ${actionLabel}.`)
  }
}

// Id's das fábricas do user ativo(se for 'manager' ou 'operator').
export function getAllowedFactorySet(user = resolveActiveUser()) {
  if (!user || !FACTORY_SCOPED_ROLES.has(user.role)) {
    return null
  }

  return new Set(
    MOCK_FACTORY_USERS
      .filter((rel) => Number(rel.user_id) === Number(user.id))
      .map((rel) => Number(rel.factory_id))
      .filter((id) => !Number.isNaN(id) && id > 0)
  )
}

// Bloqueia se houver restrição de fábricas e a fábrica não estiver permitida.
function assertFactoryAllowed(factoryId, allowedSet) {
  if (!allowedSet) return
  if (!allowedSet.has(Number(factoryId))) {
    throw new Error('Não tem permissão para operar nesta fábrica.')
  }
}

// Últimas medidas daquela máquina.
function getLatestTelemetry(machineId) {
  const entries = MOCK_HISTORY
    .filter((h) => Number(h.machine_id) === Number(machineId) && h.deleted_at == null)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))

  return entries[0] || null
}

// Devolve todas as anomalias abertas associadas à máquina.
function getOpenAnomalies(machineId) {
  const historyIdsForMachine = new Set(
    MOCK_HISTORY
      .filter((h) => Number(h.machine_id) === Number(machineId) && h.deleted_at == null)
      .map((h) => h.id)
  )

  return MOCK_ANOMALIES.filter(
    (a) =>
      a.deleted_at == null &&
      a.solved_at == null &&
      a.status !== 'resolved' &&
      historyIdsForMachine.has(a.history_id)
  )
}

// Verifica se a máquina tem anomalias abertas.
function hasOpenAnomaly(machineId) {
  return getOpenAnomalies(machineId).length > 0
}

// Dados a serem mostrados na view.
function enrichMachine(machine) {
  const factory =
    MOCK_FACTORIES.find(
      (f) => Number(f.id) === Number(machine.factory_id) && f.deleted_at == null
    ) || null
  const latest = getLatestTelemetry(machine.id)
  const openAnomalyRecords = getOpenAnomalies(machine.id)
  const openAnomaly = openAnomalyRecords.length > 0
  const openAnomalyTypes = [...new Set(openAnomalyRecords.map((a) => a.type))]

  return {
    ...machine,
    qr_code: machine.qr_code ?? null,
    factory_name: factory ? factory.name : 'Sem fábrica',
    temperature: latest ? latest.registered_temperature : null,
    noise: latest ? latest.registered_noise : null,
    has_open_anomaly: openAnomaly,
    open_anomaly_type: openAnomalyTypes[0] || null,
    open_anomaly_types: openAnomalyTypes,
    status: openAnomaly ? 'Com anomalia' : 'Operacional',
  }
}

// Listar máquinas filtradas por fábrica, empresa e pesquisa.
export async function getMachines({
  factoryId = 'all',
  enterpriseId = null,
  search = '',
} = {}) {
  await delay(150)

  const activeUser = resolveActiveUser()
  if (!activeUser || NON_MACHINE_ROLES.has(activeUser.role)) {
    return []
  }

  const allowedSet = getAllowedFactorySet(activeUser)
  const normalizedSearch = String(search || '').trim().toLowerCase()
  const enterpriseFactoryIds =
    enterpriseId !== null && enterpriseId !== undefined && enterpriseId !== 'all'
      ? new Set(
          MOCK_FACTORIES
            .filter(
              (f) => f.deleted_at == null && Number(f.enterprise_id) === Number(enterpriseId)
            )
            .map((f) => Number(f.id))
        )
      : null

  return MOCK_MACHINES
    .filter((m) => m.deleted_at == null)
    .filter((m) => {
      if (allowedSet && !allowedSet.has(Number(m.factory_id))) {
        return false
      }
      if (factoryId === 'all' || factoryId === null || factoryId === undefined) {
        return enterpriseFactoryIds ? enterpriseFactoryIds.has(Number(m.factory_id)) : true
      }
      return Number(m.factory_id) === Number(factoryId)
    })
    .map(enrichMachine)
    .filter((m) => {
      if (!normalizedSearch) return true
      return (
        m.location.toLowerCase().includes(normalizedSearch) ||
        m.code.toLowerCase().includes(normalizedSearch) ||
        m.factory_name.toLowerCase().includes(normalizedSearch)
      )
    })
}

// Criar nova máquina.
export async function createMachine(payload = {}) {
  await delay(180)

  const activeUser = resolveActiveUser()
  assertCanWriteMachines(activeUser, 'criar máquinas')

  const code = String(payload?.code || '').trim()
  const location = String(payload?.location || '').trim()
  const factoryId = Number(payload?.factory_id)
  const maxTemperature = Number(payload?.max_temperature)
  const maxNoise = Number(payload?.max_noise)

  if (!code || !location || !factoryId) {
    throw new Error('Preencha o código, a localização/área e a fábrica.')
  }

  if (Number.isNaN(maxTemperature) || Number.isNaN(maxNoise)) {
    throw new Error('Temperatura máxima e ruído máximo têm de ser números válidos.')
  }

  const factoryExists = MOCK_FACTORIES.some(
    (f) => Number(f.id) === factoryId && f.deleted_at == null
  )
  if (!factoryExists) {
    throw new Error('A fábrica selecionada não existe.')
  }

  assertFactoryAllowed(factoryId, getAllowedFactorySet(activeUser))

  const duplicateCode = MOCK_MACHINES.some(
    (m) =>
      m.deleted_at == null &&
      String(m.code || '').trim().toLowerCase() === code.toLowerCase()
  )
  if (duplicateCode) {
    throw new Error(`Já existe uma máquina com o código "${code}".`)
  }

  const nextId =
    MOCK_MACHINES.reduce((max, m) => Math.max(max, Number(m.id) || 0), 0) + 1
  const now = getFormattedNow()

  const newMachine = {
    id: nextId,
    factory_id: factoryId,
    code,
    location,
    max_temperature: maxTemperature,
    max_noise: maxNoise,
    qr_code: payload?.qr_code ?? null,
    created_at: now,
    updated_at: now,
    deleted_at: null,
  }

  MOCK_MACHINES.push(newMachine)
  return enrichMachine(newMachine)
}

// Atualizar máquina.
export async function updateMachine(machineId, payload = {}) {
  await delay(180)

  const activeUser = resolveActiveUser()
  assertCanWriteMachines(activeUser, 'editar máquinas')

  const index = MOCK_MACHINES.findIndex(
    (m) => Number(m.id) === Number(machineId) && m.deleted_at == null
  )
  if (index === -1) {
    throw new Error('Máquina não encontrada.')
  }

  const allowedSet = getAllowedFactorySet(activeUser)
  const current = MOCK_MACHINES[index]
  assertFactoryAllowed(current.factory_id, allowedSet)

  const code = payload?.code !== undefined ? String(payload.code).trim() : current.code
  const location =
    payload?.location !== undefined ? String(payload.location).trim() : current.location
  const factoryId =
    payload?.factory_id !== undefined ? Number(payload.factory_id) : Number(current.factory_id)
  const maxTemperature =
    payload?.max_temperature !== undefined
      ? Number(payload.max_temperature)
      : current.max_temperature
  const maxNoise =
    payload?.max_noise !== undefined ? Number(payload.max_noise) : current.max_noise

  if (!code || !location || !factoryId) {
    throw new Error('Preencha o código, a localização/área e a fábrica.')
  }

  if (Number.isNaN(maxTemperature) || Number.isNaN(maxNoise)) {
    throw new Error('Temperatura máxima e ruído máximo têm de ser números válidos.')
  }

  const factoryExists = MOCK_FACTORIES.some(
    (f) => Number(f.id) === factoryId && f.deleted_at == null
  )
  if (!factoryExists) {
    throw new Error('A fábrica selecionada não existe.')
  }

  assertFactoryAllowed(factoryId, allowedSet)

  const duplicateCode = MOCK_MACHINES.some(
    (m) =>
      Number(m.id) !== Number(current.id) &&
      m.deleted_at == null &&
      String(m.code || '').trim().toLowerCase() === code.toLowerCase()
  )
  if (duplicateCode) {
    throw new Error(`Já existe outra máquina com o código "${code}".`)
  }

  const updated = {
    ...current,
    code,
    location,
    factory_id: factoryId,
    max_temperature: maxTemperature,
    max_noise: maxNoise,
    updated_at: getFormattedNow(),
  }

  MOCK_MACHINES[index] = updated
  return enrichMachine(updated)
}

// Eliminar máquina.
export async function deleteMachine(machineId) {
  await delay(160)

  const activeUser = resolveActiveUser()
  assertCanWriteMachines(activeUser, 'remover máquinas')

  const index = MOCK_MACHINES.findIndex(
    (m) => Number(m.id) === Number(machineId) && m.deleted_at == null
  )
  if (index === -1) {
    throw new Error('Máquina não encontrada.')
  }

  assertFactoryAllowed(MOCK_MACHINES[index].factory_id, getAllowedFactorySet(activeUser))

  if (hasOpenAnomaly(machineId)) {
    throw new Error(
      'Não é possível remover esta máquina enquanto tiver anomalias abertas.'
    )
  }

  const now = getFormattedNow()
  MOCK_MACHINES[index] = {
    ...MOCK_MACHINES[index],
    deleted_at: now,
    updated_at: now,
  }

  return true
}

// Média diária dos últimos 7 dias de temperatura e ruído da máquina.
export async function getMachineSevenDayAverages(machineId) {
  await delay(120)

  const activeUser = resolveActiveUser()
  if (!activeUser || NON_MACHINE_ROLES.has(activeUser.role)) {
    return { labels: [], temperatures: [], noises: [] }
  }

  const machine = MOCK_MACHINES.find(
    (m) => Number(m.id) === Number(machineId) && m.deleted_at == null
  )
  if (!machine) throw new Error('Máquina não encontrada.')

  assertFactoryAllowed(machine.factory_id, getAllowedFactorySet(activeUser))

  const pad = (n) => String(n).padStart(2, '0')
  const today = new Date()

  const days = Array.from({ length: 7 }, (_, idx) => {
    const d = new Date(today)
    d.setDate(today.getDate() - (6 - idx))
    const full = `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`
    return { full, label: full.slice(0, 5), temps: [], noises: [] }
  })

  for (const h of MOCK_HISTORY) {
    if (h.deleted_at != null || Number(h.machine_id) !== Number(machineId)) continue
    const day = days.find((d) => String(h.created_at || '').startsWith(d.full))
    if (!day) continue

    if (h.registered_temperature != null) day.temps.push(Number(h.registered_temperature))
    if (h.registered_noise != null) day.noises.push(Number(h.registered_noise))
  }

  const avg = (list) =>
    list.length ? Number((list.reduce((s, n) => s + n, 0) / list.length).toFixed(1)) : null

  return {
    labels: days.map((d) => d.label),
    temperatures: days.map((d) => avg(d.temps)),
    noises: days.map((d) => avg(d.noises)),
  }
}
