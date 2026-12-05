<template>
  <div class="dashboard">
    <header class="page-header">
      <div>
        <span class="eyebrow">CENTRO DE OPERAÇÕES</span>
        <h1 class="page-title">{{ greeting }}, {{ firstName }}.</h1>
        <p class="page-subtitle">{{ subtitleText }}</p>
      </div>

      <button
        type="button"
        class="notif-btn"
        title="Notificações"
        @click="toggleNotifications"
      >
        <Bell :size="18" />
        <span
          v-if="summaryStats.openAnomalies > 0"
          class="notif-dot"
        ></span>
      </button>
    </header>

    <section class="kpi-grid">
      <article class="kpi-card">
        <div class="kpi-icon blue">
          <Factory :size="20" />
        </div>
        <div class="kpi-body">
          <span class="kpi-label">Fábricas</span>
          <strong class="kpi-value">{{ summaryStats.totalFactories }}</strong>
          <span class="kpi-meta green">
            <span class="dot green"></span>
            Em monitorização
          </span>
        </div>
      </article>

      <article class="kpi-card">
        <div class="kpi-icon blue">
          <Factory :size="20" />
        </div>
        <div class="kpi-body">
          <span class="kpi-label">Máquinas</span>
          <strong class="kpi-value">{{ summaryStats.totalMachines }}</strong>
          <span class="kpi-meta green">
            <span class="dot green"></span>
            {{ summaryStats.operationalMachines }} operacionais
          </span>
        </div>
      </article>

      <article class="kpi-card">
        <div class="kpi-icon amber">
          <AlertTriangle :size="20" />
        </div>
        <div class="kpi-body">
          <span class="kpi-label">Anomalias abertas</span>
          <strong class="kpi-value">{{ summaryStats.openAnomalies }}</strong>
          <span class="kpi-meta muted">
            {{
              summaryStats.openAnomalies > 0
                ? 'Requerem acompanhamento'
                : 'Sem alertas ativos'
            }}
          </span>
        </div>
      </article>
    </section>

    <section class="panel-card">
      <div class="panel-header">
        <span class="eyebrow">RESUMO</span>
        <h2 class="panel-title">Estado geral da operação</h2>
      </div>

      <div class="health-box">
        <div class="health-left">
          <div class="health-score">
            <strong>{{ summaryStats.healthPercentage }}%</strong>
            <span>Saúde geral</span>
          </div>

          <div class="health-status">
            <strong>
              {{
                summaryStats.anomalousMachines > 0
                  ? 'Requer atenção'
                  : 'Operação estável'
              }}
            </strong>
            <p>
              {{ summaryStats.operationalMachines }} de
              {{ summaryStats.totalMachines }} máquinas estão operacionais.
            </p>
          </div>
        </div>

        <div class="health-right">
          <div class="metric-row">
            <div class="metric-top">
              <span class="metric-label">
                <span class="dot green"></span>
                Operacionais
              </span>
              <strong>{{ summaryStats.operationalMachines }}</strong>
            </div>
            <div class="progress-track">
              <div
                class="progress-fill green"
                :style="{ width: operationalPercent + '%' }"
              ></div>
            </div>
          </div>

          <div class="metric-row">
            <div class="metric-top">
              <span class="metric-label">
                <span class="dot red"></span>
                Com anomalia
              </span>
              <strong>{{ summaryStats.anomalousMachines }}</strong>
            </div>
            <div class="progress-track">
              <div
                class="progress-fill red"
                :style="{ width: anomalousPercent + '%' }"
              ></div>
            </div>
          </div>
        </div>
      </div>

      <div class="factories-list">
        <article
          v-for="factory in factoriesWithStats"
          :key="factory.id"
          class="factory-row"
        >
          <div class="factory-row-icon">
            <Factory :size="18" />
          </div>

          <div class="factory-row-info">
            <strong>{{ factory.name }}</strong>
            <span>{{ factory.location }}</span>
            <small
              class="factory-status-text"
              :class="factory.openAnomaliesCount > 0 ? 'danger' : 'success'"
            >
              {{ formatFactoryAnomalyText(factory.openAnomaliesCount) }}
            </small>
          </div>
        </article>
      </div>
    </section>

    <section class="panel-card">
      <div class="panel-header">
        <span class="eyebrow">PRIORIDADE</span>
        <h2 class="panel-title">Alertas recentes</h2>
      </div>

      <div v-if="visibleAnomalies.length > 0" class="alerts-list">
        <article
          v-for="anomaly in visibleAnomalies"
          :key="anomaly.id"
          class="alert-row"
        >
          <div class="alert-icon">
            <Volume2 v-if="anomaly.type === 'noise'" :size="18" />
            <Thermometer v-else :size="18" />
          </div>

          <div class="alert-info">
            <strong>{{ anomaly.title }}</strong>
            <span class="alert-machine">
              {{ anomaly.machine_name }} · {{ anomaly.machine_code }}
            </span>
            <div class="alert-values">
              <strong>{{ anomaly.registered_value }}</strong>
              <span>{{ anomaly.limit_label }}</span>
            </div>
          </div>
        </article>
      </div>

      <p v-else class="empty-alerts">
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
  Factory,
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

