import {
  MOCK_ANOMALIES,
  MOCK_ENTERPRISES,
  MOCK_FACTORIES,
  MOCK_FACTORY_USERS,
  MOCK_USERS,
  delay,
  getFormattedNow,
} from '../mockDb'
import { resolveActiveUser } from '../mockAuth'

// Todas as roles que os users podem ter.
export const USER_ROLES = [
  { key: 'super_admin', label: 'Super Admin', plural: 'Super Admins' },
  { key: 'admin', label: 'Administrador', plural: 'Administradores' },
  { key: 'manager', label: 'Gestor', plural: 'Gestores' },
  { key: 'operator', label: 'Operador', plural: 'Operadores' },
  { key: 'technician', label: 'Técnico', plural: 'Técnicos' },
]

// Permissões e âmbito de cada role na gestão de utilizadores.
// A criação de 'admin' passa a ocorrer exclusivamente na criação da empresa.
const FACTORY_SCOPED_ROLES = new Set(['manager', 'operator'])
const MANAGER_MANAGED_ROLES = new Set(['operator'])
const ADMIN_MANAGED_ROLES = new Set(['manager', 'operator'])
const USER_MANAGEMENT_ROLES = new Set(['super_admin', 'admin', 'manager'])
const VALID_ROLE_KEYS = new Set(USER_ROLES.map((r) => r.key))

// Id seguinte para adicionar o user.
let nextUserId =
  MOCK_USERS.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1

// Consulta o perfil de um utilizador ativo pelo email.
export function getUserRoleByEmail(email) {
  const cleanEmail = String(email || '').trim().toLowerCase()
  if (!cleanEmail) return null

  const found = MOCK_USERS.find(
    (u) =>
      u.deleted_at == null &&
      String(u.email || '').trim().toLowerCase() === cleanEmail
  )

  return found?.role || null
}

// Verifica se pode gerir utilizadores.
function assertCanManageUsers(actorUser) {
  if (!actorUser || !USER_MANAGEMENT_ROLES.has(actorUser.role)) {
    throw new Error('Não tem permissão para gerir utilizadores.')
  }
}

// Retorna os id's das fábricas do utilizador.
function getUserFactoryIds(userId) {
  return MOCK_FACTORY_USERS
    .filter((rel) => Number(rel.user_id) === Number(userId))
    .map((rel) => Number(rel.factory_id))
}

// Set de IDs de fábricas para o utilizador ativo(se for 'manager').
function getAllowedFactorySetForActor(actorUser) {
  if (!actorUser || actorUser.role !== 'manager') {
    return null
  }
  return new Set(getUserFactoryIds(actorUser.id))
}

// Verifica se 'actorUser'(quem quer fazer a ação) pode gerir
// 'targetRole'(quem vai sofrer a ação) segundo a role na criação/remoção.
function isRoleAllowedForActor(actorUser, targetRole) {
  if (!actorUser || !targetRole) return false
  if (actorUser.role === 'admin') return ADMIN_MANAGED_ROLES.has(targetRole)
  if (actorUser.role === 'manager') return MANAGER_MANAGED_ROLES.has(targetRole)
  return false
}

// Verifica se 'actorUser' pode editar um utilizador existente (incluindo técnico livre).
function canActorEditUser(actorUser, targetUser, actorAllowedFactorySet) {
  if (!actorUser || !targetUser) return false
  if (targetUser.role === 'technician') {
    return ['admin', 'manager'].includes(actorUser.role)
  }
  if (targetUser.role === 'admin') {
    return actorUser.role === 'super_admin'
  }
  if (!isRoleAllowedForActor(actorUser, targetUser.role)) {
    return false
  }
  if (actorAllowedFactorySet) {
    const currentFactories = getUserFactoryIds(targetUser.id)
    if (!currentFactories.some((fid) => actorAllowedFactorySet.has(Number(fid)))) {
      return false
    }
  }
  return true
}

// Id's de fábricas normalizados.
function normalizeFactoryIds(factoryIds = []) {
  return Array.from(
    new Set(
      (factoryIds || [])
        .map((id) => Number(id))
        .filter((id) => !Number.isNaN(id) && id > 0)
    )
  )
}

// Bloqueia se algum id de fábrica normalizado estiver fora de 'allowedSet'.
function assertFactoryIdsAllowed(factoryIds = [], allowedSet) {
  if (!allowedSet) return
  const invalid = normalizeFactoryIds(factoryIds).filter((id) => !allowedSet.has(id))
  if (invalid.length > 0) {
    throw new Error('Não tem permissão para associar utilizadores a fábricas fora do seu escopo.')
  }
}

