<template>
  <section class="flex w-full flex-col gap-5">
    <header class="flex flex-wrap items-center justify-start gap-7">
      <div class="shrink-0">
        <span class="mb-1 block text-[11px] font-bold tracking-[0.08em] text-[#2563eb] uppercase">
          {{ headerEyebrow }}
        </span>
        <h1 class="m-0 text-[28px] font-bold tracking-[-0.02em] text-[#0f172a]">
          Máquinas
        </h1>
        <p class="mt-1 mb-0 text-[13.5px] text-[#64748b]">
          {{ headerSubtitle }}
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <div class="relative inline-flex items-center">
          <Search :size="15" class="pointer-events-none absolute left-3 text-[#94a3b8]" />
          <input
            v-model="searchQuery"
            type="search"
            placeholder="Pesquisar máquina..."
            class="h-10 w-full min-w-0 rounded-[12px] border border-[#e2e8f0] bg-white pr-[14px] pl-9 text-[13px] text-[#0f172a] transition-[border-color,box-shadow] duration-150 placeholder:text-[#94a3b8] focus:border-[#2563eb] focus:shadow-[0_0_0_3px_rgba(37,99,235,0.1)] focus:outline-none sm:w-auto sm:min-w-[300px]"
          />
        </div>

        <button
          type="button"
          class="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[12px] border border-[#e2e8f0] bg-white pr-[14px] pl-2 text-[12.5px] font-bold text-[#0f172a] shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-[background,border-color] duration-150 hover:border-[#cbd5e1] hover:bg-[#f8fafc]"
          @click="openCreateModal"
        >
          <span class="inline-flex h-[26px] w-[26px] items-center justify-center rounded-full bg-[#eff6ff] text-[#2563eb]">
            <Plus :size="14" />
          </span>
          <span>Nova máquina</span>
        </button>
      </div>
    </header>

    <p
      v-if="feedbackError"
      class="m-0 rounded-[12px] border border-[#fecaca] bg-[#fef2f2] px-[14px] py-[10px] text-[12.5px] font-medium text-[#dc2626]"
    >
      {{ feedbackError }}
    </p>

    <p
      v-if="feedbackSuccess"
      class="m-0 rounded-[12px] border border-[#bbf7d0] bg-[#f0fdf4] px-[14px] py-[10px] text-[12.5px] font-medium text-[#166534]"
    >
      {{ feedbackSuccess }}
    </p>

    <div
      v-if="loading"
      class="rounded-[16px] border border-[#e2e8f0] bg-white px-5 py-7 text-center text-[13px] text-[#64748b]"
    >
      A carregar máquinas...
    </div>

    <div
      v-else-if="machines.length === 0"
      class="rounded-[16px] border border-[#e2e8f0] bg-white px-5 py-7 text-center text-[13px] text-[#64748b]"
    >
      Não existem máquinas para o filtro atual.
    </div>

    <div
      v-else
      class="overflow-x-auto rounded-[16px] border border-[#e2e8f0] bg-white shadow-[0_1px_3px_rgba(15,23,42,0.03)]"
    >
      <table class="w-full border-collapse">
        <thead>
          <tr>
            <th class="border-b border-[#e2e8f0] bg-[#f8fafc] px-4 py-3 text-left text-[11px] font-bold tracking-[0.06em] text-[#64748b] uppercase">
              Máquina
            </th>
            <th class="border-b border-[#e2e8f0] bg-[#f8fafc] px-4 py-3 text-left text-[11px] font-bold tracking-[0.06em] text-[#64748b] uppercase">
              Estado
            </th>
            <th class="border-b border-[#e2e8f0] bg-[#f8fafc] px-4 py-3 text-left text-[11px] font-bold tracking-[0.06em] text-[#64748b] uppercase">
              Temperatura
            </th>
            <th class="border-b border-[#e2e8f0] bg-[#f8fafc] px-4 py-3 text-left text-[11px] font-bold tracking-[0.06em] text-[#64748b] uppercase">
              Ruído
            </th>
            <th class="border-b border-[#e2e8f0] bg-[#f8fafc] px-4 py-3 text-left text-[11px] font-bold tracking-[0.06em] text-[#64748b] uppercase">
              Fábrica
            </th>
            <th class="w-[240px] border-b border-[#e2e8f0] bg-[#f8fafc] px-4 py-3 text-center text-[11px] font-bold tracking-[0.06em] text-[#64748b] uppercase">
              Ação
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="machine in machines"
            :key="machine.id"
            class="transition-[background] duration-150 hover:bg-[#f8fafc] [&:last-child>td]:border-b-0"
          >
            <td class="border-b border-[#f1f5f9] px-4 py-[13px] text-left align-middle text-[13px] text-[#334155]">
              <div class="flex items-center gap-3">
                <div class="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#f1f5f9] text-[#475569]">
                  <Factory :size="17" />
                </div>
                <div class="flex min-w-0 flex-col gap-0.5">
                  <strong class="text-[13.5px] font-bold text-[#0f172a]">
                    {{ machine.location }}
                  </strong>
                  <span class="text-[11.5px] text-[#64748b]">
                    {{ machine.code }}{{ machine.zone ? ` · ${machine.zone}` : '' }}
                  </span>
                </div>
              </div>
            </td>

            <td class="border-b border-[#f1f5f9] px-4 py-[13px] text-left align-middle text-[13px] text-[#334155]">
              <span
                class="inline-flex items-center gap-1.5 rounded-full px-[10px] py-1 text-[11.5px] font-semibold whitespace-nowrap"
                :class="
                  machine.has_open_anomaly
                    ? 'bg-[#fef2f2] text-[#ef4444]'
                    : 'bg-[#f0fdf4] text-[#16a34a]'
                "
              >
                <span
                  class="inline-block h-1.5 w-1.5 rounded-full"
                  :class="machine.has_open_anomaly ? 'bg-[#ef4444]' : 'bg-[#22c55e]'"
                ></span>
                {{ machine.has_open_anomaly ? 'Com anomalia' : 'Operacional' }}
              </span>
            </td>

            <td class="border-b border-[#f1f5f9] px-4 py-[13px] text-left align-middle text-[13px] text-[#334155]">
              <div class="flex flex-col gap-0.5">
                <strong
                  class="text-[13px] font-bold"
                  :class="
                    machine.temperature == null
                      ? 'font-medium text-[#94a3b8]'
                      : isTemperatureExceeded(machine)
                        ? 'text-[#ef4444]'
                        : 'text-[#0f172a]'
                  "
                >
                  {{ formatTemp(machine.temperature) }}
                </strong>
                <span class="text-[11.5px] text-[#64748b]">
                  Máx: {{ formatTemp(machine.max_temperature) }}
                </span>
              </div>
            </td>

            <td class="border-b border-[#f1f5f9] px-4 py-[13px] text-left align-middle text-[13px] text-[#334155]">
              <div class="flex flex-col gap-0.5">
                <strong
                  class="text-[13px] font-bold"
                  :class="
                    machine.noise == null
                      ? 'font-medium text-[#94a3b8]'
                      : isNoiseExceeded(machine)
                        ? 'text-[#ef4444]'
                        : 'text-[#0f172a]'
                  "
                >
                  {{ formatNoise(machine.noise) }}
                </strong>
                <span class="text-[11.5px] text-[#64748b]">
                  Máx: {{ formatNoise(machine.max_noise) }}
                </span>
              </div>
            </td>

            <td class="border-b border-[#f1f5f9] px-4 py-[13px] text-left align-middle text-[13px] text-[#334155]">
              <span class="text-[12.5px] font-medium text-[#475569]">
                {{ machine.factory_name }}
              </span>
            </td>

            <td class="w-[240px] border-b border-[#f1f5f9] px-4 py-[13px] align-middle text-[13px] whitespace-nowrap text-[#334155]">
              <div class="flex w-full items-center justify-center gap-1.5">
                <button
                  type="button"
                  title="Editar máquina"
                  class="inline-flex h-[30px] cursor-pointer items-center gap-[5px] rounded-[8px] border border-[#e2e8f0] bg-white px-[10px] text-[12px] font-semibold text-[#334155] transition-[background,border-color] duration-150 hover:border-[#cbd5e1] hover:bg-[#f8fafc]"
                  @click="openEditModal(machine)"
                >
                  <Pencil :size="13" />
                  Editar
                </button>
                <button
                  type="button"
                  title="Remover máquina"
                  class="inline-flex h-[30px] cursor-pointer items-center gap-[5px] rounded-[8px] border border-[#fecaca] bg-white px-[10px] text-[12px] font-semibold text-[#ef4444] transition-[background,border-color] duration-150 hover:bg-[#fef2f2]"
                  @click="handleDelete(machine)"
                >
                  <Trash2 :size="13" />
                  Remover
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Modal Criar / Editar Máquina -->
    <div
      v-if="isModalOpen"
      class="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(15,23,42,0.4)] p-4"
      @click.self="closeModal"
    >
      <div class="w-full max-w-[440px] rounded-[16px] border border-[#e2e8f0] bg-white px-[22px] py-5 shadow-[0_18px_36px_rgba(15,23,42,0.14)]">
        <div class="mb-4 flex items-start justify-between gap-3">
          <div>
            <span class="mb-1 block text-[11px] font-bold tracking-[0.08em] text-[#2563eb] uppercase">
              GESTÃO DE EQUIPAMENTOS
            </span>
            <h2 class="m-0 text-[17px] font-bold text-[#0f172a]">
              {{ editingMachineId ? 'Editar máquina' : 'Nova máquina' }}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Fechar"
            class="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] border border-[#e2e8f0] bg-white text-[#64748b] hover:bg-[#f8fafc] hover:text-[#0f172a]"
            @click="closeModal"
          >
            <X :size="16" />
          </button>
        </div>

        <form class="flex flex-col gap-3" @submit.prevent="handleSaveMachine">
          <div class="flex flex-1 flex-col gap-[5px]">
            <label for="machine-code" class="text-[12px] font-semibold text-[#334155]">
              Código
            </label>
            <input
              id="machine-code"
              v-model="form.code"
              type="text"
              required
              placeholder="Ex.: LEI-M020"
              class="h-9 rounded-[10px] border border-[#e2e8f0] bg-white px-[10px] text-[12.5px] text-[#0f172a] focus:border-[#2563eb] focus:outline-none"
            />
          </div>

          <div class="flex flex-1 flex-col gap-[5px]">
            <label for="machine-location" class="text-[12px] font-semibold text-[#334155]">
              Nome / Localização
            </label>
            <input
              id="machine-location"
              v-model="form.location"
              type="text"
              required
              placeholder="Ex.: Compressor Atlas C9"
              class="h-9 rounded-[10px] border border-[#e2e8f0] bg-white px-[10px] text-[12.5px] text-[#0f172a] focus:border-[#2563eb] focus:outline-none"
            />
          </div>

          <div class="flex flex-1 flex-col gap-[5px]">
            <label for="machine-factory" class="text-[12px] font-semibold text-[#334155]">
              Fábrica
            </label>
            <select
              id="machine-factory"
              v-model.number="form.factory_id"
              required
              class="h-9 rounded-[10px] border border-[#e2e8f0] bg-white px-[10px] text-[12.5px] text-[#0f172a] focus:border-[#2563eb] focus:outline-none"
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

          <div class="flex gap-3">
            <div class="flex flex-1 flex-col gap-[5px]">
              <label for="machine-max-temp" class="text-[12px] font-semibold text-[#334155]">
                Temperatura máx. (°C)
              </label>
              <input
                id="machine-max-temp"
                v-model="form.max_temperature"
                type="number"
                step="0.1"
                required
                class="h-9 rounded-[10px] border border-[#e2e8f0] bg-white px-[10px] text-[12.5px] text-[#0f172a] focus:border-[#2563eb] focus:outline-none"
              />
            </div>

            <div class="flex flex-1 flex-col gap-[5px]">
              <label for="machine-max-noise" class="text-[12px] font-semibold text-[#334155]">
                Ruído máx. (dB)
              </label>
              <input
                id="machine-max-noise"
                v-model="form.max_noise"
                type="number"
                step="0.1"
                required
                class="h-9 rounded-[10px] border border-[#e2e8f0] bg-white px-[10px] text-[12.5px] text-[#0f172a] focus:border-[#2563eb] focus:outline-none"
              />
            </div>
          </div>

          <p
            v-if="modalError"
            class="m-0 rounded-[12px] border border-[#fecaca] bg-[#fef2f2] px-[14px] py-[10px] text-[12.5px] font-medium text-[#dc2626]"
          >
            {{ modalError }}
          </p>

          <div class="mt-1.5 flex justify-end gap-2">
            <button
              type="button"
              class="h-9 cursor-pointer rounded-[10px] border border-[#e2e8f0] bg-white px-[13px] text-[12.5px] font-semibold text-[#475569] transition-[background,border-color] duration-150 hover:border-[#cbd5e1] hover:bg-[#f8fafc]"
              @click="closeModal"
            >
              Cancelar
            </button>
            <button
              type="submit"
              :disabled="saving"
              class="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[10px] border-0 bg-[#2563eb] px-[14px] text-[12.5px] font-semibold text-white transition-[background] duration-150 hover:bg-[#1d4ed8] disabled:cursor-not-allowed disabled:opacity-60"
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
import { Factory, Pencil, Plus, Search, Trash2, X } from '@lucide/vue'
import { useOperationsContext } from '../composables/useOperationsContext'
import {
  createMachine,
  deleteMachine,
  getMachines,
  updateMachine,
} from '../data/mockMachines'

