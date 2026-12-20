<template>
  <aside
    class="relative sticky top-0 box-border flex h-screen w-[260px] min-w-[260px] flex-col justify-between border-r border-[#3b4d68] px-4 pt-5 pb-4 text-[#f8fafc] transition-colors duration-200 dark:border-slate-800"
    :style="{ backgroundColor: 'var(--sidebar-bg, #243247)' }"
  >
    <button
      type="button"
      :title="isDark ? 'Mudar para modo claro' : 'Mudar para modo escuro'"
      :aria-label="isDark ? 'Mudar para modo claro' : 'Mudar para modo escuro'"
      class="absolute top-3 right-3 z-10 inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[8px] border border-[rgba(226,232,240,0.14)] bg-[rgba(255,255,255,0.04)] text-[#cbd5e1] transition hover:border-[rgba(226,232,240,0.28)] hover:bg-[rgba(255,255,255,0.1)] hover:text-white dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
      @click="toggleTheme"
    >
      <Sun v-if="isDark" :size="14" class="text-amber-300" />
      <Moon v-else :size="14" />
    </button>

    <div class="flex flex-col gap-5">
      <div class="flex items-center justify-center px-1 py-1">
        <img
          :src="logoAeroEye"
          alt="AeroEye"
          class="h-24 w-auto max-w-full shrink-0 object-contain"
        />
      </div>

      <div
        v-if="!isSuperAdmin"
        class="flex flex-col gap-[10px] rounded-[14px] border border-[rgba(226,232,240,0.16)] bg-[#2f4059] p-3 transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900/85"
      >
        <div class="relative flex flex-col gap-1.5">
          <span class="pl-0.5 text-[10px] font-bold tracking-[0.08em] text-[#cbd5e1]">
            EMPRESA
          </span>

          <div class="box-border flex w-full items-center gap-[10px] p-1.5 text-left">
            <span
              class="inline-flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[8px] bg-[rgba(129,140,248,0.22)] text-[#c7d2fe]"
            >
              <Briefcase :size="15" />
            </span>
            <span class="flex min-w-0 flex-1 flex-col">
              <strong class="truncate text-[12.5px] font-semibold text-white">
                {{ currentEnterprise?.name || 'Sem empresa' }}
              </strong>
              <small v-if="currentEnterprise?.code" class="truncate text-[11px] text-[#cbd5e1]">
                {{ currentEnterprise.code }}
              </small>
            </span>
          </div>
        </div>

        <div class="h-px bg-[rgba(226,232,240,0.14)] dark:bg-slate-800"></div>

        <div ref="factoryDropdownRef" class="relative flex flex-col gap-1.5">
          <span class="pl-0.5 text-[10px] font-bold tracking-[0.08em] text-[#cbd5e1]">
            FÁBRICA
          </span>

          <button
            type="button"
            :aria-expanded="isFactoryOpen"
            class="flex w-full items-center gap-[10px] rounded-[10px] border border-transparent bg-transparent p-1.5 text-left text-white transition-[background,border-color] duration-150"
            :class="isSingleFactory ? 'cursor-default' : 'cursor-pointer hover:border-[rgba(226,232,240,0.2)] hover:bg-[rgba(255,255,255,0.07)]'"
            @click="toggleFactoryMenu"
          >
            <span
              class="inline-flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[8px] bg-[rgba(45,212,191,0.2)] text-[#5eead4]"
            >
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
              v-if="!isSingleFactory"
              :size="15"
              class="shrink-0 text-[#cbd5e1] transition-transform duration-150"
              :class="{ 'rotate-180': isFactoryOpen }"
            />
          </button>

          <div
            v-if="isFactoryOpen && !isSingleFactory"
            class="absolute top-[calc(100%+4px)] right-0 left-0 z-30 flex flex-col gap-0.5 rounded-[10px] border border-[rgba(226,232,240,0.22)] bg-[#354863] p-1 shadow-[0_12px_24px_rgba(15,23,42,0.32)] dark:border-slate-700 dark:bg-slate-800"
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
            v-for="item in visibleNavItems"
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
              v-if="item.badge && anomaliesBadgeCount > 0"
              class="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[rgba(226,232,240,0.22)] px-1.5 text-[11px] font-bold text-white"
            >
              {{ anomaliesBadgeCount }}
            </span>
          </router-link>
        </nav>
      </div>
    </div>

    <div class="flex items-center justify-between gap-[10px] border-t border-[rgba(226,232,240,0.16)] pt-[12px] dark:border-slate-800">
      <router-link
        :to="{ name: 'profile' }"
        class="flex min-w-0 flex-1 items-center gap-[10px] rounded-[10px] p-1 text-white no-underline transition-[background] duration-150 hover:bg-[rgba(255,255,255,0.08)]"
      >
        <img
          v-if="userPhotoUrl && !photoLoadError"
          :src="userPhotoUrl"
          :alt="displayName"
          class="h-[34px] w-[34px] shrink-0 rounded-full border border-[rgba(226,232,240,0.25)] object-cover"
          @error="photoLoadError = true"
        />
        <div
          v-else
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
      </router-link>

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
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  AlertTriangle,
  Briefcase,
  ChevronDown,
  Drone,
  Factory,
  LayoutGrid,
  LogOut,
  Moon,
  Sun,
} from '@lucide/vue'
import { getSession, isMockAuthEnabled, logout } from '../services/auth'
import { MOCK_USERS } from '../data/mockDb'
import {
  resetOperationsContext,
  useOperationsContext,
} from '../composables/useOperationsContext'
import logoAeroEye from '../assets/aeroeye_logo.png'
import { resetNotificationsState } from '../composables/useNotifications'
import { useTheme } from '../composables/useTheme'

