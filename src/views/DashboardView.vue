<template>
  <div class="flex w-full max-w-none flex-col gap-[22px]">
    <header class="flex items-start justify-between gap-4">
      <div>
        <span class="mb-1 block text-[11px] font-bold tracking-[0.08em] text-[#2563eb] uppercase">
          CENTRO DE OPERAÇÕES
        </span>
        <h1 class="m-0 text-[28px] font-bold tracking-[-0.02em] text-[#0f172a]">
          {{ greeting }}, {{ firstName }}.
        </h1>
        <p class="mt-1 mb-0 text-[13.5px] text-[#64748b]">
          {{ subtitleText }}
        </p>
      </div>

      <button
        type="button"
        class="relative inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-[12px] border border-[#e2e8f0] bg-white text-[#334155] transition hover:border-[#cbd5e1] hover:bg-[#f8fafc]"
        title="Notificações"
        @click="toggleNotifications"
      >
        <Bell :size="18" />
        <span
          v-if="summaryStats.openAnomalies > 0"
          class="absolute top-[9px] right-[10px] h-[7px] w-[7px] rounded-full border-[1.5px] border-white bg-[#ef4444]"
        ></span>
      </button>
    </header>

    <section class="grid grid-cols-1 gap-4 min-[961px]:grid-cols-3">
      <article class="flex items-start gap-4 rounded-[16px] border border-[#e2e8f0] bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
        <div class="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[#eff6ff] text-[#2563eb]">
          <Factory :size="20" />
        </div>
        <div class="flex flex-col gap-1">
          <span class="text-[12.5px] font-medium text-[#64748b]">Fábricas</span>
          <strong class="text-[28px] leading-[1.1] font-bold text-[#0f172a]">
            {{ summaryStats.totalFactories }}
          </strong>
          <span class="mt-0.5 inline-flex items-center gap-1.5 text-[12px] font-medium text-[#16a34a]">
            <span class="inline-block h-1.5 w-1.5 rounded-full bg-[#22c55e]"></span>
            Em monitorização
          </span>
        </div>
      </article>

      <article class="flex items-start gap-4 rounded-[16px] border border-[#e2e8f0] bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
        <div class="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[#eff6ff] text-[#2563eb]">
          <Factory :size="20" />
        </div>
        <div class="flex flex-col gap-1">
          <span class="text-[12.5px] font-medium text-[#64748b]">Máquinas</span>
          <strong class="text-[28px] leading-[1.1] font-bold text-[#0f172a]">
            {{ summaryStats.totalMachines }}
          </strong>
          <span class="mt-0.5 inline-flex items-center gap-1.5 text-[12px] font-medium text-[#16a34a]">
            <span class="inline-block h-1.5 w-1.5 rounded-full bg-[#22c55e]"></span>
            {{ summaryStats.operationalMachines }} operacionais
          </span>
        </div>
      </article>

      <article class="flex items-start gap-4 rounded-[16px] border border-[#e2e8f0] bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
        <div class="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[#fffbeb] text-[#d97706]">
          <AlertTriangle :size="20" />
        </div>
        <div class="flex flex-col gap-1">
          <span class="text-[12.5px] font-medium text-[#64748b]">Anomalias abertas</span>
          <strong class="text-[28px] leading-[1.1] font-bold text-[#0f172a]">
            {{ summaryStats.openAnomalies }}
          </strong>
          <span class="mt-0.5 inline-flex items-center gap-1.5 text-[12px] font-medium text-[#64748b]">
            {{
              summaryStats.openAnomalies > 0
                ? 'Requerem acompanhamento'
                : 'Sem alertas ativos'
            }}
          </span>
        </div>
      </article>
    </section>

    <section class="flex flex-col gap-[18px] rounded-[16px] border border-[#e2e8f0] bg-white px-6 py-[22px] shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
      <div>
        <span class="mb-1 block text-[11px] font-bold tracking-[0.08em] text-[#2563eb] uppercase">
          RESUMO
        </span>
        <h2 class="m-0 text-[17px] font-bold text-[#0f172a]">
          Estado geral da operação
        </h2>
      </div>

      <div class="grid grid-cols-1 overflow-hidden rounded-[14px] border border-[#e2e8f0] min-[961px]:grid-cols-[1.15fr_1fr]">
        <div class="flex items-center gap-[22px] border-b border-[#e2e8f0] px-[22px] py-5 min-[961px]:border-r min-[961px]:border-b-0">
          <div class="flex min-w-[72px] flex-col items-center">
            <strong class="text-[26px] leading-[1.1] font-bold text-[#0f172a]">
              {{ summaryStats.healthPercentage }}%
            </strong>
            <span class="mt-0.5 text-[11px] text-[#64748b]">Saúde geral</span>
          </div>

          <div>
            <strong class="mb-1 block text-[14.5px] font-bold text-[#0f172a]">
              {{
                summaryStats.anomalousMachines > 0
                  ? 'Requer atenção'
                  : 'Operação estável'
              }}
            </strong>
            <p class="m-0 text-[12.5px] leading-[1.4] text-[#64748b]">
              {{ summaryStats.operationalMachines }} de
              {{ summaryStats.totalMachines }} máquinas estão operacionais.
            </p>
          </div>
        </div>

        <div class="flex flex-col justify-center gap-[14px] px-[22px] py-[18px]">
          <div class="flex flex-col gap-1.5">
            <div class="flex items-center justify-between text-[12.5px]">
              <span class="inline-flex items-center gap-[7px] font-medium text-[#475569]">
                <span class="inline-block h-1.5 w-1.5 rounded-full bg-[#22c55e]"></span>
                Operacionais
              </span>
              <strong class="font-bold text-[#0f172a]">
                {{ summaryStats.operationalMachines }}
              </strong>
            </div>
            <div class="h-1 w-full overflow-hidden rounded-full bg-[#f1f5f9]">
              <div
                class="h-full rounded-full bg-[#22c55e] transition-[width] duration-200 ease-out"
                :style="{ width: operationalPercent + '%' }"
              ></div>
            </div>
          </div>

          <div class="flex flex-col gap-1.5">
            <div class="flex items-center justify-between text-[12.5px]">
              <span class="inline-flex items-center gap-[7px] font-medium text-[#475569]">
                <span class="inline-block h-1.5 w-1.5 rounded-full bg-[#ef4444]"></span>
                Com anomalia
              </span>
              <strong class="font-bold text-[#0f172a]">
                {{ summaryStats.anomalousMachines }}
              </strong>
            </div>
            <div class="h-1 w-full overflow-hidden rounded-full bg-[#f1f5f9]">
              <div
                class="h-full rounded-full bg-[#ef4444] transition-[width] duration-200 ease-out"
                :style="{ width: anomalousPercent + '%' }"
              ></div>
            </div>
          </div>
        </div>
      </div>

      <div class="flex flex-col gap-2.5">
        <article
          v-for="factory in factoriesWithStats"
          :key="factory.id"
          class="flex items-center gap-[14px] rounded-[12px] border border-[#e2e8f0] px-4 py-[14px] transition hover:border-[#cbd5e1] hover:bg-[#f8fafc]"
        >
          <div class="inline-flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[10px] bg-[#eff6ff] text-[#2563eb]">
            <Factory :size="18" />
          </div>

          <div class="flex flex-col gap-0.5">
            <strong class="text-[13.5px] font-bold text-[#0f172a]">
              {{ factory.name }}
            </strong>
            <span class="text-[12px] text-[#64748b]">{{ factory.location }}</span>
            <small
              class="mt-0.5 text-[11.5px] font-semibold"
              :class="factory.openAnomaliesCount > 0 ? 'text-[#ef4444]' : 'text-[#16a34a]'"
            >
              {{ formatFactoryAnomalyText(factory.openAnomaliesCount) }}
            </small>
          </div>
        </article>
      </div>
    </section>

    <section class="flex flex-col gap-[18px] rounded-[16px] border border-[#e2e8f0] bg-white px-6 py-[22px] shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
      <div>
        <span class="mb-1 block text-[11px] font-bold tracking-[0.08em] text-[#2563eb] uppercase">
          PRIORIDADE
        </span>
        <h2 class="m-0 text-[17px] font-bold text-[#0f172a]">
          Alertas recentes
        </h2>
      </div>

      <div v-if="visibleAnomalies.length > 0" class="flex flex-col gap-4">
        <article
          v-for="anomaly in visibleAnomalies"
          :key="anomaly.id"
          class="flex items-start gap-[14px] py-1"
        >
          <div class="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[#fef2f2] text-[#ef4444]">
            <Volume2 v-if="anomaly.type === 'noise'" :size="18" />
            <Thermometer v-else-if="anomaly.type === 'temperature'" :size="18" />
            <Flame v-else-if="anomaly.type === 'smoke'" :size="18" />
            <Droplets v-else :size="18" />
          </div>

          <div class="flex flex-col gap-0.5">
            <strong class="text-[13.5px] font-bold text-[#0f172a]">
              {{ anomaly.title }}
            </strong>
            <span class="text-[12px] text-[#64748b]">
              {{ anomaly.machine_name }} · {{ anomaly.machine_code }}
            </span>
            <div class="mt-[3px] flex items-center gap-[10px] text-[12px]">
              <strong class="font-bold text-[#0f172a]">
                {{ anomaly.registered_value }}
              </strong>
              <span v-if="anomaly.limit_label" class="font-semibold text-[#ef4444]">
                {{ anomaly.limit_label }}
              </span>
            </div>
          </div>
        </article>
      </div>

      <p v-else class="m-0 text-[13px] text-[#64748b]">
        Sem alertas recentes para a seleção atual.
      </p>
    </section>
  </div>
