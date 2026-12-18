import {
  MOCK_ANOMALIES,
  MOCK_DRONES,
  MOCK_ENTERPRISES,
  MOCK_FACTORIES,
  MOCK_FACTORY_USERS,
  MOCK_HISTORY,
  MOCK_MACHINES,
  MOCK_USERS,
  delay,
  getFormattedNow,
} from '../mockDb'
import { resolveActiveUser } from '../mockAuth'

const FACTORY_SCOPED_ROLES = new Set(['manager', 'operator'])

// Ids seguintes para adicionar a empresa e o novo administrador.
let nextEnterpriseId =
  MOCK_ENTERPRISES.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1

let nextAdminUserId =
  MOCK_USERS.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1

// Id's das empresas do user ativo(se for 'manager' ou 'operator').
function getScopedEnterpriseIdsForUser(user) {
  if (!user || !FACTORY_SCOPED_ROLES.has(user.role)) {
    return null
  }

  const allowedFactoryIds = new Set(
    MOCK_FACTORY_USERS
      .filter((rel) => Number(rel.user_id) === Number(user.id))
      .map((rel) => Number(rel.factory_id))
      .filter((id) => !Number.isNaN(id) && id > 0)
  )

  return new Set(
    MOCK_FACTORIES
      .filter((f) => f.deleted_at == null && allowedFactoryIds.has(Number(f.id)))
      .map((f) => Number(f.enterprise_id))
      .filter((id) => !Number.isNaN(id) && id > 0)
  )
}

// Verifica se é super_admin
function assertIsSuperAdmin(user, actionLabel = 'gerir empresas') {
  if (!user || user.role !== 'super_admin') {
    throw new Error(`Apenas o Super Admin pode ${actionLabel}.`)
  }
}

// Verifica se é admin.
function assertIsAdmin(user, actionLabel = 'editar empresas') {
  if (!user || user.role !== 'admin') {
    throw new Error(`Apenas o Administrador pode ${actionLabel}.`)
  }
}

// Vê se existe admin válido associado à empresa.
function getValidAdminOrThrow(userId, excludeEnterpriseId = null) {
  const adminUser = MOCK_USERS.find(
    (u) =>
      Number(u.id) === Number(userId) &&
      u.deleted_at == null &&
      u.role === 'admin'
  )
  if (!adminUser) {
    throw new Error('Administrador da empresa inválido.')
  }

  const adminAlreadyAssigned = MOCK_ENTERPRISES.some(
    (e) =>
      e.deleted_at == null &&
      Number(e.id) !== Number(excludeEnterpriseId) &&
      Number(e.user_id) === Number(userId)
  )
  if (adminAlreadyAssigned) {
    throw new Error(
      `O administrador "${adminUser.name}" já está associado a outra empresa.`
    )
  }

  return adminUser
}

// Acrescenta dados da empresa.
function enrichEnterprise(enterprise) {
  const admin =
    MOCK_USERS.find(
      (u) => Number(u.id) === Number(enterprise.user_id) && u.deleted_at == null
    ) || null

  return {
    ...enterprise,
    admin_name: admin ? admin.name : 'Sem administrador',
    admin_email: admin ? admin.email : '',
  }
}

// Todas as empresas do utilizador ativo.
export async function getEnterprises({ currentUser = null } = {}) {
  await delay(120)

  const activeUser = resolveActiveUser(currentUser)
  const scopedEnterpriseIds = getScopedEnterpriseIdsForUser(activeUser)

  return MOCK_ENTERPRISES
    .filter((e) => e.deleted_at == null)
    .filter((e) => {
      if (activeUser?.role === 'admin') {
        return Number(e.user_id) === Number(activeUser.id)
      }
      if (scopedEnterpriseIds) {
        return scopedEnterpriseIds.has(Number(e.id))
      }
      return true
    })
    .map(enrichEnterprise)
}

// Criar empresa e o respetivo utilizador administrador.
export async function createEnterprise(payload, { currentUser = null } = {}) {
  await delay(140)

  const activeUser = resolveActiveUser(currentUser)
  assertIsSuperAdmin(activeUser, 'criar empresas')

  const name = String(payload?.name || '').trim()
  const code = String(payload?.code || '').trim()
  const adminName = String(payload?.admin_name ?? payload?.adminName ?? '').trim()
  const adminEmail = String(payload?.admin_email ?? payload?.adminEmail ?? '')
    .trim()
    .toLowerCase()
  const adminPhotoPath =
    payload?.admin_photo_path !== undefined && payload?.admin_photo_path !== null
      ? String(payload.admin_photo_path).trim() || null
      : null

  if (!name || !code || !adminName || !adminEmail) {
    throw new Error(
      'Preencha o nome, o código e os dados do administrador da empresa.'
    )
  }

  const duplicateCode = MOCK_ENTERPRISES.some(
    (e) =>
      e.deleted_at == null &&
      String(e.code || '').trim().toLowerCase() === code.toLowerCase()
  )
  if (duplicateCode) {
    throw new Error(`Já existe uma empresa com o código "${code}".`)
  }

  const duplicateEmail = MOCK_USERS.some(
    (u) =>
      u.deleted_at == null &&
      String(u.email || '').trim().toLowerCase() === adminEmail
  )
  if (duplicateEmail) {
    throw new Error(`Já existe um utilizador com o email "${adminEmail}".`)
  }

  const now = getFormattedNow()

  const adminUser = {
    id: nextAdminUserId++,
    name: adminName,
    email: adminEmail,
    role: 'admin',
    password: null,
    password_setup_pending: true,
    photo_path: adminPhotoPath,
    created_at: now,
    updated_at: now,
    deleted_at: null,
  }
  MOCK_USERS.push(adminUser)

  const enterprise = {
    id: nextEnterpriseId++,
    name,
    code,
    logo_path: null,
    description: String(payload?.description || '').trim() || null,
    user_id: adminUser.id,
    created_at: now,
    updated_at: now,
    deleted_at: null,
  }
  MOCK_ENTERPRISES.push(enterprise)

  return enrichEnterprise(enterprise)
}

