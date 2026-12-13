<template>
  <div class="flex w-full max-w-none flex-col gap-[22px]">
    <header class="flex items-start justify-between gap-4">
      <div>
        <span class="mb-1 block text-[11px] font-bold tracking-[0.08em] text-[#1d4ed8] uppercase">
          CENTRO DE OPERAÇÕES
        </span>
        <h1 class="m-0 text-[28px] font-bold tracking-[-0.02em] text-[#0f172a]">
          {{ greeting }}, {{ firstName }}.
        </h1>
        <p class="mt-1 mb-0 text-[13.5px] text-[#475569]">
          {{ subtitleText }}
        </p>
      </div>

      <button
        type="button"
        class="group relative inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-[12px] border border-[#cbd5e1] bg-white text-[#1e293b] shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors duration-200 hover:border-[#ef4444] hover:bg-[#fef2f2] hover:text-[#ef4444]"
        title="Notificações"
        @click="openAlerts"
      >
        <span
          v-if="summaryStats.openAnomalies > 0"
          class="pointer-events-none absolute -inset-1 animate-ping rounded-[14px] border-2 border-[#ef4444] bg-[#ef4444]/30 opacity-90"
        ></span>

        <span
          v-if="summaryStats.openAnomalies > 0"
          class="pointer-events-none absolute -inset-0.5 rounded-[13px] shadow-[0_0_12px_rgba(239,68,68,0.6)]"
        ></span>

        <Bell :size="18" />

        <span
          v-if="summaryStats.openAnomalies > 0"
          class="absolute top-[9px] right-[10px] h-[7px] w-[7px] rounded-full border-[1.5px] border-white bg-[#ef4444]"
        ></span>
      </button>
    </header>

    <p
      v-if="summaryError"
      class="m-0 rounded-[12px] border border-[#fca5a5] bg-[#fef2f2] px-[14px] py-[10px] text-[12.5px] font-medium text-[#b91c1c]"
    >
      {{ summaryError }}
    </p>

    <section class="grid grid-cols-1 gap-4 min-[961px]:grid-cols-3">
      <article
        class="flex items-start gap-4 rounded-[16px] border border-[#cbd5e1] bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.05)]"
      >
        <div
          class="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[#dbeafe] text-[#1d4ed8]"
        >
          <Factory :size="20" />
        </div>
        <div class="flex flex-col gap-1">
          <span class="text-[12.5px] font-medium text-[#475569]">Fábricas</span>
          <strong class="text-[28px] leading-[1.1] font-bold text-[#0f172a]">
            {{ summaryStats.totalFactories }}
          </strong>
          <span class="mt-0.5 inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#15803d]">
            <span class="inline-block h-1.5 w-1.5 rounded-full bg-[#16a34a]"></span>
            Em monitorização
          </span>
        </div>
      </article>

      <article
        class="flex items-start gap-4 rounded-[16px] border border-[#cbd5e1] bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.05)]"
      >
        <div
          class="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[#dbeafe] text-[#1d4ed8]"
        >
          <Factory :size="20" />
        </div>
        <div class="flex flex-col gap-1">
          <span class="text-[12.5px] font-medium text-[#475569]">Máquinas</span>
          <strong class="text-[28px] leading-[1.1] font-bold text-[#0f172a]">
            {{ summaryStats.totalMachines }}
          </strong>
          <span class="mt-0.5 inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#15803d]">
            <span class="inline-block h-1.5 w-1.5 rounded-full bg-[#16a34a]"></span>
            {{ summaryStats.operationalMachines }} operacionais
          </span>
        </div>
      </article>

      <article
        class="flex items-start gap-4 rounded-[16px] border border-[#cbd5e1] bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.05)]"
      >
        <div
          class="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[#fef3c7] text-[#b45309]"
        >
          <AlertTriangle :size="20" />
        </div>
        <div class="flex flex-col gap-1">
          <span class="text-[12.5px] font-medium text-[#475569]">Anomalias abertas</span>
          <strong class="text-[28px] leading-[1.1] font-bold text-[#0f172a]">
            {{ summaryStats.openAnomalies }}
          </strong>
          <span class="mt-0.5 inline-flex items-center gap-1.5 text-[12px] font-medium text-[#475569]">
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
      class="flex flex-col gap-[18px] rounded-[16px] border border-[#cbd5e1] bg-white px-6 py-[22px] shadow-[0_1px_3px_rgba(15,23,42,0.05)]"
    >
      <div>
        <span class="mb-1 block text-[11px] font-bold tracking-[0.08em] text-[#1d4ed8] uppercase">
          RESUMO
        </span>
        <h2 class="m-0 text-[17px] font-bold text-[#0f172a]">
          Estado geral da operação
        </h2>
      </div>

      <div
        class="grid grid-cols-1 overflow-hidden rounded-[14px] border border-[#cbd5e1] bg-[#f8fafc] min-[961px]:grid-cols-[1.15fr_1fr]"
      >
        <div
          class="flex items-center gap-[22px] border-b border-[#cbd5e1] px-[22px] py-5 min-[961px]:border-r min-[961px]:border-b-0"
        >
          <div class="flex min-w-[72px] flex-col items-center">
            <strong class="text-[26px] leading-[1.1] font-bold text-[#0f172a]">
              {{ summaryStats.healthPercentage }}%
            </strong>
            <span class="mt-0.5 text-[11px] font-medium text-[#475569]">Saúde geral</span>
          </div>

          <div>
            <strong class="mb-1 block text-[14.5px] font-bold text-[#0f172a]">
              {{
                summaryStats.anomalousMachines > 0
                  ? 'Requer atenção'
                  : 'Operação estável'
              }}
            </strong>
            <p class="m-0 text-[12.5px] leading-[1.4] text-[#475569]">
              {{ summaryStats.operationalMachines }} de
              {{ summaryStats.totalMachines }} máquinas estão operacionais.
            </p>
          </div>
        </div>

        <div class="flex flex-col justify-center gap-[14px] px-[22px] py-[18px]">
          <div class="flex flex-col gap-1.5">
            <div class="flex items-center justify-between text-[12.5px]">
              <span class="inline-flex items-center gap-[7px] font-semibold text-[#334155]">
                <span class="inline-block h-1.5 w-1.5 rounded-full bg-[#16a34a]"></span>
                Operacionais
              </span>
              <strong class="font-bold text-[#0f172a]">
                {{ summaryStats.operationalMachines }}
              </strong>
            </div>
            <div class="h-1.5 w-full overflow-hidden rounded-full bg-[#e2e8f0]">
              <div
                class="h-full rounded-full bg-[#16a34a] transition-[width] duration-200 ease-out"
                :style="{ width: operationalPercent + '%' }"
              ></div>
            </div>
          </div>

          <div class="flex flex-col gap-1.5">
            <div class="flex items-center justify-between text-[12.5px]">
              <span class="inline-flex items-center gap-[7px] font-semibold text-[#334155]">
                <span class="inline-block h-1.5 w-1.5 rounded-full bg-[#dc2626]"></span>
                Com anomalia
              </span>
              <strong class="font-bold text-[#0f172a]">
                {{ summaryStats.anomalousMachines }}
              </strong>
            </div>
            <div class="h-1.5 w-full overflow-hidden rounded-full bg-[#e2e8f0]">
              <div
                class="h-full rounded-full bg-[#dc2626] transition-[width] duration-200 ease-out"
                :style="{ width: anomalousPercent + '%' }"
              ></div>
            </div>
          </div>
        </div>
      </div>

      <div
        v-if="isLoadingSummary && factoriesList.length === 0"
        class="rounded-[12px] border border-[#cbd5e1] bg-[#f8fafc] px-4 py-6 text-center text-[13px] text-[#475569]"
      >
        A carregar fábricas...
      </div>

      <div v-else class="flex flex-col gap-2.5">
        <article
          v-for="factory in factoriesList"
          :key="factory.id"
          class="flex items-center gap-[14px] rounded-[12px] border border-[#cbd5e1] bg-white px-4 py-[14px] transition hover:border-[#94a3b8] hover:bg-[#f8fafc]"
        >
          <div
            class="inline-flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[10px] bg-[#dbeafe] text-[#1d4ed8]"
          >
            <Factory :size="18" />
          </div>

          <div class="flex flex-col gap-0.5">
            <strong class="text-[13.5px] font-bold text-[#0f172a]">
              {{ factory.name }}
            </strong>
            <span class="text-[12px] text-[#475569]">{{ factory.location }}</span>
            <small
              class="mt-0.5 text-[11.5px] font-semibold"
              :class="factory.openAnomaliesCount > 0 ? 'text-[#dc2626]' : 'text-[#15803d]'"
            >
              {{ formatFactoryAnomalyText(factory.openAnomaliesCount) }}
            </small>
          </div>
        </article>
      </div>
    </section>

    <section
      class="flex flex-col gap-[18px] rounded-[16px] border border-[#cbd5e1] bg-white px-6 py-[22px] shadow-[0_1px_3px_rgba(15,23,42,0.05)]"
    >
      <div>
        <span class="mb-1 block text-[11px] font-bold tracking-[0.08em] text-[#1d4ed8] uppercase">
          PRIORIDADE
        </span>
        <h2 class="m-0 text-[17px] font-bold text-[#0f172a]">
          Alertas recentes
        </h2>
      </div>

      <div v-if="alertsList.length > 0" class="flex flex-col gap-4">
        <article
          v-for="anomaly in alertsList"
          :key="anomaly.id"
          class="flex items-start gap-[14px] py-1"
        >
          <div
            class="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[#fee2e2] text-[#dc2626]"
          >
            <Volume2 v-if="anomaly.type === 'noise'" :size="18" />
            <Thermometer v-else-if="anomaly.type === 'temperature'" :size="18" />
            <Flame v-else-if="anomaly.type === 'smoke'" :size="18" />
            <Droplets v-else :size="18" />
          </div>

          <div class="flex flex-col gap-0.5">
            <strong class="text-[13.5px] font-bold text-[#0f172a]">
              {{ anomaly.title }}
            </strong>
            <span class="text-[12px] text-[#475569]">
              {{ anomaly.machine_name }} · {{ anomaly.machine_code }}
            </span>
            <div class="mt-[3px] flex items-center gap-[10px] text-[12px]">
              <strong class="font-bold text-[#0f172a]">
                {{ anomaly.registered_value }}
              </strong>
              <span v-if="anomaly.limit_label" class="font-semibold text-[#dc2626]">
                {{ anomaly.limit_label }}
              </span>
            </div>
          </div>
        </article>
      </div>

      <p v-else class="m-0 text-[13px] text-[#475569]">
        Sem alertas recentes para a seleção atual.
      </p>
    </section>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import {
  AlertTriangle,
  Bell,
  Droplets,
  Factory,
  Flame,
  Thermometer,
  Volume2,
} from '@lucide/vue'
import { getSession } from '../data/mockAuth'
import { useOperationsContext } from '../composables/useOperationsContext'

const router = useRouter()

const {
  selectedEnterpriseId,
  currentEnterprise,
  currentFactory,
  factoriesWithStats,
  visibleAnomalies,
  summaryStats,
  isLoadingSummary,
  summaryError,
} = useOperationsContext()

const factoriesList = computed(() =>
  Array.isArray(factoriesWithStats?.value) ? factoriesWithStats.value : []
)

const alertsList = computed(() =>
  Array.isArray(visibleAnomalies?.value) ? visibleAnomalies.value : []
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

function formatFactoryAnomalyText(count) {
  if (count === 0) return 'Operacional'
  if (count === 1) return '1 anomalia'
  return `${count} anomalias`
}

function openAlerts() {
  router.push({ name: 'anomalies' })
}
</script>