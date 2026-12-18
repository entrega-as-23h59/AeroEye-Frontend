import {
  delay,
  MOCK_ANOMALIES,
  MOCK_DRONES,
  MOCK_ENTERPRISES,
  MOCK_FACTORIES,
  MOCK_FACTORY_USERS,
  MOCK_HISTORY,
  MOCK_MACHINES,
  getFormattedNow,
} from '../mockDb'
import { resolveActiveUser } from '../mockAuth'
import { getAllowedFactorySet } from '../mockMachines'

const FACTORY_WRITE_ROLES = new Set(['admin', 'manager'])

// Id seguinte para adicionar a fábrica.
let nextFactoryId =
  MOCK_FACTORIES.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1

// Bloqueia se o perfil não puder criar, editar ou remover fábricas.
function assertCanWriteFactories(user) {
  if (!user || !FACTORY_WRITE_ROLES.has(user.role)) {
    throw new Error('Não tem permissão para gerir fábricas.')
  }
}

// Bloqueia se houver restrição de fábricas e a fábrica não estiver permitida.
function assertFactoryAllowed(factoryId, allowedSet) {
  if (!allowedSet) return
  if (!allowedSet.has(Number(factoryId))) {
    throw new Error('Não tem permissão para gerir esta fábrica.')
  }
}

// Acrescenta dados da fábrica.
function enrichFactory(factory) {
  const enterprise =
    MOCK_ENTERPRISES.find(
      (e) => Number(e.id) === Number(factory.enterprise_id) && e.deleted_at == null
    ) || null

  return {
    ...factory,
    enterprise_name: enterprise ? enterprise.name : 'Sem empresa',
  }
}

// Todas as fábricas do utilizador ativo.
export async function getFactories({ enterpriseId = null, currentUser = null } = {}) {
  await delay(120)

  const allowedSet = getAllowedFactorySet(currentUser)

  return MOCK_FACTORIES
    .filter((f) => f.deleted_at == null)
    .filter((f) => {
      if (allowedSet && !allowedSet.has(Number(f.id))) {
        return false
      }
      if (enterpriseId === null || enterpriseId === undefined || enterpriseId === 'all') {
        return true
      }
      return Number(f.enterprise_id) === Number(enterpriseId)
    })
    .map(enrichFactory)
}

// Criar fábrica.
export async function createFactory(payload, { currentUser = null } = {}) {
  await delay(140)

  const activeUser = resolveActiveUser(currentUser)
  assertCanWriteFactories(activeUser)

  const name = String(payload?.name || '').trim()
  const code = String(payload?.code || '').trim()
  const location = String(payload?.location || '').trim()
  const rawEnterpriseId =
    payload?.enterprise_id !== undefined && payload?.enterprise_id !== ''
      ? payload.enterprise_id
      : activeUser?.enterprise_id
  const enterpriseId = Number(rawEnterpriseId)

  if (!name || !code || !location) {
    throw new Error('Preencha o nome, o código e a localização.')
  }

  if (!enterpriseId) {
    throw new Error('Não foi possível identificar a empresa do utilizador.')
  }

  const enterpriseExists = MOCK_ENTERPRISES.some(
    (e) => Number(e.id) === enterpriseId && e.deleted_at == null
  )
  if (!enterpriseExists) {
    throw new Error('A empresa associada não existe.')
  }

  const duplicateCode = MOCK_FACTORIES.some(
    (f) =>
      f.deleted_at == null &&
      String(f.code || '').trim().toLowerCase() === code.toLowerCase()
  )
  if (duplicateCode) {
    throw new Error(`Já existe uma fábrica com o código "${code}".`)
  }

  const now = getFormattedNow()
  const factory = {
    id: nextFactoryId++,
    enterprise_id: enterpriseId,
    name,
    code,
    location,
    created_at: now,
    updated_at: now,
    deleted_at: null,
  }

  MOCK_FACTORIES.push(factory)
  return enrichFactory(factory)
}