// Atualizar empresa.
export async function updateEnterprise(id, payload, { currentUser = null } = {}) {
  await delay(140)

  const activeUser = resolveActiveUser(currentUser)
  assertIsAdmin(activeUser, 'editar a sua empresa')

  const index = MOCK_ENTERPRISES.findIndex(
    (e) => Number(e.id) === Number(id) && e.deleted_at == null
  )
  if (index === -1) {
    throw new Error('Empresa não encontrada.')
  }

  const current = MOCK_ENTERPRISES[index]
  if (Number(current.user_id) !== Number(activeUser.id)) {
    throw new Error('Não tem permissão para editar esta empresa.')
  }

  const name = payload?.name !== undefined ? String(payload.name).trim() : current.name
  const code = payload?.code !== undefined ? String(payload.code).trim() : current.code
  const userId = Number(current.user_id)

  if (!name || !code) {
    throw new Error('Preencha o nome e o código da empresa.')
  }

  getValidAdminOrThrow(userId, current.id)

  const duplicateCode = MOCK_ENTERPRISES.some(
    (e) =>
      e.deleted_at == null &&
      Number(e.id) !== Number(current.id) &&
      String(e.code || '').trim().toLowerCase() === code.toLowerCase()
  )
  if (duplicateCode) {
    throw new Error(`Já existe outra empresa com o código "${code}".`)
  }

  const updated = {
    ...current,
    name,
    code,
    user_id: userId,
    ...(payload?.description !== undefined
      ? { description: String(payload.description || '').trim() || null }
      : {}),
    updated_at: getFormattedNow(),
  }

  MOCK_ENTERPRISES[index] = updated
  return enrichEnterprise(updated)
}

// Eliminar empresa.
export async function deleteEnterprise(id, { currentUser = null } = {}) {
  await delay(140)

  const activeUser = resolveActiveUser(currentUser)
  assertIsSuperAdmin(activeUser, 'remover empresas')

  const activeEnterprises = MOCK_ENTERPRISES.filter((e) => e.deleted_at == null)
  if (activeEnterprises.length <= 1) {
    throw new Error('Tem de existir pelo menos uma empresa ativa no sistema.')
  }

  const index = MOCK_ENTERPRISES.findIndex(
    (e) => Number(e.id) === Number(id) && e.deleted_at == null
  )
  if (index === -1) {
    throw new Error('Empresa não encontrada.')
  }

  const enterprise = MOCK_ENTERPRISES[index]
  const now = getFormattedNow()

  const deletedFactoryIds = new Set()
  for (let i = 0; i < MOCK_FACTORIES.length; i++) {
    const f = MOCK_FACTORIES[i]
    if (f.deleted_at == null && Number(f.enterprise_id) === Number(enterprise.id)) {
      deletedFactoryIds.add(Number(f.id))
      MOCK_FACTORIES[i] = { ...f, deleted_at: now, updated_at: now }
    }
  }

  const deletedMachineIds = new Set()
  for (let i = 0; i < MOCK_MACHINES.length; i++) {
    const m = MOCK_MACHINES[i]
    if (m.deleted_at == null && deletedFactoryIds.has(Number(m.factory_id))) {
      deletedMachineIds.add(Number(m.id))
      MOCK_MACHINES[i] = { ...m, deleted_at: now }
    }
  }

  const deletedDroneIds = new Set()
  for (let i = 0; i < MOCK_DRONES.length; i++) {
    const d = MOCK_DRONES[i]
    if (d.deleted_at == null && deletedFactoryIds.has(Number(d.factory_id))) {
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

  const affectedUserIds = new Set()
  for (let i = MOCK_FACTORY_USERS.length - 1; i >= 0; i--) {
    const rel = MOCK_FACTORY_USERS[i]
    if (deletedFactoryIds.has(Number(rel.factory_id))) {
      affectedUserIds.add(Number(rel.user_id))
      MOCK_FACTORY_USERS.splice(i, 1)
    }
  }

  if (enterprise.user_id != null) {
    affectedUserIds.add(Number(enterprise.user_id))
  }

  const remainingActiveFactoryIds = new Set(
    MOCK_FACTORIES
      .filter((f) => f.deleted_at == null)
      .map((f) => Number(f.id))
  )

  for (let i = 0; i < MOCK_USERS.length; i++) {
    const u = MOCK_USERS[i]
    if (u.deleted_at != null) continue
    if (u.role === 'super_admin') continue
    if (Number(u.id) === Number(activeUser?.id)) continue
    if (!affectedUserIds.has(Number(u.id))) continue

    const isEnterpriseAdmin = Number(u.id) === Number(enterprise.user_id)
    const stillHasOtherFactory = MOCK_FACTORY_USERS.some(
      (rel) =>
        Number(rel.user_id) === Number(u.id) &&
        remainingActiveFactoryIds.has(Number(rel.factory_id))
    )

    if (isEnterpriseAdmin || !stillHasOtherFactory) {
      MOCK_USERS[i] = { ...u, deleted_at: now, updated_at: now }
    }
  }

  MOCK_ENTERPRISES[index] = {
    ...enterprise,
    deleted_at: now,
    updated_at: now,
  }

  return true
}
