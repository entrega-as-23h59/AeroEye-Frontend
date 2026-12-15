<template>
  <div class="flex w-full max-w-[880px] flex-col gap-3">
    <p
      v-if="feedbackError"
      class="m-0 rounded-[12px] border border-[#fca5a5] bg-[#fef2f2] px-[14px] py-[10px] text-[12.5px] font-medium text-[#b91c1c]"
    >
      {{ feedbackError }}
    </p>

    <p
      v-if="feedbackSuccess"
      class="m-0 rounded-[12px] border border-[#86efac] bg-[#f0fdf4] px-[14px] py-[10px] text-[12.5px] font-medium text-[#166534]"
    >
      {{ feedbackSuccess }}
    </p>

    <div v-if="isSuperAdmin">
      <button
        type="button"
        class="inline-flex h-9 cursor-pointer items-center gap-2 rounded-[11px] border border-[#cbd5e1] bg-white pr-3 pl-1.5 text-[12px] font-bold text-[#0f172a] shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition hover:border-[#94a3b8] hover:bg-[#f8fafc]"
        @click="openEnterpriseModal()"
      >
        <span class="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#dbeafe] text-[#1d4ed8]">
          <Plus :size="13" />
        </span>
        <span>Nova Empresa</span>
      </button>
    </div>

    <div
      v-if="loading"
      class="rounded-[14px] border border-[#cbd5e1] bg-white px-4 py-5 text-center text-[12.5px] font-medium text-[#475569]"
    >
      A carregar empresas...
    </div>

    <div
      v-else-if="visibleEnterprises.length === 0"
      class="rounded-[14px] border border-[#cbd5e1] bg-white px-4 py-5 text-center text-[12.5px] font-medium text-[#475569]"
    >
      Não existem empresas registadas.
    </div>

    <template v-else>
      <div
        class="overflow-x-auto rounded-[14px] border border-[#cbd5e1] bg-white shadow-[0_1px_3px_rgba(15,23,42,0.05)]"
      >
        <table class="w-full border-collapse">
          <thead>
            <tr>
              <th class="border-b border-[#cbd5e1] bg-[#f8fafc] px-3.5 py-2.5 text-left text-[10.5px] font-bold tracking-[0.06em] text-[#475569] uppercase">
                Empresa
              </th>
              <th class="border-b border-[#cbd5e1] bg-[#f8fafc] px-3.5 py-2.5 text-left text-[10.5px] font-bold tracking-[0.06em] text-[#475569] uppercase">
                Código
              </th>
              <th class="border-b border-[#cbd5e1] bg-[#f8fafc] px-3.5 py-2.5 text-left text-[10.5px] font-bold tracking-[0.06em] text-[#475569] uppercase">
                Administrador
              </th>
              <th
                v-if="hasEnterpriseActionColumn"
                class="w-[96px] border-b border-[#cbd5e1] bg-[#f8fafc] px-3 py-2.5 text-center text-[10.5px] font-bold tracking-[0.06em] text-[#475569] uppercase"
              >
                Ação
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="enterprise in paginatedEnterprises"
              :key="enterprise.id"
              class="transition hover:bg-[#f8fafc] [&:last-child>td]:border-b-0"
            >
              <td class="border-b border-[#cbd5e1] px-3.5 py-2.5 align-middle">
                <div class="flex items-center gap-2.5">
                  <div class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-[#dbeafe] text-[#1d4ed8]">
                    <Briefcase :size="15" />
                  </div>
                  <div class="flex min-w-0 flex-col">
                    <strong class="truncate text-[13px] font-bold text-[#0f172a]">
                      {{ enterprise.name }}
                    </strong>
                    <span
                      v-if="enterprise.description"
                      class="truncate text-[11px] font-medium text-[#475569]"
                    >
                      {{ enterprise.description }}
                    </span>
                  </div>
                </div>
              </td>

              <td class="border-b border-[#cbd5e1] px-3.5 py-2.5 align-middle text-[12px] font-medium text-[#475569]">
                {{ enterprise.code }}
              </td>

              <td class="border-b border-[#cbd5e1] px-3.5 py-2.5 align-middle">
                <div class="flex flex-col">
                  <span class="text-[12.5px] font-semibold text-[#0f172a]">
                    {{ enterprise.admin_name || 'Sem administrador' }}
                  </span>
                  <span v-if="enterprise.admin_email" class="text-[11px] text-[#475569]">
                    {{ enterprise.admin_email }}
                  </span>
                </div>
              </td>

              <td
                v-if="hasEnterpriseActionColumn"
                class="border-b border-[#cbd5e1] px-3.5 py-2.5 align-middle whitespace-nowrap"
              >
                <div class="flex items-center justify-center gap-1.5">
                  <button
                    v-if="canEditEnterprise(enterprise)"
                    type="button"
                    title="Editar empresa"
                    :disabled="deletingKey === `enterprise-${enterprise.id}`"
                    class="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[7px] border border-[#cbd5e1] bg-white text-[#1d4ed8] transition hover:bg-[#eff6ff] disabled:cursor-not-allowed disabled:opacity-50"
                    @click="openEnterpriseModal(enterprise)"
                  >
                    <SquarePen :size="14" />
                  </button>
                  <button
                    v-if="isSuperAdmin"
                    type="button"
                    title="Remover empresa"
                    :disabled="deletingKey === `enterprise-${enterprise.id}`"
                    class="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[7px] border border-[#fca5a5] bg-white text-[#dc2626] transition hover:bg-[#fef2f2] disabled:cursor-not-allowed disabled:opacity-50"
                    @click="handleDeleteEnterprise(enterprise)"
                  >
                    <Trash2 :size="14" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div
        v-if="totalPages > 1"
        class="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-[#cbd5e1] bg-white px-4 py-3 text-[12px] text-[#475569] shadow-[0_1px_3px_rgba(15,23,42,0.05)]"
      >
        <span>
          A mostrar <strong class="text-[#0f172a]">{{ paginationStart }}–{{ paginationEnd }}</strong> de
          <strong class="text-[#0f172a]">{{ visibleEnterprises.length }}</strong> empresas
        </span>

        <div class="flex items-center gap-2">
          <button
            type="button"
            :disabled="currentPage <= 1"
            class="h-8 cursor-pointer rounded-[8px] border border-[#cbd5e1] bg-white px-3 text-[12px] font-semibold text-[#0f172a] transition hover:bg-[#f8fafc] disabled:cursor-not-allowed disabled:opacity-50"
            @click="goToPage(currentPage - 1)"
          >
            Anterior
          </button>

          <span class="px-2 font-semibold text-[#0f172a]">
            Página {{ currentPage }} de {{ totalPages }}
          </span>

          <button
            type="button"
            :disabled="currentPage >= totalPages"
            class="h-8 cursor-pointer rounded-[8px] border border-[#cbd5e1] bg-white px-3 text-[12px] font-semibold text-[#0f172a] transition hover:bg-[#f8fafc] disabled:cursor-not-allowed disabled:opacity-50"
            @click="goToPage(currentPage + 1)"
          >
            Seguinte
          </button>
        </div>
      </div>
    </template>

    <div
      v-if="enterpriseModal.open"
      class="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(15,23,42,0.48)] p-4"
      @click.self="closeEnterpriseModal"
    >
      <div class="w-full max-w-[430px] rounded-[16px] border border-[#cbd5e1] bg-white px-[22px] py-5 shadow-[0_18px_36px_rgba(15,23,42,0.18)]">
        <div class="mb-4 flex items-start justify-between gap-3">
          <div>
            <span class="mb-1 block text-[11px] font-bold tracking-[0.08em] text-[#1d4ed8] uppercase">
              GESTÃO DE EMPRESAS
            </span>
            <h2 class="m-0 text-[17px] font-bold text-[#0f172a]">
              {{ enterpriseModal.editingId ? 'Editar empresa' : 'Nova empresa' }}
            </h2>
          </div>
          <button
            type="button"
            class="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] border border-[#cbd5e1] bg-white text-[#475569] hover:bg-[#f8fafc]"
            @click="closeEnterpriseModal"
          >
            <X :size="16" />
          </button>
        </div>

        <form class="flex flex-col gap-3" @submit.prevent="saveEnterpriseModal">
          <div class="flex flex-col gap-1">
            <label for="enterprise-name" class="text-[12px] font-semibold text-[#1e293b]">
              Nome
            </label>
            <input
              id="enterprise-name"
              v-model="enterpriseForm.name"
              type="text"
              required
              placeholder="Ex.: AeroEye Industries"
              class="h-9 rounded-[10px] border border-[#cbd5e1] px-3 text-[12.5px] text-[#0f172a] focus:border-[#1d4ed8] focus:outline-none"
            />
          </div>

          <div class="flex flex-col gap-1">
            <label for="enterprise-code" class="text-[12px] font-semibold text-[#1e293b]">
              Código
            </label>
            <input
              id="enterprise-code"
              v-model="enterpriseForm.code"
              type="text"
              required
              placeholder="Ex.: aeroeye-industries"
              class="h-9 rounded-[10px] border border-[#cbd5e1] px-3 text-[12.5px] text-[#0f172a] focus:border-[#1d4ed8] focus:outline-none"
            />
          </div>

          <div v-if="!isAdmin" ref="adminDropdownRef" class="relative flex flex-col gap-1">
            <span class="text-[12px] font-semibold text-[#1e293b]">
              Administrador responsável
            </span>

            <button
              type="button"
              :disabled="availableAdmins.length === 0"
              :aria-expanded="adminDropdownOpen"
              class="flex min-h-10 w-full cursor-pointer items-center justify-between gap-2.5 rounded-[11px] border bg-white px-3 py-1.5 text-left text-[12.5px] transition disabled:cursor-not-allowed disabled:bg-[#f8fafc] disabled:text-[#94a3b8]"
              :class="
                adminDropdownOpen
                  ? 'border-[#1d4ed8] ring-3 ring-[#dbeafe]'
                  : 'border-[#cbd5e1] hover:border-[#94a3b8]'
              "
              @click="toggleAdminDropdown"
            >
              <span class="flex min-w-0 items-center gap-2.5">
                <span class="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[7px] bg-[#dbeafe] text-[#1d4ed8]">
                  <Shield :size="13" />
                </span>
                <span
                  class="truncate font-semibold"
                  :class="selectedAdmin ? 'text-[#0f172a]' : 'text-[#64748b]'"
                >
                  {{ selectedAdminLabel }}
                </span>
              </span>

              <ChevronDown
                v-if="availableAdmins.length > 0"
                :size="15"
                class="shrink-0 text-[#64748b] transition-transform duration-150"
                :class="{ 'rotate-180 text-[#1d4ed8]': adminDropdownOpen }"
              />
            </button>

            <div
              v-if="adminDropdownOpen && availableAdmins.length > 0"
              class="z-20 mt-0.5 flex max-h-48 flex-col gap-0.5 overflow-y-auto rounded-[12px] border border-[#cbd5e1] bg-white p-1.5 shadow-[0_12px_24px_rgba(15,23,42,0.12)]"
            >
              <button
                v-for="admin in availableAdmins"
                :key="admin.id"
                type="button"
                class="flex w-full cursor-pointer items-center justify-between gap-2 rounded-[8px] border-0 px-2.5 py-2 text-left text-[12.5px] transition"
                :class="
                  Number(enterpriseForm.user_id) === Number(admin.id)
                    ? 'bg-[#eff6ff] font-semibold text-[#1e40af]'
                    : 'bg-transparent font-medium text-[#1e293b] hover:bg-[#f8fafc]'
                "
                @click="selectAdmin(admin.id)"
              >
                <span class="flex min-w-0 flex-col">
                  <span class="truncate">{{ admin.name }}</span>
                  <span
                    class="truncate text-[11px]"
                    :class="
                      Number(enterpriseForm.user_id) === Number(admin.id)
                        ? 'text-[#1d4ed8]'
                        : 'text-[#64748b]'
                    "
                  >
                    {{ admin.email }}
                  </span>
                </span>
                <Check
                  v-if="Number(enterpriseForm.user_id) === Number(admin.id)"
                  :size="14"
                  class="shrink-0 text-[#1d4ed8]"
                />
              </button>
            </div>

            <span
              v-if="availableAdmins.length === 0"
              class="text-[11px] font-medium text-[#b91c1c]"
            >
              Não existem utilizadores com perfil Administrador disponíveis. Crie um utilizador Admin primeiro.
            </span>
          </div>

          <div class="flex flex-col gap-1">
            <label for="enterprise-description" class="text-[12px] font-semibold text-[#1e293b]">
              Descrição
            </label>
            <input
              id="enterprise-description"
              v-model="enterpriseForm.description"
              type="text"
              placeholder="Opcional"
              class="h-9 rounded-[10px] border border-[#cbd5e1] px-3 text-[12.5px] text-[#0f172a] focus:border-[#1d4ed8] focus:outline-none"
            />
          </div>

          <p
            v-if="enterpriseModal.error"
            class="m-0 rounded-[10px] border border-[#fca5a5] bg-[#fef2f2] px-3 py-2 text-[12px] font-medium text-[#b91c1c]"
          >
            {{ enterpriseModal.error }}
          </p>

          <div class="mt-1 flex justify-end gap-2">
            <button
              type="button"
              class="h-9 cursor-pointer rounded-[10px] border border-[#cbd5e1] bg-white px-3.5 text-[12.5px] font-semibold text-[#334155] hover:bg-[#f8fafc]"
              @click="closeEnterpriseModal"
            >
              Cancelar
            </button>
            <button
              type="submit"
              :disabled="enterpriseModal.saving || (!isAdmin && availableAdmins.length === 0)"
              class="h-9 cursor-pointer rounded-[10px] border-0 bg-[#1d4ed8] px-4 text-[12.5px] font-semibold text-white hover:bg-[#1e40af] disabled:opacity-60"
            >
              {{ enterpriseModal.saving ? 'A guardar...' : 'Guardar' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { Briefcase, Check, ChevronDown, Plus, Shield, SquarePen, Trash2, X } from '@lucide/vue'
import { getSession } from '../../data/mockAuth'
import { useOperationsContext } from '../../composables/useOperationsContext'
import {
  createEnterprise,
  deleteEnterprise,
  getEnterprises,
  updateEnterprise,
} from '../../data/mockManagement/mockEnterprise'
import { getUsers } from '../../data/mockManagement/mockUsers'

const PAGE_SIZE = 50

const {
  selectedEnterpriseId,
  currentEnterprise,
  setEnterprise,
  refreshSummary,
} = useOperationsContext()

const currentSessionUser = computed(() => getSession()?.user || null)
const isSuperAdmin = computed(() => currentSessionUser.value?.role === 'super_admin')
const isAdmin = computed(() => currentSessionUser.value?.role === 'admin')
const hasEnterpriseActionColumn = computed(() => isSuperAdmin.value || isAdmin.value)

const enterprises = ref([])
const allUsers = ref([])
const currentPage = ref(1)
const loading = ref(false)
const deletingKey = ref(null)
const feedbackError = ref('')
const feedbackSuccess = ref('')

const adminDropdownOpen = ref(false)
const adminDropdownRef = ref(null)

let latestLoadId = 0

const enterpriseModal = reactive({
  open: false,
  editingId: null,
  saving: false,
  error: '',
})

const enterpriseForm = reactive({
  name: '',
  code: '',
  user_id: '',
  description: '',
})

const visibleEnterprises = computed(() => {
  if (isSuperAdmin.value || selectedEnterpriseId?.value === 'all' || !currentEnterprise.value?.id) {
    return enterprises.value
  }
  return enterprises.value.filter(
    (e) => Number(e.id) === Number(currentEnterprise.value.id)
  )
})

const totalPages = computed(() =>
  Math.max(1, Math.ceil(visibleEnterprises.value.length / PAGE_SIZE))
)

const paginatedEnterprises = computed(() => {
  const start = (currentPage.value - 1) * PAGE_SIZE
  return visibleEnterprises.value.slice(start, start + PAGE_SIZE)
})

const paginationStart = computed(() => {
  if (visibleEnterprises.value.length === 0) return 0
  return (currentPage.value - 1) * PAGE_SIZE + 1
})

const paginationEnd = computed(() =>
  Math.min(visibleEnterprises.value.length, currentPage.value * PAGE_SIZE)
)

function goToPage(page) {
  currentPage.value = Math.min(Math.max(1, page), totalPages.value)
}

const availableAdmins = computed(() => {
  const assignedAdminIds = new Set(
    enterprises.value
      .filter((e) => Number(e.id) !== Number(enterpriseModal.editingId || 0))
      .map((e) => Number(e.user_id))
  )

  return allUsers.value.filter(
    (u) => u.role === 'admin' && !assignedAdminIds.has(Number(u.id))
  )
})

const selectedAdmin = computed(() =>
  availableAdmins.value.find((a) => Number(a.id) === Number(enterpriseForm.user_id)) || null
)

const selectedAdminLabel = computed(() => {
  if (availableAdmins.value.length === 0) {
    return 'Sem administradores disponíveis'
  }
  if (!selectedAdmin.value) {
    return 'Selecione um administrador'
  }
  return `${selectedAdmin.value.name} (${selectedAdmin.value.email})`
})

function toggleAdminDropdown() {
  if (availableAdmins.value.length === 0) return
  adminDropdownOpen.value = !adminDropdownOpen.value
}

function selectAdmin(adminId) {
  enterpriseForm.user_id = Number(adminId)
  adminDropdownOpen.value = false
}

function handleOutsideAdminDropdownClick(event) {
  if (!adminDropdownOpen.value) return
  const target = event?.target
  if (adminDropdownRef.value && target && !adminDropdownRef.value.contains(target)) {
    adminDropdownOpen.value = false
  }
}

function handleKeyDown(event) {
  if (event.key === 'Escape' && adminDropdownOpen.value) {
    adminDropdownOpen.value = false
  }
}

function canEditEnterprise(enterprise) {
  if (!isAdmin.value || !enterprise) return false

  const userId = Number(currentSessionUser.value?.id)
  if (userId && Number(enterprise.user_id) === userId) {
    return true
  }

  return (
    currentEnterprise.value?.id != null &&
    Number(enterprise.id) === Number(currentEnterprise.value.id)
  )
}

async function loadData({ silent = false } = {}) {
  const requestId = ++latestLoadId
  if (!silent || enterprises.value.length === 0) {
    loading.value = true
  }
  feedbackError.value = ''

  try {
    const [enterpriseList, userList] = await Promise.all([
      getEnterprises({ currentUser: currentSessionUser.value }),
      isSuperAdmin.value ? getUsers() : Promise.resolve([]),
    ])
    if (requestId !== latestLoadId) return

    enterprises.value = enterpriseList
    allUsers.value = userList

    if (currentPage.value > totalPages.value) {
      currentPage.value = totalPages.value
    }
  } catch (err) {
    if (requestId !== latestLoadId) return
    feedbackError.value = err?.message || 'Não foi possível carregar as empresas.'
  } finally {
    if (requestId === latestLoadId) {
      loading.value = false
    }
  }
}

function openEnterpriseModal(enterprise = null) {
  if (enterprise && !isAdmin.value) return
  feedbackError.value = ''
  feedbackSuccess.value = ''
  adminDropdownOpen.value = false
  enterpriseModal.error = ''
  enterpriseModal.editingId = enterprise ? enterprise.id : null
  enterpriseForm.name = enterprise ? enterprise.name : ''
  enterpriseForm.code = enterprise ? enterprise.code : ''
  enterpriseForm.description = enterprise?.description || ''
  enterpriseForm.user_id = enterprise
    ? Number(enterprise.user_id)
    : availableAdmins.value[0]?.id || ''
  enterpriseModal.open = true
}

function closeEnterpriseModal() {
  adminDropdownOpen.value = false
  enterpriseModal.open = false
  enterpriseModal.editingId = null
  enterpriseModal.error = ''
}

async function saveEnterpriseModal() {
  enterpriseModal.error = ''

  if (!isAdmin.value && !enterpriseForm.user_id) {
    enterpriseModal.error = 'Selecione um administrador responsável.'
    return
  }

  enterpriseModal.saving = true

  try {
    if (enterpriseModal.editingId) {
      const updated = await updateEnterprise(enterpriseModal.editingId, { ...enterpriseForm })
      enterprises.value = enterprises.value.map((e) =>
        Number(e.id) === Number(enterpriseModal.editingId) ? { ...e, ...updated } : e
      )
      feedbackSuccess.value = `Empresa "${enterpriseForm.name}" atualizada.`
    } else {
      const created = await createEnterprise({ ...enterpriseForm })
      enterprises.value = [...enterprises.value, created]
      if (!isSuperAdmin.value) {
        setEnterprise?.(created.id)
      }
      feedbackSuccess.value = `Empresa "${enterpriseForm.name}" criada.`
    }
    closeEnterpriseModal()
    await Promise.all([loadData({ silent: true }), refreshSummary()])
  } catch (err) {
    enterpriseModal.error = err?.message || 'Erro ao guardar empresa.'
  } finally {
    enterpriseModal.saving = false
  }
}

async function handleDeleteEnterprise(enterprise) {
  if (!isSuperAdmin.value) return
  feedbackError.value = ''
  feedbackSuccess.value = ''
  if (!window.confirm(`Remover a empresa "${enterprise.name}"?`)) return

  const key = `enterprise-${enterprise.id}`
  deletingKey.value = key
  try {
    await deleteEnterprise(enterprise.id)
    enterprises.value = enterprises.value.filter(
      (e) => Number(e.id) !== Number(enterprise.id)
    )
    feedbackSuccess.value = `Empresa "${enterprise.name}" removida.`
    await Promise.all([loadData({ silent: true }), refreshSummary()])
  } catch (err) {
    feedbackError.value = err?.message || 'Não foi possível remover a empresa.'
  } finally {
    deletingKey.value = null
  }
}

watch(
  [selectedEnterpriseId, () => currentEnterprise.value?.id],
  () => {
    currentPage.value = 1
    feedbackSuccess.value = ''
    loadData({ silent: true })
  }
)

onMounted(() => {
  document.addEventListener('click', handleOutsideAdminDropdownClick)
  document.addEventListener('keydown', handleKeyDown)
  loadData()
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleOutsideAdminDropdownClick)
  document.removeEventListener('keydown', handleKeyDown)
})
</script>
