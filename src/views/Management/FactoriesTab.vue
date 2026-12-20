<template>
  <div class="flex w-full max-w-[1060px] flex-col gap-3">
    <p v-if="feedbackError"
      class="m-0 rounded-[12px] border border-[#fca5a5] bg-[#fef2f2] px-[14px] py-[10px] text-[12.5px] font-medium text-[#b91c1c] dark:border-red-800/70 dark:bg-red-950/50 dark:text-red-300">
      {{ feedbackError }}
    </p>

    <p v-if="feedbackSuccess"
      class="m-0 rounded-[12px] border border-[#86efac] bg-[#f0fdf4] px-[14px] py-[10px] text-[12.5px] font-medium text-[#166534] dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:text-emerald-300">
      {{ feedbackSuccess }}
    </p>

    <div v-if="canManageFactories || showSearch" class="flex flex-wrap items-center gap-2.5">
      <div v-if="showSearch" class="relative inline-flex items-center">
        <Search :size="15" class="pointer-events-none absolute left-3 text-[#64748b] dark:text-slate-400" />
        <input v-model="searchQuery" type="search" placeholder="Pesquisar nome, código ou localização..."
          class="h-9 w-full min-w-0 rounded-[10px] border border-[#cbd5e1] bg-white pr-3 pl-9 text-[12.5px] text-[#0f172a] placeholder:text-[#64748b] focus:border-[#1d4ed8] focus:outline-none sm:w-[250px] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500" />
      </div>
      <button v-if="canManageFactories" type="button"
        class="inline-flex h-9 cursor-pointer items-center gap-2 rounded-[11px] border border-[#cbd5e1] bg-white pr-3 pl-1.5 text-[12px] font-bold text-[#0f172a] shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition hover:border-[#94a3b8] hover:bg-[#f8fafc] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-slate-600 dark:hover:bg-slate-800"
        @click="openFactoryModal()">
        <span
          class="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#dbeafe] text-[#1d4ed8] dark:bg-blue-500/20 dark:text-blue-400">
          <Plus :size="13" />
        </span>
        <span>Nova Fábrica</span>
      </button>
    </div>

    <div v-if="loading"
      class="rounded-[14px] border border-[#cbd5e1] bg-white px-4 py-5 text-center text-[12.5px] font-medium text-[#475569] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
      A carregar fábricas...
    </div>

    <div v-else-if="visibleFactories.length === 0"
      class="rounded-[14px] border border-[#cbd5e1] bg-white px-4 py-5 text-center text-[12.5px] font-medium text-[#475569] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
      {{ appliedSearch ? 'Sem fábricas para a pesquisa indicada.' : 'Não existem fábricas registadas.' }}
    </div>

    <template v-else>
      <div
        class="overflow-x-auto rounded-[14px] border border-[#cbd5e1] bg-white shadow-[0_1px_3px_rgba(15,23,42,0.05)] dark:border-slate-800 dark:bg-slate-900">
        <table class="w-full border-collapse">
          <thead>
            <tr>
              <th
                class="border-b border-[#cbd5e1] bg-[#f8fafc] px-3.5 py-2.5 text-left text-[10.5px] font-bold tracking-[0.06em] text-[#475569] uppercase dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-400">
                Fábrica
              </th>
              <th
                class="border-b border-[#cbd5e1] bg-[#f8fafc] px-3.5 py-2.5 text-left text-[10.5px] font-bold tracking-[0.06em] text-[#475569] uppercase dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-400">
                Empresa
              </th>
              <th
                class="border-b border-[#cbd5e1] bg-[#f8fafc] px-3.5 py-2.5 text-left text-[10.5px] font-bold tracking-[0.06em] text-[#475569] uppercase dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-400">
                Código
              </th>
              <th
                class="border-b border-[#cbd5e1] bg-[#f8fafc] px-3.5 py-2.5 text-left text-[10.5px] font-bold tracking-[0.06em] text-[#475569] uppercase dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-400">
                Localização
              </th>
              <th v-if="canManageFactories"
                class="w-[210px] border-b border-[#cbd5e1] bg-[#f8fafc] px-3 py-2.5 text-center text-[10.5px] font-bold tracking-[0.06em] text-[#475569] uppercase dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-400">
                Ação
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="factory in paginatedFactories" :key="factory.id"
              class="transition hover:bg-[#f8fafc] [&:last-child>td]:border-b-0 dark:hover:bg-slate-800/70">
              <td class="border-b border-[#cbd5e1] px-3.5 py-2.5 align-middle dark:border-slate-800">
                <div class="flex items-center gap-2.5">
                  <div
                    class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-[#dbeafe] text-[#1d4ed8] dark:bg-blue-500/20 dark:text-blue-400">
                    <Factory :size="15" />
                  </div>
                  <strong class="truncate text-[13px] font-bold text-[#0f172a] dark:text-slate-100">
                    {{ factory.name }}
                  </strong>
                </div>
              </td>

              <td
                class="border-b border-[#cbd5e1] px-3.5 py-2.5 align-middle text-[12px] font-semibold text-[#0f172a] dark:border-slate-800 dark:text-slate-200">
                {{ getFactoryEnterpriseName(factory) }}
              </td>

              <td
                class="border-b border-[#cbd5e1] px-3.5 py-2.5 align-middle text-[12px] font-medium text-[#475569] dark:border-slate-800 dark:text-slate-400">
                {{ factory.code }}
              </td>

              <td
                class="border-b border-[#cbd5e1] px-3.5 py-2.5 align-middle text-[12px] font-medium text-[#475569] dark:border-slate-800 dark:text-slate-400">
                {{ factory.location }}
              </td>

              <td v-if="canManageFactories"
                class="w-[210px] border-b border-[#cbd5e1] px-3.5 py-2.5 align-middle whitespace-nowrap dark:border-slate-800">
                <div class="flex w-full items-center justify-center gap-1.5">
                  <button type="button" title="Editar fábrica" :disabled="deletingKey === `factory-${factory.id}`"
                    class="inline-flex h-[30px] cursor-pointer items-center gap-[5px] rounded-[8px] border border-[#cbd5e1] bg-white px-[10px] text-[12px] font-semibold text-[#1e293b] transition-[background,border-color] duration-150 hover:border-[#94a3b8] hover:bg-[#f8fafc] disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-700"
                    @click="openFactoryModal(factory)">
                    <Pencil :size="13" />
                    Editar
                  </button>
                  <button type="button" title="Remover fábrica" :disabled="deletingKey === `factory-${factory.id}`"
                    class="inline-flex h-[30px] cursor-pointer items-center gap-[5px] rounded-[8px] border border-[#fca5a5] bg-white px-[10px] text-[12px] font-semibold text-[#dc2626] transition-[background,border-color] duration-150 hover:bg-[#fef2f2] disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-800/70 dark:bg-slate-800 dark:text-red-400 dark:hover:bg-red-950/50"
                    @click="handleDeleteFactory(factory)">
                    <Trash2 :size="13" />
                    Remover
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <nav
        v-if="totalPages > 1"
        aria-label="Paginação de fábricas"
        class="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-[#cbd5e1] bg-white px-4 py-3 text-[12px] text-[#475569] shadow-[0_1px_3px_rgba(15,23,42,0.05)] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400"
      >
        <span>
          A mostrar
          <strong class="text-[#0f172a] dark:text-slate-100">{{ paginationStart }}–{{ paginationEnd }}</strong>
          de
          <strong class="text-[#0f172a] dark:text-slate-100">{{ totalCount }}</strong>
          fábricas
        </span>

        <div class="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            :disabled="currentPage <= 1 || loading"
            class="h-8 cursor-pointer rounded-[8px] border border-[#cbd5e1] bg-white px-3 text-[12px] font-semibold text-[#0f172a] transition hover:bg-[#f8fafc] disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            @click="goToPage(currentPage - 1)"
          >
            Anterior
          </button>

          <template v-for="(item, idx) in paginationItems" :key="`${item}-${idx}`">
            <span v-if="item === '...'" class="px-1.5 font-semibold text-[#64748b] dark:text-slate-500">
              …
            </span>
            <button
              v-else
              type="button"
              :disabled="loading"
              :aria-current="currentPage === item ? 'page' : undefined"
              class="h-8 min-w-[32px] cursor-pointer rounded-[8px] border px-2.5 text-[12px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-50"
              :class="
                currentPage === item
                  ? 'border-[#1d4ed8] bg-[#1d4ed8] text-white dark:border-blue-600 dark:bg-blue-600'
                  : 'border-[#cbd5e1] bg-white text-[#0f172a] hover:bg-[#f8fafc] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
              "
              @click="goToPage(item)"
            >
              {{ item }}
            </button>
          </template>

          <button
            type="button"
            :disabled="currentPage >= totalPages || loading"
            class="h-8 cursor-pointer rounded-[8px] border border-[#cbd5e1] bg-white px-3 text-[12px] font-semibold text-[#0f172a] transition hover:bg-[#f8fafc] disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            @click="goToPage(currentPage + 1)"
          >
            Seguinte
          </button>
        </div>
      </nav>
    </template>

    <div v-if="factoryModal.open"
      class="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(15,23,42,0.48)] p-4 dark:bg-slate-950/75"
      @click.self="closeFactoryModal">
      <div
        class="w-full max-w-[430px] rounded-[16px] border border-[#cbd5e1] bg-white px-[22px] py-5 shadow-[0_18px_36px_rgba(15,23,42,0.18)] dark:border-slate-800 dark:bg-slate-900">
        <div class="mb-4 flex items-start justify-between gap-3">
          <div>
            <span
              class="mb-1 block text-[11px] font-bold tracking-[0.08em] text-[#1d4ed8] uppercase dark:text-blue-400">
              GESTÃO DE FÁBRICAS
            </span>
            <h2 class="m-0 text-[17px] font-bold text-[#0f172a] dark:text-slate-100">
              {{ factoryModal.editingId ? 'Editar fábrica' : 'Nova fábrica' }}
            </h2>
          </div>
          <button type="button"
            class="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] border border-[#cbd5e1] bg-white text-[#475569] hover:bg-[#f8fafc] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white"
            @click="closeFactoryModal">
            <X :size="16" />
          </button>
        </div>

        <form class="flex flex-col gap-3" @submit.prevent="saveFactoryModal">
          <div class="flex flex-col gap-1">
            <label for="factory-name" class="text-[12px] font-semibold text-[#1e293b] dark:text-slate-300">
              Nome
            </label>
            <input id="factory-name" v-model="factoryForm.name" type="text" required placeholder="Ex.: Fábrica Leiria"
              class="h-9 rounded-[10px] border border-[#cbd5e1] bg-white px-3 text-[12.5px] text-[#0f172a] placeholder:text-[#64748b] focus:border-[#1d4ed8] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500"
              @input="factoryModal.info = ''" />
          </div>

          <div class="flex flex-col gap-1">
            <label for="factory-code" class="text-[12px] font-semibold text-[#1e293b] dark:text-slate-300">
              Código
            </label>
            <input id="factory-code" v-model="factoryForm.code" type="text" required placeholder="Ex.: LEI-01"
              class="h-9 rounded-[10px] border border-[#cbd5e1] bg-white px-3 text-[12.5px] text-[#0f172a] placeholder:text-[#64748b] focus:border-[#1d4ed8] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500"
              @input="factoryModal.info = ''" />
          </div>

          <div class="flex flex-col gap-1">
            <label for="factory-location" class="text-[12px] font-semibold text-[#1e293b] dark:text-slate-300">
              Localização
            </label>
            <input id="factory-location" v-model="factoryForm.location" type="text" required
              placeholder="Ex.: Leiria · Instalação principal"
              class="h-9 rounded-[10px] border border-[#cbd5e1] bg-white px-3 text-[12.5px] text-[#0f172a] placeholder:text-[#64748b] focus:border-[#1d4ed8] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500"
              @input="factoryModal.info = ''" />
          </div>

          <p v-if="factoryModal.info"
            class="m-0 rounded-[10px] border border-[#93c5fd] bg-[#eff6ff] px-3 py-2 text-[12px] font-semibold text-[#1e40af] dark:border-blue-800/70 dark:bg-blue-950/50 dark:text-blue-300"
            role="status">
            {{ factoryModal.info }}
          </p>

          <p v-if="factoryModal.error"
            class="m-0 rounded-[10px] border border-[#fca5a5] bg-[#fef2f2] px-3 py-2 text-[12px] font-medium text-[#b91c1c] dark:border-red-800/70 dark:bg-red-950/50 dark:text-red-300">
            {{ factoryModal.error }}
          </p>

          <div class="mt-1 flex justify-end gap-2">
            <button type="button"
              class="h-9 cursor-pointer rounded-[10px] border border-[#cbd5e1] bg-white px-3.5 text-[12.5px] font-semibold text-[#334155] hover:bg-[#f8fafc] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              @click="closeFactoryModal">
              Cancelar
            </button>
            <button type="submit" :disabled="factoryModal.saving"
              class="h-9 cursor-pointer rounded-[10px] border-0 bg-[#1d4ed8] px-4 text-[12.5px] font-semibold text-white hover:bg-[#1e40af] disabled:opacity-60 dark:bg-blue-600 dark:hover:bg-blue-500">
              {{ factoryModal.saving ? 'A guardar...' : 'Guardar' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <ConfirmActionModal v-model:open="actionConfirm.open"
      :eyebrow="actionConfirm.mode === 'delete' ? 'AÇÃO IRREVERSÍVEL' : 'CONFIRMAR ALTERAÇÕES'"
      :title="actionConfirm.mode === 'delete' ? 'Remover fábrica' : 'Guardar alterações da fábrica'"
      :message="actionConfirm.mode === 'delete'
        ? `Tem a certeza de que pretende remover a fábrica &quot;${actionConfirm.factory?.name || ''}&quot;? Esta ação pode afetar máquinas, drones e dados associados.`
        : `Tem a certeza de que pretende guardar as alterações efetuadas na fábrica &quot;${factoryModal.initialSnapshot?.name || factoryForm.name}&quot;?`"
      :confirm-text="actionConfirm.mode === 'delete' ? 'Sim, remover' : 'Sim, guardar'" cancel-text="Cancelar"
      :loading-text="actionConfirm.mode === 'delete' ? 'A remover...' : 'A guardar...'" :loading="actionConfirm.loading"
      :variant="actionConfirm.mode === 'delete' ? 'danger' : 'warning'" :irreversible="actionConfirm.mode === 'delete'"
      @confirm="executeConfirmedAction" />
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { Factory, Pencil, Plus, Search, Trash2, X } from '@lucide/vue'
import { getSession } from '../../services/auth'
import { useOperationsContext } from '../../composables/useOperationsContext'
import { getEnterprises } from '../../services/Management/enterprises'
import {
  createFactory,
  deleteFactory,
  getFactories,
  updateFactory,
} from '../../services/Management/factories'
import ConfirmActionModal from '../../components/ConfirmActionModal.vue'

const {
  selectedEnterpriseId,
  selectedFactoryId,
  currentEnterprise,
  refreshSummary,
} = useOperationsContext()

const currentSessionUser = computed(() => getSession()?.user || null)
const isAdmin = computed(() => currentSessionUser.value?.role === 'admin')
const canManageFactories = computed(() => isAdmin.value)

const enterprises = ref([])
const factories = ref([])
const currentPage = ref(1)
const serverLastPage = ref(1)
const serverTotal = ref(0)
const serverFrom = ref(null)
const serverTo = ref(null)

const searchQuery = ref('')
const appliedSearch = ref('')
let searchDebounceTimer = null

const showSearch = computed(() => Boolean(searchQuery.value.trim()) || Number(serverTotal.value) > 1)

const loading = ref(false)
const deletingKey = ref(null)
const feedbackError = ref('')
const feedbackSuccess = ref('')

let latestLoadId = 0

const factoryModal = reactive({
  open: false,
  editingId: null,
  initialSnapshot: null,
  saving: false,
  info: '',
  error: '',
})

const actionConfirm = reactive({
  open: false,
  mode: 'edit', // 'edit' | 'delete'
  loading: false,
  factory: null,
})

const factoryForm = reactive({
  name: '',
  code: '',
  location: '',
  enterprise_id: '',
})

const visibleFactories = computed(() => {
  const list = Array.isArray(factories.value) ? factories.value : []
  if (selectedFactoryId.value === 'all' || !selectedFactoryId.value) {
    return list
  }
  return list.filter(
    (f) => Number(f.id) === Number(selectedFactoryId.value)
  )
})

const totalPages = computed(() => Math.max(1, Number(serverLastPage.value) || 1))
const totalCount = computed(() => Number(serverTotal.value) || visibleFactories.value.length)
const paginatedFactories = computed(() => visibleFactories.value)

const paginationStart = computed(() => {
  if (visibleFactories.value.length === 0) return 0
  if (serverFrom.value != null) return Number(serverFrom.value)
  return 1
})

const paginationEnd = computed(() => {
  if (visibleFactories.value.length === 0) return 0
  if (serverTo.value != null) return Number(serverTo.value)
  return visibleFactories.value.length
})

const paginationItems = computed(() => {
  const total = totalPages.value
  const current = currentPage.value
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)

  const items = [1]
  const start = Math.max(2, current - 1)
  const end = Math.min(total - 1, current + 1)
  if (start > 2) items.push('...')
  for (let p = start; p <= end; p += 1) items.push(p)
  if (end < total - 1) items.push('...')
  items.push(total)
  return items
})

function getFactoryEnterpriseName(factory) {
  if (factory?.enterprise_name && factory.enterprise_name !== '—') return factory.enterprise_name
  if (factory?.enterprise?.name) return factory.enterprise.name
  const list = Array.isArray(enterprises.value) ? enterprises.value : []
  const matched = list.find(
    (e) => Number(e.id) === Number(factory?.enterprise_id)
  )
  return matched?.name || currentEnterprise.value?.name || '—'
}

async function goToPage(page) {
  const clamped = Math.min(Math.max(1, Number(page) || 1), totalPages.value)
  if (clamped === currentPage.value) return
  currentPage.value = clamped
  await loadData({ silent: true, page: clamped })
}

async function loadData({ silent = false, page = currentPage.value } = {}) {
  const requestId = ++latestLoadId
  if (!silent || factories.value.length === 0) {
    loading.value = true
  }
  feedbackError.value = ''

  try {
    const isAllEnterprises = selectedEnterpriseId?.value === 'all'
    const enterpriseId = isAllEnterprises ? null : (currentEnterprise.value?.id ?? null)

    const [enterpriseResult, factoryResult] = await Promise.all([
      getEnterprises({ currentUser: currentSessionUser.value, page: 1 }),
      getFactories({
        enterpriseId,
        factoryId: selectedFactoryId.value,
        search: appliedSearch.value,
        page,
        currentUser: currentSessionUser.value,
      }),
    ])
    if (requestId !== latestLoadId) return

    enterprises.value = Array.isArray(enterpriseResult)
      ? enterpriseResult
      : Array.isArray(enterpriseResult?.enterprises)
        ? enterpriseResult.enterprises
        : []

    factories.value = Array.isArray(factoryResult)
      ? factoryResult
      : Array.isArray(factoryResult?.factories)
        ? factoryResult.factories
        : []

    const meta = factoryResult?.meta || {}
    currentPage.value = Number(meta.current_page) || Number(page) || 1
    serverLastPage.value = Math.max(1, Number(meta.last_page) || 1)
    serverTotal.value = Number(meta.total ?? factories.value.length) || 0
    serverFrom.value = meta.from ?? (factories.value.length ? 1 : null)
    serverTo.value = meta.to ?? (factories.value.length ? factories.value.length : null)
  } catch (err) {
    if (requestId !== latestLoadId) return
    feedbackError.value = err?.message || 'Não foi possível carregar as fábricas.'
  } finally {
    if (requestId === latestLoadId) {
      loading.value = false
    }
  }
}

function openFactoryModal(factory = null) {
  if (!canManageFactories.value) return
  feedbackError.value = ''
  feedbackSuccess.value = ''
  factoryModal.info = ''
  factoryModal.error = ''
  factoryModal.editingId = factory ? factory.id : null
  factoryForm.name = factory ? factory.name : ''
  factoryForm.code = factory ? factory.code : ''
  factoryForm.location = factory ? factory.location : ''
  factoryForm.enterprise_id = factory
    ? factory.enterprise_id
    : currentSessionUser.value?.enterprise_id ||
      currentEnterprise.value?.id ||
      enterprises.value[0]?.id ||
      ''
  factoryModal.initialSnapshot = factory
    ? {
        name: String(factoryForm.name).trim(),
        code: String(factoryForm.code).trim(),
        location: String(factoryForm.location).trim(),
      }
    : null
  factoryModal.open = true
}

function closeFactoryModal() {
  factoryModal.open = false
  factoryModal.editingId = null
  factoryModal.initialSnapshot = null
  factoryModal.info = ''
  factoryModal.error = ''
}

async function saveFactoryModal() {
  factoryModal.info = ''
  factoryModal.error = ''

  if (factoryModal.editingId) {
    const snap = factoryModal.initialSnapshot
    const sameName = String(factoryForm.name ?? '').trim() === (snap?.name ?? '')
    const sameCode = String(factoryForm.code ?? '').trim() === (snap?.code ?? '')
    const sameLocation = String(factoryForm.location ?? '').trim() === (snap?.location ?? '')

    if (snap && sameName && sameCode && sameLocation) {
      factoryModal.info = 'Não foram detetadas alterações nos dados da fábrica.'
      return
    }

    actionConfirm.mode = 'edit'
    actionConfirm.factory = null
    actionConfirm.open = true
    return
  }

  factoryModal.saving = true

  try {
    await createFactory(
      { ...factoryForm },
      { currentUser: currentSessionUser.value }
    )
    feedbackSuccess.value = `Fábrica "${factoryForm.name}" criada.`
    closeFactoryModal()
    await Promise.all([loadData({ silent: true, page: currentPage.value }), refreshSummary()])
  } catch (err) {
    factoryModal.error = err?.message || 'Erro ao guardar fábrica.'
  } finally {
    factoryModal.saving = false
  }
}

function handleDeleteFactory(factory) {
  if (!canManageFactories.value) return
  feedbackError.value = ''
  feedbackSuccess.value = ''
  actionConfirm.mode = 'delete'
  actionConfirm.factory = factory
  actionConfirm.open = true
}

async function executeConfirmedAction() {
  actionConfirm.loading = true

  if (actionConfirm.mode === 'edit') {
    factoryModal.saving = true
    try {
      await updateFactory(
        factoryModal.editingId,
        { ...factoryForm },
        { currentUser: currentSessionUser.value }
      )
      feedbackSuccess.value = `Fábrica "${factoryForm.name}" atualizada.`
      actionConfirm.open = false
      closeFactoryModal()
      await Promise.all([loadData({ silent: true, page: currentPage.value }), refreshSummary()])
    } catch (err) {
      actionConfirm.open = false
      factoryModal.error = err?.message || 'Erro ao guardar fábrica.'
    } finally {
      factoryModal.saving = false
      actionConfirm.loading = false
    }
    return
  }

  const factory = actionConfirm.factory
  if (!canManageFactories.value || !factory) {
    actionConfirm.loading = false
    actionConfirm.open = false
    return
  }

  const key = `factory-${factory.id}`
  deletingKey.value = key
  try {
    await deleteFactory(factory.id, { currentUser: currentSessionUser.value })
    feedbackSuccess.value = `Fábrica "${factory.name}" removida.`
    actionConfirm.open = false
    actionConfirm.factory = null
    await Promise.all([loadData({ silent: true, page: currentPage.value }), refreshSummary()])
  } catch (err) {
    actionConfirm.open = false
    actionConfirm.factory = null
    feedbackError.value = err?.message || 'Não foi possível remover a fábrica.'
  } finally {
    actionConfirm.loading = false
    deletingKey.value = null
  }
}

watch(
  [selectedEnterpriseId, selectedFactoryId, () => currentEnterprise.value?.id, appliedSearch],
  () => {
    currentPage.value = 1
    feedbackSuccess.value = ''
    loadData({ silent: true, page: 1 })
  }
)

watch(searchQuery, (nextVal) => {
  if (searchDebounceTimer) clearTimeout(searchDebounceTimer)
  searchDebounceTimer = setTimeout(() => {
    appliedSearch.value = String(nextVal || '').trim()
  }, 300)
})

onMounted(() => {
  loadData({ page: 1 })
})

onBeforeUnmount(() => {
  if (searchDebounceTimer) clearTimeout(searchDebounceTimer)
})
</script>