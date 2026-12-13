<template>
  <section class="flex w-full flex-col gap-6">
    <header class="flex flex-wrap items-start justify-between gap-4">
      <div class="flex flex-wrap items-center gap-7">
        <div class="shrink-0">
          <span class="mb-1 block text-[11px] font-bold tracking-[0.08em] text-[#1d4ed8] uppercase">
            {{ headerEyebrow }}
          </span>
          <h1 class="m-0 text-[28px] font-bold tracking-[-0.02em] text-[#0f172a]">
            Drones
          </h1>
          <p class="mt-1 mb-0 text-[13.5px] text-[#475569]">
            {{ headerSubtitle }}
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <div class="relative inline-flex items-center">
            <Search :size="15" class="pointer-events-none absolute left-3 text-[#64748b]" />
            <input
              v-model="searchQuery"
              type="search"
              placeholder="Pesquisar drone ou série..."
              class="h-10 w-full min-w-0 rounded-[12px] border border-[#cbd5e1] bg-white pr-[14px] pl-9 text-[13px] text-[#0f172a] shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-[border-color,box-shadow] duration-150 placeholder:text-[#64748b] focus:border-[#1d4ed8] focus:shadow-[0_0_0_3px_rgba(29,78,216,0.12)] focus:outline-none sm:w-auto sm:min-w-[260px]"
            />
          </div>

          <button
            v-if="canManageDrones"
            type="button"
            class="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[12px] border border-[#cbd5e1] bg-white pr-[14px] pl-2 text-[12.5px] font-bold text-[#0f172a] shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-[background,border-color] duration-150 hover:border-[#94a3b8] hover:bg-[#f8fafc]"
            @click="openCreateModal"
          >
            <span class="inline-flex h-[26px] w-[26px] items-center justify-center rounded-full bg-[#dbeafe] text-[#1d4ed8]">
              <Plus :size="14" />
            </span>
            <span>Novo drone</span>
          </button>
        </div>
      </div>

      <button
        type="button"
        class="relative inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-[12px] border border-[#cbd5e1] bg-white text-[#1e293b] shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition hover:border-[#94a3b8] hover:bg-[#f8fafc]"
        title="Notificações"
        @click="openAlerts"
      >
        <Bell :size="18" />
        <span
          v-if="summaryStats.openAnomalies > 0"
          class="absolute top-[9px] right-[10px] h-[7px] w-[7px] rounded-full border-[1.5px] border-white bg-[#dc2626]"
        ></span>
      </button>
    </header>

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

    <div
      v-if="loading"
      class="rounded-[16px] border border-[#cbd5e1] bg-white px-5 py-7 text-center text-[13px] font-medium text-[#475569] shadow-[0_1px_3px_rgba(15,23,42,0.04)]"
    >
      A carregar drones...
    </div>

    <div
      v-else-if="drones.length === 0"
      class="rounded-[16px] border border-[#cbd5e1] bg-white px-5 py-7 text-center text-[13px] font-medium text-[#475569] shadow-[0_1px_3px_rgba(15,23,42,0.04)]"
    >
      Não existem drones para o filtro atual.
    </div>

    <div v-else class="grid grid-cols-1 gap-5 xl:grid-cols-2">
      <article
        v-for="drone in drones"
        :key="drone.id"
        class="relative flex flex-col gap-5 rounded-[18px] border border-[#cbd5e1] bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.05)]"
      >
        <div
          v-if="canManageDrones"
          class="absolute top-4 right-5 flex items-center gap-1.5"
        >
          <button
            type="button"
            title="Editar drone"
            :disabled="deletingId === drone.id"
            class="inline-flex h-[30px] cursor-pointer items-center gap-[5px] rounded-[8px] border border-[#cbd5e1] bg-white px-[10px] text-[12px] font-semibold text-[#1e293b] transition-[background,border-color] duration-150 hover:border-[#94a3b8] hover:bg-[#f8fafc] disabled:cursor-not-allowed disabled:opacity-50"
            @click="openEditModal(drone)"
          >
            <Pencil :size="13" />
            Editar
          </button>
          <button
            type="button"
            title="Remover drone"
            :disabled="deletingId === drone.id"
            class="inline-flex h-[30px] cursor-pointer items-center gap-[5px] rounded-[8px] border border-[#fca5a5] bg-white px-[10px] text-[12px] font-semibold text-[#dc2626] transition-[background,border-color] duration-150 hover:bg-[#fef2f2] disabled:cursor-not-allowed disabled:opacity-50"
            @click="handleDelete(drone)"
          >
            <Trash2 :size="13" />
            Remover
          </button>
        </div>

        <div class="flex items-center gap-5">
          <div class="inline-flex h-[100px] w-[100px] shrink-0 items-center justify-center rounded-[16px] bg-[#dbeafe] text-[#1d4ed8]">
            <Drone :size="50" :stroke-width="2.1" />
          </div>

          <div class="flex min-w-0 flex-col items-start gap-1.5">
            <span
              class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
              :class="
                drone.is_active
                  ? 'bg-[#dcfce7] text-[#15803d]'
                  : 'bg-[#fee2e2] text-[#b91c1c]'
              "
            >
              <span
                class="inline-block h-1.5 w-1.5 rounded-full"
                :class="drone.is_active ? 'bg-[#16a34a]' : 'bg-[#dc2626]'"
              ></span>
              {{ drone.is_active ? 'Ativo' : 'Inativo' }}
            </span>

            <h2 class="m-0 text-[20px] font-bold tracking-[-0.015em] text-[#0f172a]">
              {{ drone.name }}
            </h2>

            <span class="text-[12.5px] font-medium text-[#475569]">
              {{ drone.serial_number }} · {{ drone.factory_name }}
            </span>
          </div>
        </div>

        <div class="h-px bg-[#cbd5e1]"></div>

        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div class="flex flex-col justify-between gap-2 rounded-[12px] border border-[#cbd5e1] bg-[#f8fafc] px-3.5 py-3">
            <div class="flex items-center gap-2 text-[11.5px] font-semibold text-[#475569]">
              <BatteryMedium :size="15" class="text-[#1d4ed8]" />
              <span>Nível de bateria</span>
            </div>
            <strong
              class="text-[15px] font-bold"
              :class="drone.battery_level <= 20 ? 'text-[#dc2626]' : 'text-[#0f172a]'"
            >
              {{ drone.battery_level }}%
            </strong>
          </div>

          <div class="flex flex-col justify-between gap-2 rounded-[12px] border border-[#cbd5e1] bg-[#f8fafc] px-3.5 py-3">
            <div class="flex items-center gap-2 text-[11.5px] font-semibold text-[#475569]">
              <AlertTriangle :size="15" class="text-[#1d4ed8]" />
              <span>Anomalias detetadas</span>
            </div>
            <strong class="text-[15px] font-bold text-[#0f172a]">
              {{ drone.anomalies_count }}
            </strong>
          </div>

          <div class="flex flex-col justify-between gap-1.5 rounded-[12px] border border-[#cbd5e1] bg-[#f8fafc] px-3.5 py-3">
            <div class="flex items-center gap-2 text-[11.5px] font-semibold text-[#475569]">
              <Clock :size="15" class="text-[#1d4ed8]" />
              <span>Ativo desde</span>
            </div>
            <span class="text-[12.5px] font-bold text-[#0f172a]">
              {{ drone.active_since || '—' }}
            </span>
          </div>

          <div class="flex flex-col justify-between gap-1.5 rounded-[12px] border border-[#cbd5e1] bg-[#f8fafc] px-3.5 py-3">
            <div class="flex items-center gap-2 text-[11.5px] font-semibold text-[#475569]">
              <Radio :size="15" class="text-[#1d4ed8]" />
              <span>Último ping</span>
            </div>
            <span class="text-[12.5px] font-bold text-[#0f172a]">
              {{ drone.last_ping || '—' }}
            </span>
          </div>
        </div>
      </article>
    </div>

    <div
      v-if="isModalOpen"
      class="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(15,23,42,0.48)] p-4"
      @click.self="closeModal"
    >
      <div class="w-full max-w-[440px] rounded-[16px] border border-[#cbd5e1] bg-white px-[22px] py-5 shadow-[0_18px_36px_rgba(15,23,42,0.18)]">
        <div class="mb-4 flex items-start justify-between gap-3">
          <div>
            <span class="mb-1 block text-[11px] font-bold tracking-[0.08em] text-[#1d4ed8] uppercase">
              GESTÃO DE EQUIPAMENTOS
            </span>
            <h2 class="m-0 text-[17px] font-bold text-[#0f172a]">
              {{ editingDroneId ? 'Editar drone' : 'Novo drone' }}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Fechar"
            class="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] border border-[#cbd5e1] bg-white text-[#475569] hover:bg-[#f8fafc] hover:text-[#0f172a]"
            @click="closeModal"
          >
            <X :size="16" />
          </button>
        </div>

        <form class="flex flex-col gap-3" @submit.prevent="handleSaveDrone">
          <div class="flex flex-col gap-[5px]">
            <label for="drone-name" class="text-[12px] font-semibold text-[#1e293b]">
              Nome
            </label>
            <input
              id="drone-name"
              v-model="form.name"
              type="text"
              required
              placeholder="Ex.: AeroEye AE-04"
              class="h-9 rounded-[10px] border border-[#cbd5e1] bg-white px-[10px] text-[12.5px] text-[#0f172a] placeholder:text-[#64748b] focus:border-[#1d4ed8] focus:outline-none"
            />
          </div>

          <div class="flex flex-col gap-[5px]">
            <label for="drone-serial" class="text-[12px] font-semibold text-[#1e293b]">
              Número de série
            </label>
            <input
              id="drone-serial"
              v-model="form.serial_number"
              type="text"
              required
              placeholder="Ex.: AE-LEI-004"
              class="h-9 rounded-[10px] border border-[#cbd5e1] bg-white px-[10px] text-[12.5px] text-[#0f172a] placeholder:text-[#64748b] focus:border-[#1d4ed8] focus:outline-none"
            />
          </div>

          <div class="flex flex-col gap-[5px]">
            <label for="drone-factory" class="text-[12px] font-semibold text-[#1e293b]">
              Fábrica
            </label>
            <select
              id="drone-factory"
              v-model.number="form.factory_id"
              required
              class="h-9 rounded-[10px] border border-[#cbd5e1] bg-white px-[10px] text-[12.5px] text-[#0f172a] focus:border-[#1d4ed8] focus:outline-none"
            >
              <option value="" disabled>Selecione uma fábrica</option>
              <option
                v-for="factory in enterpriseFactories"
                :key="factory.id"
                :value="factory.id"
              >
                {{ factory.name }}
              </option>
            </select>
          </div>

          <p
            v-if="modalError"
            class="m-0 rounded-[12px] border border-[#fca5a5] bg-[#fef2f2] px-[14px] py-[10px] text-[12.5px] font-medium text-[#b91c1c]"
          >
            {{ modalError }}
          </p>

          <div class="mt-1.5 flex justify-end gap-2">
            <button
              type="button"
              class="h-9 cursor-pointer rounded-[10px] border border-[#cbd5e1] bg-white px-[13px] text-[12.5px] font-semibold text-[#334155] transition-[background,border-color] duration-150 hover:border-[#94a3b8] hover:bg-[#f8fafc]"
              @click="closeModal"
            >
              Cancelar
            </button>
            <button
              type="submit"
              :disabled="saving"
              class="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[10px] border-0 bg-[#1d4ed8] px-[14px] text-[12.5px] font-semibold text-white transition-[background] duration-150 hover:bg-[#1e40af] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {{ saving ? 'A guardar...' : 'Guardar' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import {
  AlertTriangle,
  BatteryMedium,
  Bell,
  Clock,
  Drone,
  Pencil,
  Plus,
  Radio,
  Search,
  Trash2,
  X,
} from '@lucide/vue'
import { getSession } from '../data/mockAuth'
import { useOperationsContext } from '../composables/useOperationsContext'
import {
  createDrone,
  deleteDrone,
  getDrones,
  updateDrone,
} from '../data/mockDrones'