// O utilizador precisa de ter uma fábrica associada.
function assertRequiredFactoryIds(role, factoryIds = []) {
  if (!FACTORY_SCOPED_ROLES.has(role)) return
  const normalized = normalizeFactoryIds(factoryIds)
  if (normalized.length === 0) {
    throw new Error('Selecione pelo menos uma fábrica associada.')
  }
}

// Substitui as associações atuais do utilizador na bd.
function setUserFactoryIds(userId, factoryIds = []) {
  const uniqueIds = normalizeFactoryIds(factoryIds)

  for (let i = MOCK_FACTORY_USERS.length - 1; i >= 0; i--) {
    if (Number(MOCK_FACTORY_USERS[i].user_id) === Number(userId)) {
      MOCK_FACTORY_USERS.splice(i, 1)
    }
  }

  uniqueIds.forEach((factoryId) => {
    MOCK_FACTORY_USERS.push({
      user_id: Number(userId),
      factory_id: factoryId,
    })
  })
}

// Mapeia o id de uma fábrica para acessos rápidos.
function getFactoriesMap() {
  return new Map(
    MOCK_FACTORIES
      .filter((f) => f.deleted_at == null)
      .map((f) => [Number(f.id), f])
  )
}

// Acrescenta dados do user.
function enrichUser(user, factoriesMap) {
  const isFactoryScoped = FACTORY_SCOPED_ROLES.has(user.role)
  const factoryIds = isFactoryScoped ? getUserFactoryIds(user.id) : []
  const factoryNames = factoryIds
    .map((id) => factoriesMap.get(id)?.name)
    .filter(Boolean)

  const ownedEnterprise =
    user.role === 'admin'
      ? MOCK_ENTERPRISES.find(
          (e) => e.deleted_at == null && Number(e.user_id) === Number(user.id)
        ) || null
      : null

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    photo_path: user.photo_path ?? null,
    enterprise_id: ownedEnterprise ? ownedEnterprise.id : null,
    enterprise_name: ownedEnterprise ? ownedEnterprise.name : null,
    factory_ids: factoryIds,
    factory_names: factoryNames,
    created_at: user.created_at,
    updated_at: user.updated_at,
  }
}

// Utilizadores visíveis na gestão segundo a role do utilizador ativo e filtro de empresa.
export async function getUsers({ enterpriseId = null, currentUser = null } = {}) {
  await delay(120)

  const activeUser = resolveActiveUser(currentUser)
  const actorAllowedFactorySet = getAllowedFactorySetForActor(activeUser)

  const activeFactories = MOCK_FACTORIES.filter((f) => f.deleted_at == null)
  const factoriesMap = new Map(activeFactories.map((f) => [Number(f.id), f]))

  const hasEnterpriseFilter =
    enterpriseId !== null && enterpriseId !== undefined && enterpriseId !== 'all'

  const enterpriseFactoryIds = hasEnterpriseFilter
    ? new Set(
        activeFactories
          .filter((f) => Number(f.enterprise_id) === Number(enterpriseId))
          .map((f) => Number(f.id))
      )
    : null

  return MOCK_USERS
    .filter((u) => u.deleted_at == null && u.role !== 'technician')
    .map((u) => enrichUser(u, factoriesMap))
    .filter((u) => {
      if (activeUser?.role === 'super_admin') {
        return u.role === 'admin'
      }

      if (activeUser?.role === 'admin') {
        if (!ADMIN_MANAGED_ROLES.has(u.role)) return false
      }

      if (actorAllowedFactorySet) {
        if (!MANAGER_MANAGED_ROLES.has(u.role)) return false
        const sharesAllowedFactory = u.factory_ids.some((fid) =>
          actorAllowedFactorySet.has(Number(fid))
        )
        if (!sharesAllowedFactory) return false
      }

      if (!hasEnterpriseFilter) return true
      if (u.role === 'admin') {
        return (
          Number(u.enterprise_id) === Number(enterpriseId) || u.enterprise_id == null
        )
      }
      return u.factory_ids.some((fid) => enterpriseFactoryIds.has(fid))
    })
}

