<template>
  <div class="flex w-full max-w-none flex-col gap-[22px]">
    <header class="flex items-start justify-between gap-4">
      <div>
        <span class="mb-1 block text-[11px] font-bold tracking-[0.08em] text-[#1d4ed8] uppercase dark:text-blue-400">
          CENTRO DE OPERAÇÕES
        </span>
        <h1 class="m-0 text-[28px] font-bold tracking-[-0.02em] text-[#0f172a] dark:text-slate-100">
          {{ greeting }}, {{ firstName }}.
        </h1>
        <p class="mt-1 mb-0 text-[13.5px] text-[#475569] dark:text-slate-400">
          {{ subtitleText }}
        </p>
      </div>

      <NotificationBell />
    </header>

    <p
      v-if="summaryError"
      class="m-0 rounded-[12px] border border-[#fca5a5] bg-[#fef2f2] px-[14px] py-[10px] text-[12.5px] font-medium text-[#b91c1c] dark:border-red-800/70 dark:bg-red-950/50 dark:text-red-300"
    >
      {{ summaryError }}
    </p>

    <section class="grid grid-cols-1 gap-4 min-[961px]:grid-cols-3">
      <article
        class="flex items-start gap-4 rounded-[16px] border border-[#cbd5e1] bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.05)] dark:border-slate-800 dark:bg-slate-900"
      >
        <div
          class="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[#dbeafe] text-[#1d4ed8] dark:bg-blue-500/20 dark:text-blue-400"
        >
          <Factory :size="20" />
        </div>
        <div class="flex flex-col gap-1">
          <span class="text-[12.5px] font-medium text-[#475569] dark:text-slate-400">Fábricas</span>
          <strong class="text-[28px] leading-[1.1] font-bold text-[#0f172a] dark:text-slate-100">
            {{ summaryStats.totalFactories }}
          </strong>
          <span class="mt-0.5 inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#15803d] dark:text-emerald-400">
            <span class="inline-block h-1.5 w-1.5 rounded-full bg-[#16a34a] dark:bg-emerald-400"></span>
            Em monitorização
          </span>
        </div>
      </article>

      <article
        class="flex items-start gap-4 rounded-[16px] border border-[#cbd5e1] bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.05)] dark:border-slate-800 dark:bg-slate-900"
      >
        <div
          class="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[#dbeafe] text-[#1d4ed8] dark:bg-blue-500/20 dark:text-blue-400"
        >
          <Factory :size="20" />
        </div>
        <div class="flex flex-col gap-1">
          <span class="text-[12.5px] font-medium text-[#475569] dark:text-slate-400">Máquinas</span>
          <strong class="text-[28px] leading-[1.1] font-bold text-[#0f172a] dark:text-slate-100">
            {{ summaryStats.totalMachines }}
          </strong>
          <span class="mt-0.5 inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#15803d] dark:text-emerald-400">
            <span class="inline-block h-1.5 w-1.5 rounded-full bg-[#16a34a] dark:bg-emerald-400"></span>
            {{ summaryStats.operationalMachines }} operacionais
          </span>
        </div>
      </article>

      <article
        class="flex items-start gap-4 rounded-[16px] border border-[#cbd5e1] bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.05)] dark:border-slate-800 dark:bg-slate-900"
      >
        <div
          class="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[#fef3c7] text-[#b45309] dark:bg-amber-500/20 dark:text-amber-400"
        >
          <AlertTriangle :size="20" />
        </div>
        <div class="flex flex-col gap-1">
          <span class="text-[12.5px] font-medium text-[#475569] dark:text-slate-400">Anomalias abertas</span>
          <strong class="text-[28px] leading-[1.1] font-bold text-[#0f172a] dark:text-slate-100">
            {{ summaryStats.openAnomalies }}
          </strong>
          <span class="mt-0.5 inline-flex items-center gap-1.5 text-[12px] font-medium text-[#475569] dark:text-slate-400">
            {{
              summaryStats.openAnomalies > 0
                ? 'Requerem acompanhamento'
                : 'Sem alertas ativos'
            }}
          </span>
        </div>
      </article>
    </section>

    <section
      class="flex flex-col gap-[18px] rounded-[16px] border border-[#cbd5e1] bg-white px-6 py-[22px] shadow-[0_1px_3px_rgba(15,23,42,0.05)] dark:border-slate-800 dark:bg-slate-900"
    >
      <div>
        <span class="mb-1 block text-[11px] font-bold tracking-[0.08em] text-[#1d4ed8] uppercase dark:text-blue-400">
          RESUMO
        </span>
        <h2 class="m-0 text-[17px] font-bold text-[#0f172a] dark:text-slate-100">
          Estado geral da operação
        </h2>
      </div>

      <div
        class="grid grid-cols-1 overflow-hidden rounded-[14px] border border-[#cbd5e1] bg-[#f8fafc] min-[961px]:grid-cols-[1.15fr_1fr] dark:border-slate-800 dark:bg-slate-950/60"
      >
        <div
          class="flex items-center gap-[22px] border-b border-[#cbd5e1] px-[22px] py-5 min-[961px]:border-r min-[961px]:border-b-0 dark:border-slate-800"
        >
          <div class="flex min-w-[72px] flex-col items-center">
            <strong class="text-[26px] leading-[1.1] font-bold text-[#0f172a] dark:text-slate-100">
              {{ summaryStats.healthPercentage }}%
            </strong>
            <span class="mt-0.5 text-[11px] font-medium text-[#475569] dark:text-slate-400">Saúde geral</span>
          </div>

          <div>
            <strong class="mb-1 block text-[14.5px] font-bold text-[#0f172a] dark:text-slate-100">
              {{
                summaryStats.anomalousMachines > 0
                  ? 'Requer atenção'
                  : 'Operação estável'
              }}
            </strong>
            <p class="m-0 text-[12.5px] leading-[1.4] text-[#475569] dark:text-slate-400">
              {{ summaryStats.operationalMachines }} de
              {{ summaryStats.totalMachines }} máquinas estão operacionais.
            </p>
          </div>
        </div>

        <div class="flex flex-col justify-center gap-[14px] px-[22px] py-[18px]">
          <div class="flex flex-col gap-1.5">
            <div class="flex items-center justify-between text-[12.5px]">
              <span class="inline-flex items-center gap-[7px] font-semibold text-[#334155] dark:text-slate-300">
                <span class="inline-block h-1.5 w-1.5 rounded-full bg-[#16a34a] dark:bg-emerald-400"></span>
                Operacionais
              </span>
              <strong class="font-bold text-[#0f172a] dark:text-slate-100">
                {{ summaryStats.operationalMachines }}
              </strong>
            </div>
            <div class="h-1.5 w-full overflow-hidden rounded-full bg-[#e2e8f0] dark:bg-slate-800">
              <div
                class="h-full rounded-full bg-[#16a34a] transition-[width] duration-200 ease-out dark:bg-emerald-500"
                :style="{ width: operationalPercent + '%' }"
              ></div>
            </div>
          </div>

          <div class="flex flex-col gap-1.5">
            <div class="flex items-center justify-between text-[12.5px]">
              <span class="inline-flex items-center gap-[7px] font-semibold text-[#334155] dark:text-slate-300">
                <span class="inline-block h-1.5 w-1.5 rounded-full bg-[#dc2626] dark:bg-red-400"></span>
                Com anomalia
              </span>
              <strong class="font-bold text-[#0f172a] dark:text-slate-100">
                {{ summaryStats.anomalousMachines }}
              </strong>
            </div>
            <div class="h-1.5 w-full overflow-hidden rounded-full bg-[#e2e8f0] dark:bg-slate-800">
              <div
                class="h-full rounded-full bg-[#dc2626] transition-[width] duration-200 ease-out dark:bg-red-500"
                :style="{ width: anomalousPercent + '%' }"
              ></div>
            </div>
          </div>
        </div>
      </div>

      <div
        v-if="isLoadingSummary && factoriesList.length === 0"
        class="rounded-[12px] border border-[#cbd5e1] bg-[#f8fafc] px-4 py-6 text-center text-[13px] text-[#475569] dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400"
      >
        A carregar fábricas...
      </div>

      <div v-else class="flex flex-col gap-2.5">
        <article
          v-for="factory in factoriesList"
          :key="factory.id"
          class="flex items-center gap-[14px] rounded-[12px] border border-[#cbd5e1] bg-white px-4 py-[14px] transition hover:border-[#94a3b8] hover:bg-[#f8fafc] dark:border-slate-800 dark:bg-slate-900/70 dark:hover:border-slate-700 dark:hover:bg-slate-800/80"
        >
          <div
            class="inline-flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[10px] bg-[#dbeafe] text-[#1d4ed8] dark:bg-blue-500/20 dark:text-blue-400"
          >
            <Factory :size="18" />
          </div>

          <div class="flex flex-col gap-0.5">
            <strong class="text-[13.5px] font-bold text-[#0f172a] dark:text-slate-100">
              {{ factory.name }}
            </strong>
            <span class="text-[12px] text-[#475569] dark:text-slate-400">{{ factory.location }}</span>
            <small
              class="mt-0.5 text-[11.5px] font-semibold"
              :class="factory.openAnomalies > 0 ? 'text-[#dc2626] dark:text-red-400' : 'text-[#15803d] dark:text-emerald-400'"
            >
              {{ formatFactoryAnomalyText(factory.openAnomalies) }}
            </small>
          </div>
        </article>
      </div>
    </section>

    <section
      class="flex flex-col gap-[18px] rounded-[16px] border border-[#cbd5e1] bg-white px-6 py-[22px] shadow-[0_1px_3px_rgba(15,23,42,0.05)] dark:border-slate-800 dark:bg-slate-900"
    >
      <div>
        <span class="mb-1 block text-[11px] font-bold tracking-[0.08em] text-[#1d4ed8] uppercase dark:text-blue-400">
          PRIORIDADE
        </span>
        <h2 class="m-0 text-[17px] font-bold text-[#0f172a] dark:text-slate-100">
          Alertas recentes
        </h2>
      </div>

      <template v-if="alertsList.length > 0">
        <div class="flex flex-col gap-4">
          <article v-for="anomaly in paginatedAlerts" :key="anomaly.id" class="flex items-start gap-[14px] py-1">
            <div
              class="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[#fee2e2] text-[#dc2626] dark:bg-[#3a1622] dark:text-[#e11d48]"
            >
              <Volume2 v-if="anomaly.type === 'noise'" :size="18" />
              <Thermometer v-else-if="anomaly.type === 'temperature'" :size="18" />
              <Flame v-else-if="anomaly.type === 'smoke'" :size="18" />
              <Droplets v-else :size="18" />
            </div>

            <div class="flex min-w-0 flex-col gap-0.5">
              <strong class="text-[13.5px] font-bold text-[#0f172a] dark:text-slate-100">
                {{ anomaly.title }}
              </strong>
              <span class="text-[12px] text-[#475569] dark:text-slate-400">
                {{ formatAlertMachineLine(anomaly) }}
              </span>
              <div
                v-if="anomaly.registered_value || anomaly.limit_label"
                class="mt-[3px] flex flex-wrap items-baseline gap-2.5 text-[12.5px] tabular-nums"
              >
                <strong v-if="anomaly.registered_value" class="font-bold text-[#0f172a] dark:text-slate-100">
                  {{ anomaly.registered_value }}
                </strong>
                <span v-if="anomaly.limit_label" class="font-semibold text-[#dc2626] dark:text-[#f43f5e]">
                  {{ anomaly.limit_label }}
                </span>
              </div>
            </div>
          </article>
        </div>

        <div
          v-if="alertTotalPages > 1"
          class="flex flex-wrap items-center justify-between gap-3 border-t border-[#e2e8f0] pt-3 text-[12px] text-[#475569] dark:border-slate-800 dark:text-slate-400"
        >
          <span>
            A mostrar <strong class="text-[#0f172a] dark:text-slate-100">{{ alertPaginationStart }}–{{ alertPaginationEnd }}</strong> de
            <strong class="text-[#0f172a] dark:text-slate-100">{{ alertsList.length }}</strong> alertas
          </span>

          <div class="flex items-center gap-2">
            <button
              type="button"
              :disabled="alertPage <= 1"
              class="h-8 cursor-pointer rounded-[8px] border border-[#cbd5e1] bg-white px-3 text-[12px] font-semibold text-[#0f172a] transition hover:bg-[#f8fafc] disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              @click="goToAlertPage(alertPage - 1)"
            >
              Anterior
            </button>

            <span class="px-2 font-semibold text-[#0f172a] dark:text-slate-200">
              Página {{ alertPage }} de {{ alertTotalPages }}
            </span>

            <button
              type="button"
              :disabled="alertPage >= alertTotalPages"
              class="h-8 cursor-pointer rounded-[8px] border border-[#cbd5e1] bg-white px-3 text-[12px] font-semibold text-[#0f172a] transition hover:bg-[#f8fafc] disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              @click="goToAlertPage(alertPage + 1)"
            >
              Seguinte
            </button>
          </div>
        </div>
      </template>

      <p v-else class="m-0 text-[13px] text-[#475569] dark:text-slate-400">
        Sem alertas recentes para a seleção atual.
      </p>
    </section>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import {
  AlertTriangle,
  Droplets,
  Factory,
  Flame,
  Thermometer,
  Volume2,
} from '@lucide/vue'
import { getSession } from '../services/auth'
import { useOperationsContext } from '../composables/useOperationsContext'
import NotificationBell from '../components/NotificationBell.vue'

