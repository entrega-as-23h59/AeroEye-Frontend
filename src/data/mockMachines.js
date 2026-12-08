import {
  delay,
  MOCK_ANOMALIES,
  MOCK_FACTORIES,
  MOCK_HISTORY,
  MOCK_MACHINES,
} from './mockDb'

// Listar máquinas filtradas por fábrica, empresa e pesquisa.
export async function getMachines({
  factoryId = 'all',
  enterpriseId = null,
  search = '',
} = {}) {
  await delay(150)

  const normalizedSearch = search.trim().toLowerCase()
  const enterpriseFactoryIds =
    enterpriseId !== null && enterpriseId !== undefined && enterpriseId !== 'all'
      ? MOCK_FACTORIES
        .filter((f) => f.deleted_at === null && f.enterprise_id === Number(enterpriseId))
        .map((f) => f.id)
      : null

  return MOCK_MACHINES
    .filter((m) => m.deleted_at === null)
    .filter((m) => {
      if (factoryId === 'all' || factoryId === null || factoryId === undefined) {
        return enterpriseFactoryIds ? enterpriseFactoryIds.includes(m.factory_id) : true
      }
      return m.factory_id === Number(factoryId)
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

// Dados a serem mostrados na view.
function enrichMachine(machine) {
  const factory = MOCK_FACTORIES.find((f) => f.id === machine.factory_id) || null
  const latest = getLatestTelemetry(machine.id)
  const openAnomaly = hasOpenAnomaly(machine.id)

  return {
    ...machine,
    factory_name: factory ? factory.name : 'Sem fábrica',
    temperature: latest ? latest.registered_temperature : null,
    noise: latest ? latest.registered_noise : null,
    has_open_anomaly: openAnomaly,
    status: openAnomaly ? 'Com anomalia' : 'Operacional',
  }
}

// Últimas medidas daquela máquina.
function getLatestTelemetry(machineId) {
  const entries = MOCK_HISTORY
    .filter((h) => h.machine_id === Number(machineId) && h.deleted_at === null)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))

  return entries[0] || null
}

// Verifica se a máquina tem anomalias abertas.
function hasOpenAnomaly(machineId) {
  const historyIdsForMachine = MOCK_HISTORY
    .filter((h) => h.machine_id === Number(machineId) && h.deleted_at === null)
    .map((h) => h.id)

  const open = MOCK_ANOMALIES.filter(
    (a) =>
      a.deleted_at === null &&
      a.solved_at === null &&
      a.status !== 'resolved' &&
      historyIdsForMachine.includes(a.history_id)
  )

  console.log('Machine', machineId, { historyIdsForMachine, open })
  return open.length > 0
}

// Criar nova máquina.
export async function createMachine(payload) {
  await delay(180)

  const code = (payload.code || '').trim()
  const location = (payload.location || '').trim()
  const factoryId = Number(payload.factory_id)
  const maxTemperature = Number(payload.max_temperature)
  const maxNoise = Number(payload.max_noise)

  if (!code || !location || !factoryId) {
    throw new Error('Preencha o código, a localização/área e a fábrica.')
  }

  if (Number.isNaN(maxTemperature) || Number.isNaN(maxNoise)) {
    throw new Error('Temperatura máxima e ruído máximo têm de ser números válidos.')
  }

  const factoryExists = MOCK_FACTORIES.some(
    (f) => f.id === factoryId && f.deleted_at === null
  )
  if (!factoryExists) {
    throw new Error('A fábrica selecionada não existe.')
  }

  const duplicateCode = MOCK_MACHINES.some(
    (m) =>
      m.deleted_at === null &&
      m.code.trim().toLowerCase() === code.toLowerCase()
  )
  if (duplicateCode) {
    throw new Error(`Já existe uma máquina com o código "${code}".`)
  }

  const nextId =
    MOCK_MACHINES.reduce((max, m) => Math.max(max, m.id), 0) + 1
  const now = new Date().toISOString()

  const newMachine = {
    id: nextId,
    factory_id: factoryId,
    code,
    location,
    max_temperature: maxTemperature,
    max_noise: maxNoise,
    created_at: now,
    updated_at: now,
    deleted_at: null,
  }

  MOCK_MACHINES.push(newMachine)
  return enrichMachine(newMachine)
}

// Alterar máquina.
export async function updateMachine(machineId, payload) {
  await delay(180)

  const index = MOCK_MACHINES.findIndex(
    (m) => m.id === Number(machineId) && m.deleted_at === null
  )
  if (index === -1) {
    throw new Error('Máquina não encontrada.')
  }

  const current = MOCK_MACHINES[index]
  const code = payload.code !== undefined ? payload.code.trim() : current.code
  const location =
    payload.location !== undefined ? payload.location.trim() : current.location
  const factoryId =
    payload.factory_id !== undefined ? Number(payload.factory_id) : current.factory_id
  const maxTemperature =
    payload.max_temperature !== undefined
      ? Number(payload.max_temperature)
      : current.max_temperature
  const maxNoise =
    payload.max_noise !== undefined ? Number(payload.max_noise) : current.max_noise

  if (!code || !location || !factoryId) {
    throw new Error('Preencha o código, a localização/área e a fábrica.')
  }

  if (Number.isNaN(maxTemperature) || Number.isNaN(maxNoise)) {
    throw new Error('Temperatura máxima e ruído máximo têm de ser números válidos.')
  }

  const duplicateCode = MOCK_MACHINES.some(
    (m) =>
      m.id !== current.id &&
      m.deleted_at === null &&
      m.code.trim().toLowerCase() === code.toLowerCase()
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
    updated_at: new Date().toISOString(),
  }

  MOCK_MACHINES[index] = updated
  return enrichMachine(updated)
}

// Eliminar máquina.
export async function deleteMachine(machineId) {
  await delay(160)

  const index = MOCK_MACHINES.findIndex(
    (m) => m.id === Number(machineId) && m.deleted_at === null
  )
  if (index === -1) {
    throw new Error('Máquina não encontrada.')
  }

  if (hasOpenAnomaly(machineId)) {
    throw new Error(
      'Não é possível remover esta máquina enquanto tiver anomalias abertas.'
    )
  }

  MOCK_MACHINES[index] = {
    ...MOCK_MACHINES[index],
    deleted_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }

  return true
}