// Criar utilizador (administradores são criados na criação da empresa).
export async function createUser(payload, { currentUser = null } = {}) {
  await delay(140)

  const activeUser = resolveActiveUser(currentUser)
  assertCanManageUsers(activeUser)

  if (activeUser.role === 'super_admin') {
    throw new Error(
      'Os administradores são criados diretamente ao criar uma empresa.'
    )
  }

  const actorAllowedFactorySet = getAllowedFactorySetForActor(activeUser)

  const name = String(payload?.name || '').trim()
  const email = String(payload?.email || '').trim().toLowerCase()
  const role = String(payload?.role || 'operator').trim()
  const photoPath =
    payload?.photo_path !== undefined && payload?.photo_path !== null
      ? String(payload.photo_path).trim() || null
      : null

  if (!name || !email) {
    throw new Error('Preencha o nome e o email do utilizador.')
  }

  if (!VALID_ROLE_KEYS.has(role) || role === 'admin' || role === 'super_admin') {
    throw new Error('Perfil de utilizador inválido para criação direta.')
  }

  const canCreateRole =
    role === 'technician'
      ? ['admin', 'manager'].includes(activeUser.role)
      : isRoleAllowedForActor(activeUser, role)

  if (!canCreateRole) {
    throw new Error('Não tem permissão para criar utilizadores com este perfil.')
  }

  if (FACTORY_SCOPED_ROLES.has(role)) {
    assertRequiredFactoryIds(role, payload?.factory_ids || [])
    assertFactoryIdsAllowed(payload?.factory_ids || [], actorAllowedFactorySet)
  }

  const existingUser = MOCK_USERS.find(
    (u) =>
      u.deleted_at == null &&
      String(u.email || '').trim().toLowerCase() === email
  )

  if (existingUser) {
    if (role === 'technician' && existingUser.role === 'technician') {
      return enrichUser(existingUser, getFactoriesMap())
    }
    throw new Error(`Já existe um utilizador com o email "${email}".`)
  }

  const now = getFormattedNow()
  const user = {
    id: nextUserId++,
    name,
    email,
    role,
    password: null,
    password_setup_pending: true,
    photo_path: photoPath,
    created_at: now,
    updated_at: now,
    deleted_at: null,
  }

  MOCK_USERS.push(user)
  setUserFactoryIds(
    user.id,
    FACTORY_SCOPED_ROLES.has(role) ? payload?.factory_ids || [] : []
  )

  return enrichUser(user, getFactoriesMap())
}

// Atualizar utilizador.
export async function updateUser(id, payload, { currentUser = null } = {}) {
  await delay(140)

  const activeUser = resolveActiveUser(currentUser)
  assertCanManageUsers(activeUser)

  const actorAllowedFactorySet = getAllowedFactorySetForActor(activeUser)

  const index = MOCK_USERS.findIndex(
    (u) => Number(u.id) === Number(id) && u.deleted_at == null
  )
  if (index === -1) {
    throw new Error('Utilizador não encontrado.')
  }

  const current = MOCK_USERS[index]
  if (!canActorEditUser(activeUser, current, actorAllowedFactorySet)) {
    throw new Error('Não tem permissão para editar este utilizador.')
  }

  const name = payload?.name !== undefined ? String(payload.name).trim() : current.name
  const email =
    payload?.email !== undefined ? String(payload.email).trim().toLowerCase() : current.email
  const role =
    current.role === 'technician' && payload?.role === undefined
      ? 'technician'
      : current.role === 'admin' && payload?.role === undefined
        ? 'admin'
        : payload?.role !== undefined
          ? String(payload.role).trim()
          : current.role

  if (!name || !email) {
    throw new Error('Preencha o nome e o email do utilizador.')
  }

  if (!VALID_ROLE_KEYS.has(role)) {
    throw new Error('Perfil de utilizador inválido.')
  }

  const canAssignRole =
    current.role === 'technician' && role === 'technician'
      ? ['admin', 'manager'].includes(activeUser.role)
      : current.role === 'admin' && role === 'admin'
        ? activeUser.role === 'super_admin'
        : isRoleAllowedForActor(activeUser, role)

  if (!canAssignRole) {
    throw new Error('Não tem permissão para atribuir este perfil.')
  }

  const nextFactoryIds = FACTORY_SCOPED_ROLES.has(role)
    ? Array.isArray(payload?.factory_ids)
      ? payload.factory_ids
      : getUserFactoryIds(current.id)
    : []

  if (FACTORY_SCOPED_ROLES.has(role)) {
    assertRequiredFactoryIds(role, nextFactoryIds)
    assertFactoryIdsAllowed(nextFactoryIds, actorAllowedFactorySet)
  }

  const duplicateEmail = MOCK_USERS.some(
    (u) =>
      u.deleted_at == null &&
      Number(u.id) !== Number(current.id) &&
      String(u.email || '').trim().toLowerCase() === email
  )
  if (duplicateEmail) {
    throw new Error(`Já existe outro utilizador com o email "${email}".`)
  }

  if (current.role === 'admin' && role !== 'admin') {
    const ownsEnterprise = MOCK_ENTERPRISES.some(
      (e) => e.deleted_at == null && Number(e.user_id) === Number(current.id)
    )
    if (ownsEnterprise) {
      throw new Error(
        'Não pode alterar o perfil deste administrador enquanto estiver associado a uma empresa.'
      )
    }
  }

  const previousEmail = String(current.email || '').trim().toLowerCase()
  const emailChanged = previousEmail !== email
  const now = getFormattedNow()

  const nextPassword =
    payload?.password && String(payload.password).trim()
      ? String(payload.password).trim()
      : current.password

  const nextPhotoPath =
    payload?.photo_path !== undefined
      ? String(payload.photo_path || '').trim() || null
      : (current.photo_path ?? null)

  const updated = {
    ...current,
    name,
    email,
    role,
    password: nextPassword,
    password_setup_pending: emailChanged ? true : current.password_setup_pending,
    email_changed_at: emailChanged ? now : (current.email_changed_at ?? null),
    photo_path: nextPhotoPath,
    updated_at: now,
  }

  MOCK_USERS[index] = updated
  setUserFactoryIds(updated.id, FACTORY_SCOPED_ROLES.has(role) ? nextFactoryIds : [])

  return {
    ...enrichUser(updated, getFactoriesMap()),
    email_changed: emailChanged,
    previous_email: emailChanged ? previousEmail : null,
  }
}