const PAGE_SIZE = 50

const {
  selectedEnterpriseId,
  selectedFactoryId,
  currentEnterprise,
  currentFactory,
  factoriesWithStats,
  visibleAnomalies,
  summaryStats,
  isLoadingSummary,
  summaryError,
} = useOperationsContext()

const alertPage = ref(1)

const factoriesList = computed(() =>
  Array.isArray(factoriesWithStats?.value) ? factoriesWithStats.value : []
)

const alertsList = computed(() =>
  Array.isArray(visibleAnomalies?.value) ? visibleAnomalies.value : []
)

const alertTotalPages = computed(() =>
  Math.max(1, Math.ceil(alertsList.value.length / PAGE_SIZE))
)

const paginatedAlerts = computed(() => {
  const start = (alertPage.value - 1) * PAGE_SIZE
  return alertsList.value.slice(start, start + PAGE_SIZE)
})

const alertPaginationStart = computed(() => {
  if (alertsList.value.length === 0) return 0
  return (alertPage.value - 1) * PAGE_SIZE + 1
})

const alertPaginationEnd = computed(() =>
  Math.min(alertsList.value.length, alertPage.value * PAGE_SIZE)
)

function goToAlertPage(page) {
  alertPage.value = Math.min(Math.max(1, page), alertTotalPages.value)
}