const { selectedFactoryId, currentEnterprise, enterpriseFactories } = useOperationsContext()

const machines = ref([])
const searchQuery = ref('')
const loading = ref(false)
const feedbackError = ref('')
const feedbackSuccess = ref('')

const isModalOpen = ref(false)
const editingMachineId = ref(null)
const saving = ref(false)
const modalError = ref('')

const form = reactive({
  code: '',
  location: '',
  factory_id: '',
  max_temperature: '75',
  max_noise: '80',
})

const headerEyebrow = computed(() => {
  if (selectedFactoryId.value === 'all') return 'TODAS AS FÁBRICAS'
  const found = enterpriseFactories.value?.find(
    (f) => f.id === Number(selectedFactoryId.value)
  )
  return found ? found.name.toUpperCase() : 'FÁBRICA'
})

const headerSubtitle = computed(() => {
  const enterpriseName = currentEnterprise.value?.name || 'empresa ativa'
  const count = enterpriseFactories.value?.length || 0
  return `Visão de ${count} ${count === 1 ? 'fábrica' : 'fábricas'} em ${enterpriseName}.`
})

function isTemperatureExceeded(machine) {
  return (
    machine.temperature !== null &&
    machine.temperature !== undefined &&
    machine.max_temperature !== null &&
    machine.max_temperature !== undefined &&
    Number(machine.temperature) > Number(machine.max_temperature)
  )
}