// Marca pedido de reset pendente sem alterar a password atual.
export async function requestUserPasswordResetEmail(id) {
  await delay(140)

  const index = MOCK_USERS.findIndex(
    (u) => Number(u.id) === Number(id) && u.deleted_at == null
  )
  if (index === -1) {
    throw new Error('Utilizador não encontrado.')
  }

  const now = getFormattedNow()
  MOCK_USERS[index] = {
    ...MOCK_USERS[index],
    password_setup_pending: true,
    password_reset_sent_at: now,
    updated_at: now,
  }

  return {
    sent: true,
    email: MOCK_USERS[index].email,
    sent_at: now,
  }
}

// Confirma token/email não vazios, valida nova password e limpa estado pendente.
export async function resetUserPasswordWithToken({
  token,
  email,
  password,
  password_confirmation,
}) {
  await delay(140)

  const cleanToken = String(token || '').trim()
  const cleanEmail = String(email || '').trim().toLowerCase()
  const cleanPassword = String(password || '').trim()
  const cleanConfirmation = String(password_confirmation || '').trim()

  if (!cleanToken || !cleanEmail) {
    throw new Error('Link inválido ou expirado.')
  }

  if (cleanPassword.length < 8) {
    throw new Error('A palavra-passe deve ter pelo menos 8 caracteres.')
  }

  if (cleanPassword !== cleanConfirmation) {
    throw new Error('As palavras-passe não coincidem.')
  }

  const index = MOCK_USERS.findIndex(
    (u) =>
      u.deleted_at == null &&
      String(u.email || '').trim().toLowerCase() === cleanEmail
  )

  if (index === -1) {
    throw new Error('Utilizador não encontrado.')
  }

  const now = getFormattedNow()
  MOCK_USERS[index] = {
    ...MOCK_USERS[index],
    password: cleanPassword,
    password_setup_pending: false,
    updated_at: now,
  }

  return {
    reset: true,
    email: MOCK_USERS[index].email,
    role: MOCK_USERS[index].role,
  }
}