const router = useRouter()

const {
  selectedFactoryId,
  currentEnterprise,
  currentFactory,
  enterpriseFactories,
  summaryStats,
} = useOperationsContext()

const canManageDrones = computed(() =>
  ['admin', 'manager'].includes(getSession()?.user?.role)
)

const drones = ref([])
const searchQuery = ref('')
const loading = ref(false)
const deletingId = ref(null)
const feedbackError = ref('')
const feedbackSuccess = ref('')

const isModalOpen = ref(false)
const editingDroneId = ref(null)
const saving = ref(false)
const modalError = ref('')

let latestLoadId = 0

const form = reactive({
  name: '',
  serial_number: '',
  factory_id: '',
})

const headerEyebrow = computed(() => {
  if (currentFactory.value) return currentFactory.value.name.toUpperCase()
  return 'TODAS AS FÁBRICAS'
})

const headerSubtitle = computed(() => {
  const enterpriseName = currentEnterprise.value?.name || 'empresa ativa'

  if (currentFactory.value) {
    return `Visão de ${currentFactory.value.name} em ${enterpriseName}.`
  }

  const count = enterpriseFactories.value?.length || 0
  return `Visão de ${count} ${count === 1 ? 'fábrica' : 'fábricas'} em ${enterpriseName}.`
})

