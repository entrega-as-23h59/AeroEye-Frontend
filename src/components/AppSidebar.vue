<template>
  <aside class="sticky top-0 box-border flex h-screen w-[260px] min-w-[260px] flex-col justify-between border-r border-[rgba(148,163,184,0.12)] bg-[#0d1526] px-4 pt-5 pb-4 text-[#f8fafc]">
    <div class="flex flex-col gap-5">
      <div class="flex items-center gap-[10px] px-1.5 py-0.5">
        <div class="flex h-[22px] items-end gap-1" aria-hidden="true">
          <span class="h-[15px] w-[5px] -rotate-12 rounded-full bg-[#38bdf8]"></span>
          <span class="h-[21px] w-[5px] -rotate-12 rounded-full bg-[#3b82f6]"></span>
          <span class="h-[17px] w-[5px] -rotate-12 rounded-full bg-[#6366f1]"></span>
        </div>
        <span class="text-[19px] font-bold tracking-[-0.02em] text-white">AeroEye</span>
      </div>

      <div class="flex flex-col gap-[10px] rounded-[14px] border border-[rgba(148,163,184,0.14)] bg-[#131e36] p-3">
        <div class="relative flex flex-col gap-1.5">
          <span class="pl-0.5 text-[10px] font-bold tracking-[0.08em] text-[#64748b]">
            EMPRESA
          </span>
          <div class="box-border flex w-full items-center gap-[10px] p-1.5 text-left">
            <span class="inline-flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[8px] bg-[rgba(99,102,241,0.18)] text-[#818cf8]">
              <Briefcase :size="15" />
            </span>
            <span class="flex min-w-0 flex-1 flex-col">
              <strong class="truncate text-[12.5px] font-semibold text-[#f1f5f9]">
                {{ currentEnterprise?.name }}
              </strong>
              <small class="truncate text-[11px] text-[#64748b]">
                {{ currentEnterprise?.code }}
              </small>
            </span>
          </div>
        </div>

        <div class="h-px bg-[rgba(148,163,184,0.12)]"></div>

        <div ref="factoryDropdownRef" class="relative flex flex-col gap-1.5">
          <span class="pl-0.5 text-[10px] font-bold tracking-[0.08em] text-[#64748b]">
            FÁBRICA
          </span>
          <button
            type="button"
            class="flex w-full cursor-pointer items-center gap-[10px] rounded-[10px] border border-transparent bg-transparent p-1.5 text-left text-[#f8fafc] transition-[background,border-color] duration-150 hover:border-[rgba(148,163,184,0.15)] hover:bg-[rgba(255,255,255,0.04)]"
            @click="toggleFactoryMenu"
          >
            <span class="inline-flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[8px] bg-[rgba(20,184,166,0.18)] text-[#2dd4bf]">
              <Factory :size="15" />
            </span>
            <span class="flex min-w-0 flex-1 flex-col">
              <strong class="truncate text-[12.5px] font-semibold text-[#f1f5f9]">
                {{ currentFactory ? currentFactory.name : 'Todas as fábricas' }}
              </strong>
              <small class="truncate text-[11px] text-[#64748b]">
                {{ factorySubtitle }}
              </small>
            </span>
            <ChevronDown
              :size="15"
              class="shrink-0 text-[#64748b] transition-transform duration-150"
              :class="{ 'rotate-180': isFactoryOpen }"
            />
          </button>

          <div
            v-if="isFactoryOpen"
            class="absolute top-[calc(100%+4px)] right-0 left-0 z-30 flex flex-col gap-0.5 rounded-[10px] border border-[rgba(148,163,184,0.2)] bg-[#182542] p-1 shadow-[0_12px_24px_rgba(2,6,23,0.45)]"
          >
            <button
              type="button"
              class="flex w-full cursor-pointer flex-col rounded-[7px] border-0 px-[9px] py-[7px] text-left text-[#e2e8f0] hover:bg-[rgba(255,255,255,0.06)]"
              :class="selectedFactoryId === 'all' ? 'bg-[rgba(37,99,235,0.25)]' : 'bg-transparent'"
              @click="handleSelectFactory('all')"
            >
              <span class="text-[12px] font-semibold">Todas as fábricas</span>
              <span class="text-[10.5px] text-[#94a3b8]">
                {{ enterpriseFactories.length }} unidades
              </span>
            </button>

            <button
              v-for="factory in enterpriseFactories"
              :key="factory.id"
              type="button"
              class="flex w-full cursor-pointer flex-col rounded-[7px] border-0 px-[9px] py-[7px] text-left text-[#e2e8f0] hover:bg-[rgba(255,255,255,0.06)]"
              :class="selectedFactoryId === factory.id ? 'bg-[rgba(37,99,235,0.25)]' : 'bg-transparent'"
              @click="handleSelectFactory(factory.id)"
            >
              <span class="text-[12px] font-semibold">{{ factory.name }}</span>
              <span class="text-[10.5px] text-[#94a3b8]">{{ factory.location }}</span>
            </button>
          </div>
        </div>
      </div>

      <div class="flex flex-col gap-2">
        <span class="px-[10px] text-[10.5px] font-bold tracking-[0.08em] text-[#64748b]">
          OPERAÇÕES
        </span>

        <nav class="flex flex-col gap-1">
          <router-link
            v-for="item in navItems"
            :key="item.name"
            :to="item.to"
            class="flex items-center gap-[11px] rounded-[10px] px-3 py-[10px] text-[13.5px] no-underline transition-[background,color] duration-150"
            :class="
              route.name === item.name
                ? 'bg-gradient-to-r from-[#1d4ed8] to-[#2563eb] font-semibold text-white shadow-[0_6px_16px_rgba(37,99,235,0.3)]'
                : 'font-medium text-[#94a3b8] hover:bg-[rgba(255,255,255,0.05)] hover:text-[#e2e8f0]'
            "
          >
            <component :is="item.icon" :size="17" />
            <span class="flex-1">{{ item.label }}</span>
            <span
              v-if="item.badge && summaryStats.openAnomalies > 0"
              class="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[rgba(148,163,184,0.2)] px-1.5 text-[11px] font-bold text-[#e2e8f0]"
            >
              {{ summaryStats.openAnomalies }}
            </span>
          </router-link>
        </nav>
      </div>
    </div>

    <div class="flex items-center justify-between gap-[10px] border-t border-[rgba(148,163,184,0.12)] pt-[14px]">
      <div class="flex min-w-0 items-center gap-[10px]">
        <div class="inline-flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full bg-[#2563eb] text-[12px] font-bold text-white">
          {{ userInitials }}
        </div>
        <div class="flex min-w-0 flex-col">
          <strong class="truncate text-[13px] font-semibold text-[#f8fafc]">
            {{ displayName }}
          </strong>
          <span class="text-[11px] text-[#64748b]">{{ roleLabel }}</span>
        </div>
      </div>

      <button
        type="button"
        title="Terminar sessão"
        class="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] border-0 bg-transparent text-[#94a3b8] transition-[background,color] duration-150 hover:bg-[rgba(239,68,68,0.14)] hover:text-[#f87171]"
        @click="handleLogout"
      >
        <LogOut :size="16" />
      </button>
    </div>
  </aside>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  AlertTriangle,
  Briefcase,
  ChevronDown,
  Drone,
  Factory,
  LayoutGrid,
  LogOut,
} from '@lucide/vue'
import { getSession, logout } from '../data/mockAuth'
import {
  resetOperationsContext,
  useOperationsContext,
} from '../composables/useOperationsContext'