<style scoped>
.dashboard {
  width: 100%;
  max-width: none;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 22px;
}

.page-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.eyebrow {
  display: block;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: #2563eb;
  margin-bottom: 4px;
}

.page-title {
  margin: 0;
  font-size: 28px;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: #0f172a;
}

.page-subtitle {
  margin: 4px 0 0;
  font-size: 13.5px;
  color: #64748b;
}

.notif-btn {
  position: relative;
  width: 40px;
  height: 40px;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  background: #ffffff;
  color: #334155;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background 0.15s ease, border-color 0.15s ease;
}

.notif-btn:hover {
  background: #f8fafc;
  border-color: #cbd5e1;
}

.notif-dot {
  position: absolute;
  top: 9px;
  right: 10px;
  width: 7px;
  height: 7px;
  border-radius: 999px;
  background: #ef4444;
  border: 1.5px solid #ffffff;
}

.kpi-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.kpi-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  padding: 20px;
  display: flex;
  align-items: flex-start;
  gap: 16px;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.03);
}

.kpi-icon {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.kpi-icon.blue {
  background: #eff6ff;
  color: #2563eb;
}

.kpi-icon.amber {
  background: #fffbeb;
  color: #d97706;
}

.kpi-body {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.kpi-label {
  font-size: 12.5px;
  color: #64748b;
  font-weight: 500;
}

.kpi-value {
  font-size: 28px;
  line-height: 1.1;
  font-weight: 700;
  color: #0f172a;
}

.kpi-meta {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 500;
  margin-top: 2px;
}

.kpi-meta.green {
  color: #16a34a;
}

.kpi-meta.muted {
  color: #64748b;
}

.dot {
  width: 6px;
  height: 6px;
  border-radius: 999px;
  display: inline-block;
}

.dot.green {
  background: #22c55e;
}

.dot.red {
  background: #ef4444;
}

.panel-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  padding: 22px 24px;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.03);
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.panel-title {
  margin: 0;
  font-size: 17px;
  font-weight: 700;
  color: #0f172a;
}

.health-box {
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  display: grid;
  grid-template-columns: 1.15fr 1fr;
  overflow: hidden;
}

.health-left {
  padding: 20px 22px;
  display: flex;
  align-items: center;
  gap: 22px;
  border-right: 1px solid #e2e8f0;
}

.health-score {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 72px;
}

.health-score strong {
  font-size: 26px;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.1;
}

.health-score span {
  font-size: 11px;
  color: #64748b;
  margin-top: 2px;
}

.health-status strong {
  display: block;
  font-size: 14.5px;
  font-weight: 700;
  color: #0f172a;
  margin-bottom: 4px;
}

.health-status p {
  margin: 0;
  font-size: 12.5px;
  color: #64748b;
  line-height: 1.4;
}

.health-right {
  padding: 18px 22px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 14px;
}

.metric-row {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.metric-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12.5px;
}

.metric-label {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  color: #475569;
  font-weight: 500;
}

.metric-top strong {
  color: #0f172a;
  font-weight: 700;
}

.progress-track {
  width: 100%;
  height: 4px;
  border-radius: 999px;
  background: #f1f5f9;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  border-radius: 999px;
  transition: width 0.25s ease;
}

.progress-fill.green {
  background: #22c55e;
}

.progress-fill.red {
  background: #ef4444;
}

.factories-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.factory-row {
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 14px 16px;
  display: flex;
  align-items: center;
  gap: 14px;
  transition: border-color 0.15s ease, background 0.15s ease;
}

.factory-row:hover {
  border-color: #cbd5e1;
  background: #f8fafc;
}

.factory-row-icon {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  background: #eff6ff;
  color: #2563eb;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.factory-row-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.factory-row-info strong {
  font-size: 13.5px;
  font-weight: 700;
  color: #0f172a;
}

.factory-row-info span {
  font-size: 12px;
  color: #64748b;
}

.factory-status-text {
  font-size: 11.5px;
  font-weight: 600;
  margin-top: 2px;
}

.factory-status-text.danger {
  color: #ef4444;
}

.factory-status-text.success {
  color: #16a34a;
}

.alerts-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.alert-row {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  padding: 4px 0;
}

.alert-icon {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: #fef2f2;
  color: #ef4444;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.alert-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.alert-info > strong {
  font-size: 13.5px;
  font-weight: 700;
  color: #0f172a;
}

.alert-machine {
  font-size: 12px;
  color: #64748b;
}

.alert-values {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 3px;
  font-size: 12px;
}

.alert-values strong {
  color: #0f172a;
  font-weight: 700;
}

.alert-values span {
  color: #ef4444;
  font-weight: 600;
}

.empty-alerts {
  margin: 0;
  font-size: 13px;
  color: #64748b;
}

@media (max-width: 960px) {
  .kpi-grid {
    grid-template-columns: 1fr;
  }

  .health-box {
    grid-template-columns: 1fr;
  }

  .health-left {
    border-right: none;
    border-bottom: 1px solid #e2e8f0;
  }
}
</style>