</template>

<script setup>
import { computed } from 'vue'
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

const {
  currentEnterprise,
  currentFactory,
  factoriesWithStats,
  visibleAnomalies,
  summaryStats,
} = useOperationsContext()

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
  const enterpriseName = currentEnterprise.value?.name || 'empresa'
  if (currentFactory.value) {
    return `Visão de ${currentFactory.value.name} em ${enterpriseName}.`
  }
  const count = summaryStats.value.totalFactories
  return `Visão de ${count} ${count === 1 ? 'fábrica' : 'fábricas'} em ${enterpriseName}.`
})

const operationalPercent = computed(() => {
  if (summaryStats.value.totalMachines === 0) return 0
  return Math.round(
    (summaryStats.value.operationalMachines /
      summaryStats.value.totalMachines) *
    100
  )
})

const anomalousPercent = computed(() => {
  if (summaryStats.value.totalMachines === 0) return 0
  return Math.round(
    (summaryStats.value.anomalousMachines / summaryStats.value.totalMachines) *
    100
  )
})

function formatFactoryAnomalyText(count) {
  if (count === 0) return 'Operacional'
  if (count === 1) return '1 anomalia'
  return `${count} anomalias`
}

function toggleNotifications() {
  // Ligação futura ao painel de notificações
}
</script>