watch(
  [selectedEnterpriseId, selectedFactoryId, () => currentEnterprise.value?.id, () => alertsList.value.length],
  () => {
    if (alertPage.value > alertTotalPages.value) {
      alertPage.value = alertTotalPages.value
    } else if (alertsList.value.length === 0) {
      alertPage.value = 1
    }
  }
)

watch(
  [selectedEnterpriseId, selectedFactoryId, () => currentEnterprise.value?.id],
  () => {
    alertPage.value = 1
  }
)

const firstName = computed(() => {
  const fullName = getSession()?.user?.name || 'Utilizador'
  return fullName.trim().split(/\s+/)[0]
})

const greeting = computed(() => {
  const hour = new Date().getHours()
  if (hour < 12) return 'Bom dia'
  if (hour < 20) return 'Boa tarde'
  return 'Boa noite'
})

const subtitleText = computed(() => {
  const isAllEnterprises = selectedEnterpriseId?.value === 'all'
  const enterpriseLabel = isAllEnterprises
    ? 'todas as empresas'
    : currentEnterprise.value?.name || 'empresa'

  if (currentFactory.value) {
    return `Visão de ${currentFactory.value.name} em ${enterpriseLabel}.`
  }
  const count = summaryStats.value.totalFactories
  return `Visão de ${count} ${count === 1 ? 'fábrica' : 'fábricas'} em ${enterpriseLabel}.`
})

const operationalPercent = computed(() => {
  if (!summaryStats.value.totalMachines) return 0
  return Math.round(
    (summaryStats.value.operationalMachines / summaryStats.value.totalMachines) * 100
  )
})

const anomalousPercent = computed(() => {
  if (!summaryStats.value.totalMachines) return 0
  return Math.round(
    (summaryStats.value.anomalousMachines / summaryStats.value.totalMachines) * 100
  )
})

function formatAlertMachineLine(anomaly) {
  const machine = anomaly?.machine_name || anomaly?.machine_location || 'Equipamento'
  const code = anomaly?.machine_code && anomaly.machine_code !== '—' ? anomaly.machine_code : ''
  return code ? `${machine} · ${code}` : machine
}

function formatFactoryAnomalyText(count) {
  const safeCount = Number(count ?? 0)
  if (safeCount === 0) return 'Operacional'
  if (safeCount === 1) return '1 anomalia'
  return `${safeCount} anomalias`
}
</script>