async function loadDrones() {
  const requestId = ++latestLoadId
  loading.value = true
  feedbackError.value = ''

  try {
    const result = await getDrones({
      factoryId: selectedFactoryId.value,
      enterpriseId: currentEnterprise.value?.id ?? null,
      search: searchQuery.value,
    })
    if (requestId !== latestLoadId) return
    drones.value = result
  } catch (err) {
    if (requestId !== latestLoadId) return
    feedbackError.value = err?.message || 'Não foi possível carregar os drones.'
  } finally {
    if (requestId === latestLoadId) {
      loading.value = false
    }
  }
}

function getDefaultFactoryId() {
  if (selectedFactoryId.value !== 'all' && selectedFactoryId.value != null) {
    return Number(selectedFactoryId.value)
  }
  return enterpriseFactories.value?.[0]?.id ?? ''
}

function openCreateModal() {
  if (!canManageDrones.value) return
  feedbackError.value = ''
  feedbackSuccess.value = ''
  modalError.value = ''
  editingDroneId.value = null
  form.name = ''
  form.serial_number = ''
  form.factory_id = getDefaultFactoryId()
  isModalOpen.value = true
}

function openEditModal(drone) {
  if (!canManageDrones.value) return
  feedbackError.value = ''
  feedbackSuccess.value = ''
  modalError.value = ''
  editingDroneId.value = drone.id
  form.name = drone.name
  form.serial_number = drone.serial_number
  form.factory_id = drone.factory_id
  isModalOpen.value = true
}