function isNoiseExceeded(machine) {
  return (
    machine.noise !== null &&
    machine.noise !== undefined &&
    machine.max_noise !== null &&
    machine.max_noise !== undefined &&
    Number(machine.noise) > Number(machine.max_noise)
  )
}

function formatTemp(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '—'
  return `${Number(value).toFixed(1)}°C`
}

function formatNoise(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '—'
  return `${Number(value)} dB`
}

async function loadMachines() {
  loading.value = true
  feedbackError.value = ''

  try {
    machines.value = await getMachines({
      factoryId: selectedFactoryId.value,
      enterpriseId: currentEnterprise.value?.id ?? null,
      search: searchQuery.value,
    })
  } catch (err) {
    feedbackError.value = err?.message || 'Não foi possível carregar as máquinas.'
  } finally {
    loading.value = false
  }
}

function getDefaultFactoryId() {
  if (selectedFactoryId.value !== 'all' && selectedFactoryId.value != null) {
    return Number(selectedFactoryId.value)
  }
  return enterpriseFactories.value?.[0]?.id ?? ''
}

function openCreateModal() {
  feedbackError.value = ''
  feedbackSuccess.value = ''
  modalError.value = ''
  editingMachineId.value = null
  form.code = ''
  form.location = ''
  form.factory_id = getDefaultFactoryId()
  form.max_temperature = '75'
  form.max_noise = '80'
  isModalOpen.value = true
}

