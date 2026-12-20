<template>
  <section class="flex w-full flex-col gap-6">
    <header class="flex items-start justify-between gap-4">
      <div>
        <span class="mb-1 block text-[11px] font-bold tracking-[0.08em] text-[#1d4ed8] uppercase dark:text-blue-400">
          {{ headerEyebrow }}
        </span>
        <h1 class="m-0 text-[28px] font-bold tracking-[-0.02em] text-[#0f172a] dark:text-slate-100">
          {{ pageTitle }}
        </h1>
        <p class="mt-1 mb-0 text-[13.5px] text-[#475569] dark:text-slate-400">
          {{ headerSubtitle }}
        </p>
      </div>

      <NotificationBell />
    </header>

    <div class="flex flex-wrap items-center gap-3 border-b border-[#cbd5e1] pb-3.5 dark:border-slate-800">
      <button v-for="tab in availableTabs" :key="tab.key" type="button"
        class="inline-flex h-11 cursor-pointer items-center gap-2.5 rounded-[12px] px-5 text-[14px] font-bold transition"
        :class="activeTab === tab.key
            ? 'bg-[#243247] text-white shadow-[0_2px_6px_rgba(15,23,42,0.16)] dark:bg-blue-600 dark:shadow-[0_2px_8px_rgba(37,99,235,0.28)]'
            : 'border border-[#cbd5e1] bg-white text-[#475569] hover:border-[#94a3b8] hover:bg-[#f8fafc] hover:text-[#0f172a] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:border-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-100'
          " @click="activeTab = tab.key">
        <component :is="tab.icon" :size="17" />
        <span>{{ tab.label }}</span>
      </button>
    </div>

    <EnterprisesTab
      v-if="activeTab === 'enterprises'"
      :current-user="currentSessionUser"
      @updated="handleUpdated"
    />
    <FactoriesTab v-else-if="activeTab === 'factories'" />
    <UsersTab v-else-if="activeTab === 'users'" />
  </section>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import {
  Briefcase,
  Factory,
  Users,
} from '@lucide/vue'
import { getSession } from '../../services/auth'
import { useOperationsContext } from '../../composables/useOperationsContext'
import EnterprisesTab from './EnterprisesTab.vue'
import FactoriesTab from './FactoriesTab.vue'
import UsersTab from './UsersTab.vue'
import NotificationBell from '../../components/NotificationBell.vue'

const operationsContext = useOperationsContext()
const {
  selectedEnterpriseId,
  currentEnterprise,
  currentFactory,
  enterpriseFactories,
} = operationsContext

const currentSessionUser = computed(() => getSession()?.user || null)
const isSuperAdmin = computed(() => currentSessionUser.value?.role === 'super_admin')

function handleUpdated() {
  if (typeof operationsContext.refreshSummary === 'function') {
    operationsContext.refreshSummary()
  }
}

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

const pageTitle = computed(() => {
  const currentTab = availableTabs.value.find((t) => t.key === activeTab.value)
  return currentTab ? `Gestão - ${currentTab.label}` : 'Gestão'
})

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
</script>