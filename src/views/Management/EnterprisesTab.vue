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

    <div
      v-else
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
            v-for="enterprise in visibleEnterprises"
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

          <div v-if="!isAdmin" class="flex flex-col gap-1">
            <label for="enterprise-admin" class="text-[12px] font-semibold text-[#1e293b]">
              Administrador responsável
            </label>
            <select
              id="enterprise-admin"
              v-model.number="enterpriseForm.user_id"
              required
              class="h-9 rounded-[10px] border border-[#cbd5e1] bg-white px-3 text-[12.5px] text-[#0f172a] focus:border-[#1d4ed8] focus:outline-none"
            >
              <option value="" disabled>Selecione um administrador</option>
              <option
                v-for="admin in availableAdmins"
                :key="admin.id"
                :value="admin.id"
              >
                {{ admin.name }} ({{ admin.email }})
              </option>
            </select>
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
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { Briefcase, Plus, SquarePen, Trash2, X } from '@lucide/vue'
import { getSession } from '../../data/mockAuth'
import { useOperationsContext } from '../../composables/useOperationsContext'
import {
  createEnterprise,
  deleteEnterprise,
  getEnterprises,
  updateEnterprise,
} from '../../data/mockManagement/mockEnterprise'
import { getUsers } from '../../data/mockManagement/mockUsers'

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
const loading = ref(false)
const deletingKey = ref(null)
const feedbackError = ref('')
const feedbackSuccess = ref('')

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

async function loadData() {
  const requestId = ++latestLoadId
  loading.value = true
  feedbackError.value = ''

  try {
    const [enterpriseList, userList] = await Promise.all([
      getEnterprises({ currentUser: currentSessionUser.value }),
      isSuperAdmin.value ? getUsers() : Promise.resolve([]),
    ])
    if (requestId !== latestLoadId) return

    enterprises.value = enterpriseList
    allUsers.value = userList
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
  enterpriseModal.open = false
  enterpriseModal.editingId = null
  enterpriseModal.error = ''
}

async function saveEnterpriseModal() {
  enterpriseModal.error = ''
  enterpriseModal.saving = true

  try {
    if (enterpriseModal.editingId) {
      await updateEnterprise(enterpriseModal.editingId, { ...enterpriseForm })
      feedbackSuccess.value = `Empresa "${enterpriseForm.name}" atualizada.`
    } else {
      const created = await createEnterprise({ ...enterpriseForm })
      if (!isSuperAdmin.value) {
        setEnterprise?.(created.id)
      }
      feedbackSuccess.value = `Empresa "${enterpriseForm.name}" criada.`
    }
    closeEnterpriseModal()
    await Promise.all([loadData(), refreshSummary()])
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
    feedbackSuccess.value = `Empresa "${enterprise.name}" removida.`
    await Promise.all([loadData(), refreshSummary()])
  } catch (err) {
    feedbackError.value = err?.message || 'Não foi possível remover a empresa.'
  } finally {
    deletingKey.value = null
  }
}

watch(
  [selectedEnterpriseId, () => currentEnterprise.value?.id],
  () => {
    feedbackSuccess.value = ''
    loadData()
  }
)

onMounted(() => {
  loadData()
})
</script>