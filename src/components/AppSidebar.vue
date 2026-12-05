<template>
  <aside class="sidebar">
    <div class="sidebar-top">
      <div class="brand">
        <div class="brand-bars" aria-hidden="true">
          <span class="bar bar-1"></span>
          <span class="bar bar-2"></span>
          <span class="bar bar-3"></span>
        </div>
        <span class="brand-name">AeroEye</span>
      </div>

      <div class="context-box">
        <div class="context-item">
          <span class="context-label">EMPRESA</span>
          <div class="context-static">
            <span class="context-icon enterprise-icon">
              <Briefcase :size="15" />
            </span>
            <span class="context-text">
              <strong>{{ currentEnterprise?.name }}</strong>
              <small>{{ currentEnterprise?.code }}</small>
            </span>
          </div>
        </div>

        <div class="context-divider"></div>

        <div class="context-item" ref="factoryDropdownRef">
          <span class="context-label">FÁBRICA</span>
          <button
            type="button"
            class="context-trigger"
            @click="toggleFactoryMenu"
          >
            <span class="context-icon factory-icon">
              <Factory :size="15" />
            </span>
            <span class="context-text">
              <strong>{{
                currentFactory ? currentFactory.name : 'Todas as fábricas'
              }}</strong>
              <small>{{ factorySubtitle }}</small>
            </span>
            <ChevronDown
              :size="15"
              class="chevron"
              :class="{ open: isFactoryOpen }"
            />
          </button>

          <div v-if="isFactoryOpen" class="dropdown-menu">
            <button
              type="button"
              class="dropdown-option"
              :class="{ active: selectedFactoryId === 'all' }"
              @click="handleSelectFactory('all')"
            >
              <span class="option-title">Todas as fábricas</span>
              <span class="option-sub"
                >{{ enterpriseFactories.length }} unidades</span
              >
            </button>

            <button
              v-for="factory in enterpriseFactories"
              :key="factory.id"
              type="button"
              class="dropdown-option"
              :class="{ active: selectedFactoryId === factory.id }"
              @click="handleSelectFactory(factory.id)"
            >
              <span class="option-title">{{ factory.name }}</span>
              <span class="option-sub">{{ factory.location }}</span>
            </button>
          </div>
        </div>
      </div>

      <div class="nav-section">
        <span class="nav-heading">OPERAÇÕES</span>

        <nav class="nav-list">
          <router-link
            v-for="item in navItems"
            :key="item.name"
            :to="item.to"
            class="nav-item"
            :class="{ active: route.name === item.name }"
          >
            <component :is="item.icon" :size="17" class="nav-icon" />
            <span class="nav-label">{{ item.label }}</span>
            <span
              v-if="item.badge && summaryStats.openAnomalies > 0"
              class="nav-badge"
            >
              {{ summaryStats.openAnomalies }}
            </span>
          </router-link>
        </nav>
      </div>
    </div>

    <div class="sidebar-footer">
      <div class="user-info">
        <div class="user-avatar">{{ userInitials }}</div>
        <div class="user-meta">
          <strong>{{ displayName }}</strong>
          <span>{{ roleLabel }}</span>
        </div>
      </div>

      <button
        type="button"
        class="logout-btn"
        title="Terminar sessão"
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
    to: { name: 'dashboard' },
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

<style scoped>
.sidebar {
  width: 260px;
  min-width: 260px;
  height: 100vh;
  position: sticky;
  top: 0;
  background: #0d1526;
  color: #f8fafc;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 20px 16px 16px;
  box-sizing: border-box;
  border-right: 1px solid rgba(148, 163, 184, 0.12);
}

.sidebar-top {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 2px 6px;
}

.brand-bars {
  display: flex;
  align-items: flex-end;
  gap: 4px;
  height: 22px;
}

.bar {
  width: 5px;
  border-radius: 999px;
  transform: rotate(-12deg);
}

.bar-1 {
  height: 15px;
  background: #38bdf8;
}

.bar-2 {
  height: 21px;
  background: #3b82f6;
}

.bar-3 {
  height: 17px;
  background: #6366f1;
}