// Cria novo admin, transfere a empresa e remove o admin anterior.
export async function replaceAndDeleteAdminUser(
  adminId,
  replacementPayload,
  { currentUser = null } = {}
) {
  await delay(140)

  const activeUser = resolveActiveUser(currentUser)
  assertCanManageUsers(activeUser)

  if (activeUser.role !== 'super_admin') {
    throw new Error('Apenas o Super Admin pode substituir e remover administradores.')
  }

  if (activeUser.id != null && Number(adminId) === Number(activeUser.id)) {
    throw new Error('Não pode remover o utilizador com sessão iniciada.')
  }

  const targetIndex = MOCK_USERS.findIndex(
    (u) => Number(u.id) === Number(adminId) && u.deleted_at == null
  )
  if (targetIndex === -1) {
    throw new Error('Administrador não encontrado.')
  }

  const targetAdmin = MOCK_USERS[targetIndex]
  if (targetAdmin.role !== 'admin') {
    throw new Error('Apenas contas com perfil de Administrador podem ser substituídas.')
  }

  const enterpriseIndex = MOCK_ENTERPRISES.findIndex(
    (e) => e.deleted_at == null && Number(e.user_id) === Number(adminId)
  )
  if (enterpriseIndex === -1) {
    throw new Error('Este administrador não está associado a nenhuma empresa.')
  }

  const newName = String(replacementPayload?.name || '').trim()
  const newEmail = String(replacementPayload?.email || '').trim().toLowerCase()
  const newPhotoPath =
    replacementPayload?.photo_path !== undefined && replacementPayload?.photo_path !== null
      ? String(replacementPayload.photo_path).trim() || null
      : null

  if (!newName || !newEmail) {
    throw new Error('Preencha o nome e o email do novo administrador.')
  }

  const duplicateEmail = MOCK_USERS.some(
    (u) =>
      u.deleted_at == null &&
      String(u.email || '').trim().toLowerCase() === newEmail
  )
  if (duplicateEmail) {
    throw new Error(`Já existe um utilizador com o email "${newEmail}".`)
  }

  const now = getFormattedNow()
  const replacementAdmin = {
    id: nextUserId++,
    name: newName,
    email: newEmail,
    role: 'admin',
    password: null,
    password_setup_pending: true,
    photo_path: newPhotoPath,
    created_at: now,
    updated_at: now,
    deleted_at: null,
  }

  MOCK_USERS.push(replacementAdmin)

  MOCK_ENTERPRISES[enterpriseIndex] = {
    ...MOCK_ENTERPRISES[enterpriseIndex],
    user_id: replacementAdmin.id,
    updated_at: now,
  }

  MOCK_USERS[targetIndex] = {
    ...MOCK_USERS[targetIndex],
    deleted_at: now,
    updated_at: now,
  }

  return {
    deletedUserId: targetAdmin.id,
    replacementUser: enrichUser(replacementAdmin, getFactoriesMap()),
    enterpriseId: MOCK_ENTERPRISES[enterpriseIndex].id,
  }
}

// Eliminar utilizador.
export async function deleteUser(id, optionsOrUserId = null) {
  await delay(140)

  const options =
    optionsOrUserId && typeof optionsOrUserId === 'object'
      ? optionsOrUserId
      : { currentUserId: optionsOrUserId }

  const activeUser = resolveActiveUser(
    options.currentUser ??
      (options.currentUserId != null ? { id: options.currentUserId } : null)
  )
  assertCanManageUsers(activeUser)

  const actorId = activeUser.id ?? options.currentUserId
  const actorAllowedFactorySet = getAllowedFactorySetForActor(activeUser)

  if (actorId != null && Number(id) === Number(actorId)) {
    throw new Error('Não pode remover o utilizador com sessão iniciada.')
  }

  const index = MOCK_USERS.findIndex(
    (u) => Number(u.id) === Number(id) && u.deleted_at == null
  )
  if (index === -1) {
    throw new Error('Utilizador não encontrado.')
  }

  const target = MOCK_USERS[index]
  if (!isRoleAllowedForActor(activeUser, target.role)) {
    throw new Error('Não tem permissão para remover este utilizador.')
  }

  if (actorAllowedFactorySet) {
    const targetFactories = getUserFactoryIds(id)
    if (!targetFactories.some((fid) => actorAllowedFactorySet.has(Number(fid)))) {
      throw new Error('Não tem permissão para remover este utilizador.')
    }
  }

  const ownsEnterprise = MOCK_ENTERPRISES.some(
    (e) => e.deleted_at == null && Number(e.user_id) === Number(id)
  )
  if (ownsEnterprise) {
    throw new Error(
      'Não é possível remover este administrador enquanto estiver associado a uma empresa.'
    )
  }

  const hasAssignedAnomaly = MOCK_ANOMALIES.some(
    (a) => a.deleted_at == null && Number(a.technician_id) === Number(id)
  )
  if (hasAssignedAnomaly) {
    throw new Error(
      'Não é possível remover este técnico enquanto estiver atribuído a uma anomalia.'
    )
  }

  const now = getFormattedNow()
  MOCK_USERS[index] = {
    ...MOCK_USERS[index],
    deleted_at: now,
    updated_at: now,
  }

  setUserFactoryIds(id, [])
  return true
}