function openEditModal(machine) {
  feedbackError.value = ''
  feedbackSuccess.value = ''
  modalError.value = ''
  editingMachineId.value = machine.id
  form.code = machine.code
  form.location = machine.location
  form.factory_id = machine.factory_id
  form.max_temperature = String(machine.max_temperature ?? '')
  form.max_noise = String(machine.max_noise ?? '')
  isModalOpen.value = true
}

function closeModal() {
  isModalOpen.value = false
  modalError.value = ''
  editingMachineId.value = null
}

async function handleSaveMachine() {
  modalError.value = ''
  saving.value = true

  const payload = {
    code: form.code,
    location: form.location,
    factory_id: form.factory_id,
    max_temperature: form.max_temperature,
    max_noise: form.max_noise,
  }

  try {
    if (editingMachineId.value) {
      await updateMachine(editingMachineId.value, payload)
      feedbackSuccess.value = `Máquina "${form.location}" atualizada.`
    } else {
      await createMachine(payload)
      feedbackSuccess.value = `Máquina "${form.location}" criada.`
    }
    closeModal()
    await loadMachines()
  } catch (err) {
    modalError.value = err?.message || 'Não foi possível guardar a máquina.'
  } finally {
    saving.value = false
  }
}

async function handleDelete(machine) {
  feedbackError.value = ''
  feedbackSuccess.value = ''

  const confirmed = window.confirm(
    `Tem a certeza de que pretende remover a máquina "${machine.location}" (${machine.code})?`
  )
  if (!confirmed) return

  try {
    await deleteMachine(machine.id)
    feedbackSuccess.value = `Máquina "${machine.location}" removida.`
    await loadMachines()
  } catch (err) {
    feedbackError.value = err?.message || 'Não foi possível remover a máquina.'
  }
}

watch(
  [selectedFactoryId, () => currentEnterprise.value?.id, searchQuery],
  () => {
    loadMachines()
  }
)

onMounted(() => {
  loadMachines()
})
</script>