const route = useRoute()
const router = useRouter()
const { isDark, toggleTheme } = useTheme()

const {
  currentEnterprise,
  enterpriseFactories,
  isSingleFactory,
  currentFactory,
  selectedFactoryId,
  summaryStats,
  setFactory,
} = useOperationsContext()

const isFactoryOpen = ref(false)
const factoryDropdownRef = ref(null)
const photoLoadError = ref(false)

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
    to: { name: 'management' },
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

const sessionUser = ref(getSession()?.user || null)

function syncSessionUser() {
  const rawUser = getSession()?.user || null
  if (!rawUser) {
    sessionUser.value = null
    return
  }

  if (isMockAuthEnabled()) {
    const dbUser = MOCK_USERS.find(
      (u) => Number(u.id) === Number(rawUser.id) && u.deleted_at == null
    )
    sessionUser.value = dbUser ? { ...rawUser, ...dbUser } : rawUser
    return
  }

  sessionUser.value = rawUser
}

const isSuperAdmin = computed(() => sessionUser.value?.role === 'super_admin')
const canAccessManagement = computed(() =>
  ['admin', 'manager'].includes(sessionUser.value?.role)
)

const visibleNavItems = computed(() => {
  if (isSuperAdmin.value) {
    return navItems.filter((item) => item.name === 'management')
  }
  return navItems.filter(
    (item) => item.name !== 'management' || canAccessManagement.value
  )
})

const anomaliesBadgeCount = computed(() => {
  return summaryStats?.value?.openAnomalies ?? 0
})

const displayName = computed(() => {
  return sessionUser.value?.name || 'Utilizador'
})

const userPhotoUrl = computed(() => {
  const rawPath =
    sessionUser.value?.photo_path ||
    sessionUser.value?.photo_url ||
    sessionUser.value?.avatar ||
    ''
  const path = String(rawPath).trim()
  if (!path) return ''
  if (
    path.startsWith('http://') ||
    path.startsWith('https://') ||
    path.startsWith('data:') ||
    path.startsWith('blob:') ||
    path.startsWith('/')
  ) {
    return path
  }
  return `/${path.replace(/^\.?\//, '')}`
})

watch(userPhotoUrl, () => {
  photoLoadError.value = false
})

const roleLabel = computed(() => {
  const role = sessionUser.value?.role
  return (role && roleTranslations[role]) || ''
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
  if (isSuperAdmin.value || isSingleFactory.value) return
  isFactoryOpen.value = !isFactoryOpen.value
}

function handleSelectFactory(id) {
  if (isSuperAdmin.value) return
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

function handleKeyDown(event) {
  if (event.key === 'Escape') {
    isFactoryOpen.value = false
  }
}

async function handleLogout() {
  await logout()
  resetOperationsContext()
  resetNotificationsState()
  await router.push({ name: 'login' })
}

watch(
  () => route.name,
  () => {
    syncSessionUser()
  },
  { immediate: true }
)

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
  document.addEventListener('keydown', handleKeyDown)
  window.addEventListener('aeroeye:profile-updated', syncSessionUser)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleClickOutside)
  document.removeEventListener('keydown', handleKeyDown)
  window.removeEventListener('aeroeye:profile-updated', syncSessionUser)
})
</script>