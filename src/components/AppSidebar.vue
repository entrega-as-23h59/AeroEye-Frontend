<template>
  <aside
    class="sticky top-0 box-border flex h-screen w-[260px] min-w-[260px] flex-col justify-between border-r border-[#3b4d68] px-4 pt-5 pb-4 text-[#f8fafc]"
    :style="{ backgroundColor: 'var(--sidebar-bg, #243247)' }"
  >
    <div class="flex flex-col gap-5">
      <div class="flex items-center gap-[10px] px-1.5 py-0.5">
        <div class="flex h-[22px] items-end gap-1" aria-hidden="true">
          <span class="h-[15px] w-[5px] -rotate-12 rounded-full bg-[#38bdf8]"></span>
          <span class="h-[21px] w-[5px] -rotate-12 rounded-full bg-[#60a5fa]"></span>
          <span class="h-[17px] w-[5px] -rotate-12 rounded-full bg-[#818cf8]"></span>
        </div>
        <span class="text-[19px] font-bold tracking-[-0.02em] text-white">AeroEye</span>
      </div>

      <div class="flex flex-col gap-[10px] rounded-[14px] border border-[rgba(226,232,240,0.16)] bg-[#2f4059] p-3">
        <div class="relative flex flex-col gap-1.5">
          <span class="pl-0.5 text-[10px] font-bold tracking-[0.08em] text-[#cbd5e1]">
            EMPRESA
          </span>
          <div class="box-border flex w-full items-center gap-[10px] p-1.5 text-left">
            <span class="inline-flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[8px] bg-[rgba(129,140,248,0.22)] text-[#c7d2fe]">
              <Briefcase :size="15" />
            </span>
            <span class="flex min-w-0 flex-1 flex-col">
              <strong class="truncate text-[12.5px] font-semibold text-white">
                {{ currentEnterprise?.name }}
              </strong>
              <small class="truncate text-[11px] text-[#cbd5e1]">
                {{ currentEnterprise?.code }}
              </small>
            </span>
          </div>
        </div>

        <div class="h-px bg-[rgba(226,232,240,0.14)]"></div>

        <div ref="factoryDropdownRef" class="relative flex flex-col gap-1.5">
          <span class="pl-0.5 text-[10px] font-bold tracking-[0.08em] text-[#cbd5e1]">
            FÁBRICA
          </span>
          <button
            type="button"
            class="flex w-full cursor-pointer items-center gap-[10px] rounded-[10px] border border-transparent bg-transparent p-1.5 text-left text-white transition-[background,border-color] duration-150 hover:border-[rgba(226,232,240,0.2)] hover:bg-[rgba(255,255,255,0.07)]"
            @click="toggleFactoryMenu"
          >
            <span class="inline-flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[8px] bg-[rgba(45,212,191,0.2)] text-[#5eead4]">
              <Factory :size="15" />
            </span>
            <span class="flex min-w-0 flex-1 flex-col">
              <strong class="truncate text-[12.5px] font-semibold text-white">
                {{ currentFactory ? currentFactory.name : 'Todas as fábricas' }}
              </strong>
              <small class="truncate text-[11px] text-[#cbd5e1]">
                {{ factorySubtitle }}
              </small>
            </span>
            <ChevronDown
              :size="15"
              class="shrink-0 text-[#cbd5e1] transition-transform duration-150"
              :class="{ 'rotate-180': isFactoryOpen }"
            />
          </button>

          <div
            v-if="isFactoryOpen"
            class="absolute top-[calc(100%+4px)] right-0 left-0 z-30 flex flex-col gap-0.5 rounded-[10px] border border-[rgba(226,232,240,0.22)] bg-[#354863] p-1 shadow-[0_12px_24px_rgba(15,23,42,0.32)]"
          >
            <button
              type="button"
              class="flex w-full cursor-pointer flex-col rounded-[7px] border-0 px-[9px] py-[7px] text-left text-white hover:bg-[rgba(255,255,255,0.09)]"
              :class="selectedFactoryId === 'all' ? 'bg-[rgba(37,99,235,0.4)]' : 'bg-transparent'"
              @click="handleSelectFactory('all')"
            >
              <span class="text-[12px] font-semibold">Todas as fábricas</span>
              <span class="text-[10.5px] text-[#e2e8f0]">
                {{ enterpriseFactories.length }} unidades
              </span>
            </button>

            <button
              v-for="factory in enterpriseFactories"
              :key="factory.id"
              type="button"
              class="flex w-full cursor-pointer flex-col rounded-[7px] border-0 px-[9px] py-[7px] text-left text-white hover:bg-[rgba(255,255,255,0.09)]"
              :class="selectedFactoryId === factory.id ? 'bg-[rgba(37,99,235,0.4)]' : 'bg-transparent'"
              @click="handleSelectFactory(factory.id)"
            >
              <span class="text-[12px] font-semibold">{{ factory.name }}</span>
              <span class="text-[10.5px] text-[#e2e8f0]">{{ factory.location }}</span>
            </button>
          </div>
        </div>
      </div>

      <div class="flex flex-col gap-2">
        <span class="px-[10px] text-[10.5px] font-bold tracking-[0.08em] text-[#cbd5e1]">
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
                ? 'bg-gradient-to-r from-[#1d4ed8] to-[#2563eb] font-semibold text-white shadow-[0_6px_16px_rgba(37,99,235,0.32)]'
                : 'font-medium text-[#e2e8f0] hover:bg-[rgba(255,255,255,0.08)] hover:text-white'
            "
          >
            <component :is="item.icon" :size="17" />
            <span class="flex-1">{{ item.label }}</span>
            <span
              v-if="item.badge && summaryStats.openAnomalies > 0"
              class="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[rgba(226,232,240,0.22)] px-1.5 text-[11px] font-bold text-white"
            >
              {{ summaryStats.openAnomalies }}
            </span>
          </router-link>
        </nav>
      </div>
    </div>

    <div class="flex items-center justify-between gap-[10px] border-t border-[rgba(226,232,240,0.16)] pt-[14px]">
      <div class="flex min-w-0 items-center gap-[10px]">
        <div
          class="inline-flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full text-[12px] font-bold text-white"
          :style="{ backgroundColor: 'var(--sidebar-active, #2563eb)' }"
        >
          {{ userInitials }}
        </div>
        <div class="flex min-w-0 flex-col">
          <strong class="truncate text-[13px] font-semibold text-white">
            {{ displayName }}
          </strong>
          <span class="text-[11px] text-[#cbd5e1]">{{ roleLabel }}</span>
        </div>
      </div>

      <button
        type="button"
        title="Terminar sessão"
        class="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] border-0 bg-transparent text-[#e2e8f0] transition-[background,color] duration-150 hover:bg-[rgba(239,68,68,0.2)] hover:text-[#fecaca]"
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
    label: 'Visão Geral',
    to: { name: 'dashboard' },
    icon: LayoutGrid,
  },
  {
    name: 'drones',
    label: 'Drones',
    to: { name: 'drones' },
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
    to: { name: 'anomalies' },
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