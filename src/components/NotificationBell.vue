<template>
  <template v-if="canShowBell">
    <button
      type="button"
      class="group relative inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-[12px] border border-[#cbd5e1] bg-white text-[#1e293b] shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors duration-200 hover:border-[#ef4444] hover:bg-[#fef2f2] hover:text-[#ef4444] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-red-500/70 dark:hover:bg-red-950/40 dark:hover:text-red-400"
      title="Notificações"
      @click="isModalOpen = true"
    >
      <span
        v-if="hasUnseenAnomaly"
        class="pointer-events-none absolute -inset-1 animate-ping rounded-[14px] border-2 border-[#ef4444] bg-[#ef4444]/30 opacity-90"
      ></span>

      <span
        v-if="hasUnseenAnomaly"
        class="pointer-events-none absolute -inset-0.5 rounded-[13px] shadow-[0_0_12px_rgba(239,68,68,0.6)]"
      ></span>

      <Bell :size="18" />

      <span
        v-if="totalOpenCount > 0"
        class="absolute top-[9px] right-[10px] h-[7px] w-[7px] rounded-full border-[1.5px] border-white bg-[#ef4444] dark:border-slate-900"
      ></span>
    </button>

    <div
      v-if="isModalOpen"
      class="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(15,23,42,0.48)] p-4 dark:bg-slate-950/75"
      @click.self="isModalOpen = false"
    >
      <div class="w-full max-w-[500px] overflow-hidden rounded-[16px] border border-[#cbd5e1] bg-white shadow-[0_20px_40px_rgba(15,23,42,0.2)] dark:border-slate-800 dark:bg-slate-900">
        <div class="flex items-center justify-between gap-3 border-b border-[#e2e8f0] px-5 py-3.5 dark:border-slate-800">
          <div>
            <span class="block text-[10.5px] font-bold tracking-[0.08em] text-[#1d4ed8] uppercase dark:text-blue-400">
              NOTIFICAÇÕES
            </span>
            <h2 class="m-0 text-[16px] font-bold text-[#0f172a] dark:text-slate-100">
              Anomalias ({{ totalOpenCount }})
            </h2>
          </div>

          <button
            type="button"
            aria-label="Fechar"
            class="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] border border-[#cbd5e1] bg-white text-[#475569] hover:bg-[#f8fafc] hover:text-[#0f172a] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white"
            @click="isModalOpen = false"
          >
            <X :size="16" />
          </button>
        </div>

        <div class="max-h-[65vh] overflow-y-auto p-3">
          <div
            v-if="alertsList.length > 0"
            class="flex flex-col gap-2"
          >
            <button
              v-for="anomaly in alertsList"
              :key="anomaly.id"
              type="button"
              class="flex w-full cursor-pointer flex-col items-start gap-0.5 rounded-[12px] border border-[#e2e8f0] bg-white px-3.5 py-2.5 text-left transition hover:border-[#94a3b8] hover:bg-[#f8fafc] dark:border-slate-800 dark:bg-slate-900/70 dark:hover:border-slate-600 dark:hover:bg-slate-800"
              @click="handleSelectAnomaly(anomaly)"
            >
              <div class="flex w-full items-center justify-between gap-2">
                <strong class="text-[13px] font-bold text-[#0f172a] dark:text-slate-100">
                  {{ anomaly.title || 'Anomalia detetada' }}
                </strong>
                <span class="text-[11px] font-semibold text-[#dc2626] dark:text-red-400">
                  {{ anomaly.registered_value || 'Alerta' }}
                </span>
              </div>
              <span class="text-[12px] text-[#475569] dark:text-slate-400">
                {{ anomaly.machine_name || anomaly.machine_location }} · {{ anomaly.machine_code }}
              </span>
            </button>
          </div>

          <p
            v-else
            class="m-0 px-2 py-6 text-center text-[13px] text-[#475569] dark:text-slate-400"
          >
            Sem novas notificações.
          </p>
        </div>

        <div class="flex items-center justify-between gap-2 border-t border-[#e2e8f0] bg-[#f8fafc] px-4 py-2.5 dark:border-slate-800 dark:bg-slate-950/60">
          <button
            v-if="alertsList.length > 0"
            type="button"
            class="cursor-pointer rounded-[8px] border border-transparent bg-transparent px-2.5 py-1.5 text-[12px] font-semibold text-[#475569] hover:bg-[#e2e8f0]/60 hover:text-[#0f172a] dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            @click="handleMarkAllSeen"
          >
            Limpar notificações
          </button>
          <span v-else></span>

          <button
            type="button"
            class="cursor-pointer rounded-[8px] border border-[#cbd5e1] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#1e293b] hover:border-[#94a3b8] hover:bg-[#f1f5f9] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-700"
            @click="handleViewAll"
          >
            Ver todas as anomalias
          </button>
        </div>
      </div>
    </div>
  </template>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { Bell, X } from '@lucide/vue'
import { useNotifications } from '../composables/useNotifications'

const isModalOpen = ref(false)

const {
  canShowBell,
  totalOpenCount,
  hasUnseenAnomaly,
  alertsList,
  markAnomalyAsSeen,
  goToAnomalies,
} = useNotifications()

function handleSelectAnomaly(anomaly) {
  isModalOpen.value = false
  goToAnomalies(anomaly)
}

function handleMarkAllSeen() {
  for (const anomaly of alertsList.value) {
    if (anomaly?.id != null) {
      markAnomalyAsSeen(anomaly.id)
    }
  }
}

function handleViewAll() {
  isModalOpen.value = false
  goToAnomalies(null)
}

function handleKeyDown(event) {
  if (event.key === 'Escape' && isModalOpen.value) {
    isModalOpen.value = false
  }
}

onMounted(() => {
  document.addEventListener('keydown', handleKeyDown)
})

onBeforeUnmount(() => {
  document.removeEventListener('keydown', handleKeyDown)
})
</script>
