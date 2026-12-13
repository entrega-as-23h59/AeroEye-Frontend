<template>
  <section class="flex w-full flex-col gap-6">
    <header class="flex items-start justify-between gap-4">
      <div>
        <span class="mb-1 block text-[11px] font-bold tracking-[0.08em] text-[#1d4ed8] uppercase">
          {{ headerEyebrow }}
        </span>
        <h1 class="m-0 text-[28px] font-bold tracking-[-0.02em] text-[#0f172a]">
          Gestão
        </h1>
        <p class="mt-1 mb-0 text-[13.5px] text-[#475569]">
          {{ headerSubtitle }}
        </p>
      </div>

      <button
        v-if="!isSuperAdmin"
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

    <div class="flex flex-wrap items-center gap-2 border-b border-[#cbd5e1] pb-3">
      <button
        v-for="tab in availableTabs"
        :key="tab.key"
        type="button"
        class="inline-flex h-9 cursor-pointer items-center gap-2 rounded-[10px] px-3.5 text-[12.5px] font-bold transition"
        :class="
          activeTab === tab.key
            ? 'bg-[#243247] text-white shadow-[0_1px_2px_rgba(15,23,42,0.12)]'
            : 'border border-[#cbd5e1] bg-white text-[#475569] hover:border-[#94a3b8] hover:bg-[#f8fafc] hover:text-[#0f172a]'
        "
        @click="activeTab = tab.key"
      >
        <component :is="tab.icon" :size="15" />
        <span>{{ tab.label }}</span>
      </button>
    </div>

    <EnterprisesTab v-if="activeTab === 'enterprises'" />
    <FactoriesTab v-else-if="activeTab === 'factories'" />
    <UsersTab v-else-if="activeTab === 'users'" />
  </section>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import {
  Bell,
  Briefcase,
  Factory,
  Users,
} from '@lucide/vue'
import { getSession } from '../../data/mockAuth'
import { useOperationsContext } from '../../composables/useOperationsContext'
import EnterprisesTab from './EnterprisesTab.vue'
import FactoriesTab from './FactoriesTab.vue'
import UsersTab from './UsersTab.vue'

const router = useRouter()

const {
  selectedEnterpriseId,
  currentEnterprise,
  currentFactory,
  enterpriseFactories,
  summaryStats,
} = useOperationsContext()

const currentSessionUser = computed(() => getSession()?.user || null)
const isSuperAdmin = computed(() => currentSessionUser.value?.role === 'super_admin')

const availableTabs = computed(() => {
  const tabs = [
    { key: 'enterprises', label: 'Empresas', icon: Briefcase },
  ]

  if (!isSuperAdmin.value) {
    tabs.push({ key: 'factories', label: 'Fábricas', icon: Factory })
  }

  tabs.push({ key: 'users', label: 'Utilizadores', icon: Users })
  return tabs
})

const activeTab = ref('enterprises')

watch(
  availableTabs,
  (tabs) => {
    if (!tabs.some((t) => t.key === activeTab.value)) {
      activeTab.value = tabs[0]?.key || 'enterprises'
    }
  },
  { immediate: true }
)

const headerEyebrow = computed(() => {
  if (isSuperAdmin.value) return 'ADMINISTRAÇÃO GLOBAL'
  if (currentFactory.value) return currentFactory.value.name.toUpperCase()
  return 'TODAS AS FÁBRICAS'
})

const headerSubtitle = computed(() => {
  if (isSuperAdmin.value) {
    return 'Gestão de empresas e contas de administrador.'
  }

  const isAllEnterprises = selectedEnterpriseId?.value === 'all'
  const enterpriseName = currentEnterprise.value?.name || 'empresa ativa'

  if (currentFactory.value) {
    return isAllEnterprises
      ? `Visão de ${currentFactory.value.name} em todas as empresas.`
      : `Visão de ${currentFactory.value.name} em ${enterpriseName}.`
  }

  const count = enterpriseFactories.value?.length || 0
  if (isAllEnterprises) {
    return `Visão de ${count} ${count === 1 ? 'fábrica' : 'fábricas'} em todas as empresas.`
  }
  return `Visão de ${count} ${count === 1 ? 'fábrica' : 'fábricas'} em ${enterpriseName}.`
})

function openAlerts() {
  router.push({ name: 'anomalies' })
}
</script>