// Atualizar fábrica.
export async function updateFactory(id, payload, { currentUser = null } = {}) {
  await delay(140)

  const activeUser = resolveActiveUser(currentUser)
  assertCanWriteFactories(activeUser)

  const index = MOCK_FACTORIES.findIndex(
    (f) => Number(f.id) === Number(id) && f.deleted_at == null
  )
  if (index === -1) {
    throw new Error('Fábrica não encontrada.')
  }

  const allowedSet = getAllowedFactorySet(activeUser)
  const current = MOCK_FACTORIES[index]
  assertFactoryAllowed(current.id, allowedSet)

  const name = payload?.name !== undefined ? String(payload.name).trim() : current.name
  const code = payload?.code !== undefined ? String(payload.code).trim() : current.code
  const location =
    payload?.location !== undefined ? String(payload.location).trim() : current.location
  const enterpriseId =
    payload?.enterprise_id !== undefined && payload?.enterprise_id !== ''
      ? Number(payload.enterprise_id)
      : Number(current.enterprise_id)

  if (!name || !code || !location || !enterpriseId) {
    throw new Error('Preencha o nome, o código e a localização.')
  }

  const enterpriseExists = MOCK_ENTERPRISES.some(
    (e) => Number(e.id) === enterpriseId && e.deleted_at == null
  )
  if (!enterpriseExists) {
    throw new Error('A empresa associada não existe.')
  }

  const duplicateCode = MOCK_FACTORIES.some(
    (f) =>
      f.deleted_at == null &&
      Number(f.id) !== Number(current.id) &&
      String(f.code || '').trim().toLowerCase() === code.toLowerCase()
  )
  if (duplicateCode) {
    throw new Error(`Já existe outra fábrica com o código "${code}".`)
  }

  const updated = {
    ...current,
    name,
    code,
    location,
    enterprise_id: enterpriseId,
    updated_at: getFormattedNow(),
  }

  MOCK_FACTORIES[index] = updated
  return enrichFactory(updated)
}

// Eliminar fábrica.
export async function deleteFactory(id, { currentUser = null } = {}) {
  await delay(140)

  const activeUser = resolveActiveUser(currentUser)
  assertCanWriteFactories(activeUser)

  const index = MOCK_FACTORIES.findIndex(
    (f) => Number(f.id) === Number(id) && f.deleted_at == null
  )
  if (index === -1) {
    throw new Error('Fábrica não encontrada.')
  }

  const factory = MOCK_FACTORIES[index]
  assertFactoryAllowed(factory.id, getAllowedFactorySet(activeUser))

  const now = getFormattedNow()
  const factoryIdNum = Number(factory.id)

  const deletedMachineIds = new Set()
  for (let i = 0; i < MOCK_MACHINES.length; i++) {
    const m = MOCK_MACHINES[i]
    if (m.deleted_at == null && Number(m.factory_id) === factoryIdNum) {
      deletedMachineIds.add(Number(m.id))
      MOCK_MACHINES[i] = { ...m, deleted_at: now }
    }
  }

  const deletedDroneIds = new Set()
  for (let i = 0; i < MOCK_DRONES.length; i++) {
    const d = MOCK_DRONES[i]
    if (d.deleted_at == null && Number(d.factory_id) === factoryIdNum) {
      deletedDroneIds.add(Number(d.id))
      MOCK_DRONES[i] = { ...d, deleted_at: now, updated_at: now }
    }
  }

  const deletedHistoryIds = new Set()
  for (let i = 0; i < MOCK_HISTORY.length; i++) {
    const h = MOCK_HISTORY[i]
    if (
      h.deleted_at == null &&
      (deletedMachineIds.has(Number(h.machine_id)) ||
        deletedDroneIds.has(Number(h.drone_id)))
    ) {
      deletedHistoryIds.add(Number(h.id))
      MOCK_HISTORY[i] = { ...h, deleted_at: now, updated_at: now }
    }
  }

  for (let i = 0; i < MOCK_ANOMALIES.length; i++) {
    const a = MOCK_ANOMALIES[i]
    if (a.deleted_at == null && deletedHistoryIds.has(Number(a.history_id))) {
      MOCK_ANOMALIES[i] = { ...a, deleted_at: now, updated_at: now }
    }
  }

  if (Array.isArray(MOCK_FACTORY_USERS)) {
    for (let i = MOCK_FACTORY_USERS.length - 1; i >= 0; i--) {
      if (Number(MOCK_FACTORY_USERS[i].factory_id) === factoryIdNum) {
        MOCK_FACTORY_USERS.splice(i, 1)
      }
    }
  }

  MOCK_FACTORIES[index] = {
    ...factory,
    deleted_at: now,
    updated_at: now,
  }

  return true
}