function closeModal() {
  isModalOpen.value = false
  modalError.value = ''
  editingDroneId.value = null
}

async function handleSaveDrone() {
  modalError.value = ''
  saving.value = true

  const payload = {
    name: form.name,
    serial_number: form.serial_number,
    factory_id: form.factory_id,
  }

  try {
    if (editingDroneId.value) {
      await updateDrone(editingDroneId.value, payload)
      feedbackSuccess.value = `Drone "${form.name}" atualizado.`
    } else {
      await createDrone(payload)
      feedbackSuccess.value = `Drone "${form.name}" criado.`
    }
    closeModal()
    await loadDrones()
  } catch (err) {
    modalError.value = err?.message || 'Não foi possível guardar o drone.'
  } finally {
    saving.value = false
  }
}

async function handleDelete(drone) {
  if (!canManageDrones.value) return
  feedbackError.value = ''
  feedbackSuccess.value = ''

  const confirmed = window.confirm(
    `Tem a certeza de que pretende remover o drone "${drone.name}" (${drone.serial_number})?`
  )
  if (!confirmed) return

  deletingId.value = drone.id
  try {
    await deleteDrone(drone.id)
    feedbackSuccess.value = `Drone "${drone.name}" removido.`
    await loadDrones()
  } catch (err) {
    feedbackError.value = err?.message || 'Não foi possível remover o drone.'
  } finally {
    deletingId.value = null
  }
}

function openAlerts() {
  router.push({ name: 'anomalies' })
}

watch(
  [selectedFactoryId, () => currentEnterprise.value?.id, searchQuery],
  () => {
    feedbackSuccess.value = ''
    loadDrones()
  }
)

onMounted(() => {
  loadDrones()
})
</script>