.brand-name {
  font-size: 19px;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: #ffffff;
}

.context-box {
  background: #131e36;
  border: 1px solid rgba(148, 163, 184, 0.14);
  border-radius: 14px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.context-item {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.context-label {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: #64748b;
  padding-left: 2px;
}

.context-static {
  width: 100%;
  padding: 6px;
  display: flex;
  align-items: center;
  gap: 10px;
  text-align: left;
  box-sizing: border-box;
}

.context-trigger {
  width: 100%;
  background: transparent;
  border: 1px solid transparent;
  border-radius: 10px;
  padding: 6px;
  display: flex;
  align-items: center;
  gap: 10px;
  color: #f8fafc;
  cursor: pointer;
  text-align: left;
  transition: background 0.15s ease, border-color 0.15s ease;
}

.context-trigger:hover {
  background: rgba(255, 255, 255, 0.04);
  border-color: rgba(148, 163, 184, 0.15);
}

.context-icon {
  width: 30px;
  height: 30px;
  border-radius: 8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.enterprise-icon {
  background: rgba(99, 102, 241, 0.18);
  color: #818cf8;
}

.factory-icon {
  background: rgba(20, 184, 166, 0.18);
  color: #2dd4bf;
}

.context-text {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.context-text strong {
  font-size: 12.5px;
  font-weight: 600;
  color: #f1f5f9;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.context-text small {
  font-size: 11px;
  color: #64748b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.chevron {
  color: #64748b;
  transition: transform 0.15s ease;
  flex-shrink: 0;
}

.chevron.open {
  transform: rotate(180deg);
}

.context-divider {
  height: 1px;
  background: rgba(148, 163, 184, 0.12);
}

.dropdown-menu {
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  right: 0;
  background: #182542;
  border: 1px solid rgba(148, 163, 184, 0.2);
  border-radius: 10px;
  padding: 4px;
  z-index: 30;
  box-shadow: 0 12px 24px rgba(2, 6, 23, 0.45);
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.dropdown-option {
  width: 100%;
  background: transparent;
  border: none;
  border-radius: 7px;
  padding: 7px 9px;
  display: flex;
  flex-direction: column;
  text-align: left;
  cursor: pointer;
  color: #e2e8f0;
}

.dropdown-option:hover {
  background: rgba(255, 255, 255, 0.06);
}

.dropdown-option.active {
  background: rgba(37, 99, 235, 0.25);
}

.option-title {
  font-size: 12px;
  font-weight: 600;
}

.option-sub {
  font-size: 10.5px;
  color: #94a3b8;
}

.nav-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.nav-heading {
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: #64748b;
  padding: 0 10px;
}

.nav-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 10px 12px;
  border-radius: 10px;
  color: #94a3b8;
  text-decoration: none;
  font-size: 13.5px;
  font-weight: 500;
  transition: background 0.15s ease, color 0.15s ease;
}

.nav-item:hover {
  background: rgba(255, 255, 255, 0.05);
  color: #e2e8f0;
}

.nav-item.active {
  background: linear-gradient(90deg, #1d4ed8 0%, #2563eb 100%);
  color: #ffffff;
  font-weight: 600;
  box-shadow: 0 6px 16px rgba(37, 99, 235, 0.3);
}

.nav-label {
  flex: 1;
}

.nav-badge {
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  border-radius: 999px;
  background: rgba(148, 163, 184, 0.2);
  color: #e2e8f0;
  font-size: 11px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.sidebar-footer {
  border-top: 1px solid rgba(148, 163, 184, 0.12);
  padding-top: 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.user-avatar {
  width: 34px;
  height: 34px;
  border-radius: 999px;
  background: #2563eb;
  color: #ffffff;
  font-size: 12px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.user-meta {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.user-meta strong {
  font-size: 13px;
  font-weight: 600;
  color: #f8fafc;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.user-meta span {
  font-size: 11px;
  color: #64748b;
}

.logout-btn {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  border: none;
  background: transparent;
  color: #94a3b8;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;
}

.logout-btn:hover {
  background: rgba(239, 68, 68, 0.14);
  color: #f87171;
}
</style>