const route = useRoute()
const router = useRouter()

const {
  currentEnterprise,
  enterpriseFactories,
  currentFactory,
  selectedFactoryId,
  summaryStats,
  setFactory,
} = useOperationsContext()

const isFactoryOpen = ref(false)
const factoryDropdownRef = ref(null)

const navItems = [
  {
    name: 'dashboard',
    label: 'Visão geral',
    to: { name: 'dashboard' },
    icon: LayoutGrid,
  },
  {
    name: 'drones',
    label: 'Drone',
    to: { name: 'dashboard' },
    icon: Drone,
  },
  {
    name: 'machines',
    label: 'Máquinas',
    to: { name: 'machines' },
    icon: Factory,
  },
  {
    name: 'anomalies',
    label: 'Anomalias',
    to: { name: 'dashboard' },
    icon: AlertTriangle,
    badge: true,
  },
  {
    name: 'management',
    label: 'Gestão',
    to: { name: 'dashboard' },
    icon: Briefcase,
  },
]

const roleTranslations = {
  super_admin: 'Super Admin',
  admin: 'Administrador',
  manager: 'Gestor',
  operator: 'Operador',
  technician: 'Técnico',
}

const sessionUser = computed(() => getSession()?.user || null)

const displayName = computed(() => {
  return sessionUser.value?.name || 'Utilizador'
})

const roleLabel = computed(() => {
  const role = sessionUser.value?.role || 'manager'
  return roleTranslations[role] || 'Gestor'
})

const userInitials = computed(() => {
  const parts = displayName.value.trim().split(/\s+/)
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
})

const factorySubtitle = computed(() => {
  if (currentFactory.value) {
    return `${currentFactory.value.location} · ${currentFactory.value.code}`
  }
  const count = enterpriseFactories.value.length
  return `${count} ${count === 1 ? 'unidade' : 'unidades'}`
})

function toggleFactoryMenu() {
  isFactoryOpen.value = !isFactoryOpen.value
}

function handleSelectFactory(id) {
  setFactory(id)
  isFactoryOpen.value = false
}

function handleClickOutside(event) {
  if (
    factoryDropdownRef.value &&
    !factoryDropdownRef.value.contains(event.target)
  ) {
    isFactoryOpen.value = false
  }
}

function handleLogout() {
  logout()
  resetOperationsContext()
  router.push({ name: 'login' })
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>