<template>
  <section class="flex w-full flex-col gap-6">
    <header class="flex flex-wrap items-start justify-between gap-4">
      <div class="flex flex-wrap items-center gap-7">
        <div class="shrink-0">
          <span class="mb-1 block text-[11px] font-bold tracking-[0.08em] text-[#1d4ed8] uppercase dark:text-blue-400">
            {{ headerEyebrow }}
          </span>
          <h1 class="m-0 text-[28px] font-bold tracking-[-0.02em] text-[#0f172a] dark:text-slate-100">
            Anomalias
          </h1>
          <p class="mt-1 mb-0 text-[13.5px] text-[#475569] dark:text-slate-400">
            {{ headerSubtitle }}
          </p>
        </div>
      </div>

      <NotificationBell />
    </header>

    <div
      class="flex flex-wrap items-center justify-between gap-3 rounded-[16px] border border-[#cbd5e1] bg-white p-3.5 shadow-[0_1px_3px_rgba(15,23,42,0.05)] dark:border-slate-800 dark:bg-slate-900">
      <div
        class="flex flex-wrap items-center gap-1.5 rounded-[11px] border border-[#cbd5e1] bg-[#f1f5f9] p-1 dark:border-slate-800 dark:bg-slate-950/70">
        <button type="button" class="cursor-pointer rounded-[8px] px-3 py-1.5 text-[12px] font-semibold transition"
          :class="resolutionFilter === 'all'
            ? 'bg-white text-[#0f172a] shadow-[0_1px_2px_rgba(15,23,42,0.08)] dark:bg-slate-800 dark:text-slate-100'
            : 'text-[#475569] hover:text-[#0f172a] dark:text-slate-400 dark:hover:text-slate-200'
            " @click="setResolutionFilter('all')">
          Todas
        </button>
        <button type="button" class="cursor-pointer rounded-[8px] px-3 py-1.5 text-[12px] font-semibold transition"
          :class="resolutionFilter === 'active'
            ? 'bg-white text-[#0f172a] shadow-[0_1px_2px_rgba(15,23,42,0.08)] dark:bg-slate-800 dark:text-slate-100'
            : 'text-[#475569] hover:text-[#0f172a] dark:text-slate-400 dark:hover:text-slate-200'
            " @click="setResolutionFilter('active')">
          Ativas
        </button>
        <button type="button" class="cursor-pointer rounded-[8px] px-3 py-1.5 text-[12px] font-semibold transition"
          :class="resolutionFilter === 'resolved'
            ? 'bg-white text-[#0f172a] shadow-[0_1px_2px_rgba(15,23,42,0.08)] dark:bg-slate-800 dark:text-slate-100'
            : 'text-[#475569] hover:text-[#0f172a] dark:text-slate-400 dark:hover:text-slate-200'
            " @click="setResolutionFilter('resolved')">
          Resolvidas
        </button>
      </div>

      <div class="flex flex-wrap items-center gap-2.5">
        <div ref="statusFilterDropdownRef" class="relative">
          <button type="button" :aria-expanded="openDropdownKey === 'filter-status'"
            :disabled="isStatusFilterLocked"
            class="inline-flex h-9 cursor-pointer items-center justify-between gap-2 rounded-[10px] border border-[#cbd5e1] bg-white px-3 text-[12.5px] font-semibold text-[#1e293b] transition hover:border-[#94a3b8] hover:bg-[#f8fafc] focus:border-[#1d4ed8] focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:border-[#cbd5e1] disabled:hover:bg-white dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800/70 dark:focus:border-blue-500 dark:disabled:hover:border-slate-700 dark:disabled:hover:bg-slate-950"
            @click="toggleDropdown('filter-status')">
            <span>{{ selectedStatusFilterLabel }}</span>
            <ChevronDown :size="14"
              class="shrink-0 text-[#64748b] transition-transform duration-150 dark:text-slate-400"
              :class="{ 'rotate-180': openDropdownKey === 'filter-status' }" />
          </button>

          <div v-if="openDropdownKey === 'filter-status' && !isStatusFilterLocked"
            class="absolute top-[calc(100%+4px)] right-0 z-30 flex min-w-[185px] flex-col gap-0.5 rounded-[12px] border border-[#cbd5e1] bg-white p-1 shadow-[0_12px_24px_rgba(15,23,42,0.14)] dark:border-slate-700 dark:bg-slate-800">
            <button v-for="opt in statusFilterOptions" :key="opt.value" type="button"
              class="flex w-full cursor-pointer items-center justify-between gap-2 rounded-[8px] border-0 px-2.5 py-2 text-left text-[12px] font-semibold transition-colors"
              :class="statusFilter === opt.value
                ? 'bg-[#eff6ff] text-[#1d4ed8] dark:bg-blue-500/20 dark:text-blue-300'
                : 'bg-transparent text-[#0f172a] hover:bg-[#f8fafc] dark:text-slate-200 dark:hover:bg-slate-700/70'
                " @click="selectStatusFilter(opt.value)">
              <span>{{ opt.label }}</span>
              <Check v-if="statusFilter === opt.value" :size="14" class="shrink-0 text-[#1d4ed8] dark:text-blue-400" />
            </button>
          </div>
        </div>

        <div ref="typeFilterDropdownRef" class="relative">
          <button type="button" :aria-expanded="openDropdownKey === 'filter-type'"
            class="inline-flex h-9 cursor-pointer items-center justify-between gap-2 rounded-[10px] border border-[#cbd5e1] bg-white px-3 text-[12.5px] font-semibold text-[#1e293b] transition hover:border-[#94a3b8] hover:bg-[#f8fafc] focus:border-[#1d4ed8] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800/70 dark:focus:border-blue-500"
            @click="toggleDropdown('filter-type')">
            <span>{{ selectedTypeFilterLabel }}</span>
            <ChevronDown :size="14"
              class="shrink-0 text-[#64748b] transition-transform duration-150 dark:text-slate-400"
              :class="{ 'rotate-180': openDropdownKey === 'filter-type' }" />
          </button>

          <div v-if="openDropdownKey === 'filter-type'"
            class="absolute top-[calc(100%+4px)] right-0 z-30 flex min-w-[175px] flex-col gap-0.5 rounded-[12px] border border-[#cbd5e1] bg-white p-1 shadow-[0_12px_24px_rgba(15,23,42,0.14)] dark:border-slate-700 dark:bg-slate-800">
            <button v-for="opt in typeFilterOptions" :key="opt.value" type="button"
              class="flex w-full cursor-pointer items-center justify-between gap-2 rounded-[8px] border-0 px-2.5 py-2 text-left text-[12px] font-semibold transition-colors"
              :class="typeFilter === opt.value
                ? 'bg-[#eff6ff] text-[#1d4ed8] dark:bg-blue-500/20 dark:text-blue-300'
                : 'bg-transparent text-[#0f172a] hover:bg-[#f8fafc] dark:text-slate-200 dark:hover:bg-slate-700/70'
                " @click="selectTypeFilter(opt.value)">
              <span>{{ opt.label }}</span>
              <Check v-if="typeFilter === opt.value" :size="14" class="shrink-0 text-[#1d4ed8] dark:text-blue-400" />
            </button>
          </div>
        </div>

        <div class="relative inline-flex items-center">
          <Search :size="15" class="pointer-events-none absolute left-3 text-[#64748b] dark:text-slate-400" />
          <input v-model="searchQuery" type="search" placeholder="Pesquisar máquina, código ou técnico..."
            class="h-9 w-full min-w-0 rounded-[10px] border border-[#cbd5e1] bg-white pr-3 pl-9 text-[12.5px] text-[#0f172a] placeholder:text-[#64748b] focus:border-[#1d4ed8] focus:outline-none sm:w-[250px] dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500" />
        </div>
      </div>
    </div>

    <p v-if="feedbackError"
      class="m-0 rounded-[12px] border border-[#fca5a5] bg-[#fef2f2] px-[14px] py-[10px] text-[12.5px] font-medium text-[#b91c1c] dark:border-red-800/70 dark:bg-red-950/50 dark:text-red-300">
      {{ feedbackError }}
    </p>

    <p v-if="feedbackSuccess"
      class="m-0 rounded-[12px] border border-[#86efac] bg-[#f0fdf4] px-[14px] py-[10px] text-[12.5px] font-medium text-[#166534] dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:text-emerald-300">
      {{ feedbackSuccess }}
    </p>

    <div v-if="loading"
      class="rounded-[16px] border border-[#cbd5e1] bg-white px-5 py-7 text-center text-[13px] font-medium text-[#475569] shadow-[0_1px_3px_rgba(15,23,42,0.04)] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
      A carregar anomalias...
    </div>

    <div v-else-if="filteredAnomalies.length === 0"
      class="rounded-[16px] border border-[#cbd5e1] bg-white px-5 py-7 text-center text-[13px] font-medium text-[#475569] shadow-[0_1px_3px_rgba(15,23,42,0.04)] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
      Não existem anomalias para os filtros selecionados.
    </div>

    <div v-else class="flex flex-col gap-4">
      <article v-for="anomaly in paginatedAnomalies" :id="`anomaly-${anomaly.id}`" :key="anomaly.id"
        class="flex flex-col justify-between gap-4 rounded-[18px] border bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.05)] transition-all duration-300 lg:flex-row lg:items-center dark:bg-slate-900"
        :class="highlightedAnomalyId === String(anomaly.id)
          ? 'border-[#1d4ed8] ring-2 ring-[#1d4ed8]/30 dark:border-blue-500 dark:ring-blue-500/30'
          : 'border-[#cbd5e1] dark:border-slate-800'
          ">
        <div class="flex items-start gap-4">
          <button v-if="hasAnomalyMedia(anomaly)" type="button" title="Ver registo da anomalia"
            class="group relative h-12 w-12 shrink-0 cursor-pointer overflow-hidden rounded-[14px] border border-[#cbd5e1] bg-[#0f172a] p-0 dark:border-slate-700"
            @click="previewAnomaly = anomaly">
            <video v-if="isVideoMedia(getAnomalyMediaUrl(anomaly))" :src="getAnomalyMediaUrl(anomaly)" muted playsinline
              class="h-full w-full object-cover transition duration-150 group-hover:scale-105"
              @error="markMediaBroken(anomaly.id)" />
            <img v-else :src="getAnomalyMediaUrl(anomaly)" :alt="formatAnomalyTitle(anomaly)"
              class="h-full w-full object-cover transition duration-150 group-hover:scale-105"
              @error="markMediaBroken(anomaly.id)" />
          </button>

          <div v-else class="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px]"
            :class="getTypeBadgeClass(anomaly.type)">
            <Thermometer v-if="anomaly.type === 'temperature'" :size="22" />
            <Volume2 v-else-if="anomaly.type === 'noise'" :size="22" />
            <Flame v-else-if="anomaly.type === 'smoke'" :size="22" />
            <Droplets v-else-if="anomaly.type === 'oil'" :size="22" />
            <AlertTriangle v-else :size="22" />
          </div>

          <div class="flex min-w-0 flex-col gap-1">
            <div class="flex flex-wrap items-center gap-2">
              <span class="text-[11px] font-bold tracking-[0.06em] text-[#475569] uppercase dark:text-slate-400">
                {{ formatTypeLabel(anomaly.type) }} · {{ anomaly.created_at || '—' }}
              </span>

              <span class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                :class="getStatusPillClass(anomaly.status)">
                <span class="h-1.5 w-1.5 rounded-full bg-current"></span>
                {{ formatStatusLabel(anomaly.status) }}
              </span>
            </div>

            <h2 class="m-0 text-[16px] font-bold text-[#0f172a] dark:text-slate-100">
              {{ formatAnomalyTitle(anomaly) }}
            </h2>

            <p class="m-0 text-[12.5px] font-medium text-[#475569] dark:text-slate-400">
              {{ anomaly.machine_location }} · {{ anomaly.machine_code }} · {{ anomaly.factory_name }}
            </p>

            <div
              class="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-[#334155] dark:text-slate-300">
              <span v-if="anomaly.solved_at"
                class="inline-flex items-center gap-1.5 font-semibold text-[#15803d] dark:text-emerald-400">
                <CheckCircle2 :size="14" />
                <span>Resolvida em {{ anomaly.solved_at }}</span>
              </span>
            </div>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-4 lg:justify-end">
          <div class="text-left lg:text-right">
            <div class="text-[18px] font-bold"
              :class="anomaly.is_resolved ? 'text-[#15803d] dark:text-emerald-400' : 'text-[#dc2626] dark:text-red-400'">
              {{ formatReadingValue(anomaly) }}
            </div>
            <div class="text-[11.5px] font-medium text-[#475569] dark:text-slate-400">
              {{ formatLimitValue(anomaly) }}
            </div>
          </div>

          <div class="hidden h-9 w-px bg-[#cbd5e1] sm:block dark:bg-slate-800"></div>

          <div class="flex flex-col gap-1">
            <span class="text-[11px] font-semibold text-[#475569] dark:text-slate-400">
              Técnico
            </span>
            <div class="flex flex-wrap items-center gap-1.5">
              <button type="button"
                :disabled="!canAssignTechnician || anomaly.is_resolved || Boolean(anomaly.technician_id) || anomaly.status !== 'verified' || updatingId === anomaly.id"
                class="inline-flex h-[30px] min-w-[155px] cursor-pointer items-center justify-between gap-2 rounded-[8px] border border-[#cbd5e1] bg-white px-[10px] text-[12px] font-semibold text-[#1e293b] transition-[background,border-color] duration-150 hover:border-[#94a3b8] hover:bg-[#f8fafc] disabled:cursor-not-allowed disabled:bg-[#f1f5f9] disabled:text-[#64748b] disabled:opacity-75 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-700 dark:disabled:bg-slate-800/50 dark:disabled:text-slate-400"
                @click="openCreateTechnicianModal(anomaly)">
                <span class="truncate">
                  {{ anomaly.technician_name || 'Atribuir técnico' }}
                </span>
                <UserPlus
                  v-if="canAssignTechnician && !anomaly.is_resolved && !anomaly.technician_id && anomaly.status === 'verified'"
                  :size="13" class="shrink-0 text-[#1d4ed8] dark:text-blue-400" />
              </button>

              <button v-if="canAssignTechnician && !anomaly.is_resolved && anomaly.technician_id" type="button"
                title="Remover atribuição de técnico" :disabled="updatingId === anomaly.id"
                class="inline-flex h-[30px] cursor-pointer items-center gap-[5px] rounded-[8px] border border-[#fca5a5] bg-white px-[10px] text-[12px] font-semibold text-[#dc2626] transition-[background,border-color] duration-150 hover:bg-[#fef2f2] disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-800/70 dark:bg-slate-800 dark:text-red-400 dark:hover:bg-red-950/50"
                @click="handleRemoveTechnician(anomaly)">
                <Trash2 :size="13" />
                Remover
              </button>
            </div>
          </div>

          <div :ref="(el) => setRowStatusDropdownRef(anomaly.id, el)" class="relative flex flex-col gap-1">
            <span class="text-[11px] font-semibold text-[#475569] dark:text-slate-400">
              Estado
            </span>

            <button type="button" :aria-expanded="openDropdownKey === `row-status-${anomaly.id}`"
              :disabled="isRowStatusDisabled(anomaly)"
              class="inline-flex h-9 min-w-[145px] cursor-pointer items-center justify-between gap-2 rounded-[10px] border border-[#cbd5e1] bg-white px-2.5 text-[12px] font-semibold text-[#0f172a] transition hover:border-[#94a3b8] hover:bg-[#f8fafc] focus:border-[#1d4ed8] focus:outline-none disabled:cursor-not-allowed disabled:bg-[#f1f5f9] disabled:text-[#64748b] disabled:hover:border-[#cbd5e1] disabled:hover:bg-[#f1f5f9] dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:hover:border-slate-600 dark:hover:bg-slate-800/70 dark:focus:border-blue-500 dark:disabled:bg-slate-800/50 dark:disabled:text-slate-500 dark:disabled:hover:border-slate-700 dark:disabled:hover:bg-slate-800/50"
              @click="toggleDropdown(`row-status-${anomaly.id}`)">
              <span class="truncate">{{ formatStatusLabel(anomaly.status) }}</span>
              <ChevronDown v-if="!isRowStatusDisabled(anomaly)" :size="14"
                class="shrink-0 text-[#64748b] transition-transform duration-150 dark:text-slate-400"
                :class="{ 'rotate-180': openDropdownKey === `row-status-${anomaly.id}` }" />
            </button>

            <div v-if="openDropdownKey === `row-status-${anomaly.id}` && !isRowStatusDisabled(anomaly)"
              class="absolute top-[calc(100%+4px)] right-0 z-30 flex min-w-[155px] flex-col gap-0.5 rounded-[12px] border border-[#cbd5e1] bg-white p-1 shadow-[0_12px_24px_rgba(15,23,42,0.14)] dark:border-slate-700 dark:bg-slate-800">
              <button v-for="opt in getStatusOptionsForAnomaly(anomaly)" :key="opt.value" type="button"
                class="flex w-full cursor-pointer items-center justify-between gap-2 rounded-[8px] border-0 px-2.5 py-2 text-left text-[12px] font-semibold transition-colors"
                :class="anomaly.status === opt.value
                  ? 'bg-[#eff6ff] text-[#1d4ed8] dark:bg-blue-500/20 dark:text-blue-300'
                  : 'bg-transparent text-[#0f172a] hover:bg-[#f8fafc] dark:text-slate-200 dark:hover:bg-slate-700/70'
                  " @click="handleRowStatusSelect(anomaly, opt.value)">
                <span>{{ opt.label }}</span>
                <Check v-if="anomaly.status === opt.value" :size="14"
                  class="shrink-0 text-[#1d4ed8] dark:text-blue-400" />
              </button>
            </div>
          </div>
        </div>
      </article>

      <nav v-if="totalPages > 1" aria-label="Paginação de anomalias"
        class="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-[#cbd5e1] bg-white px-4 py-3 text-[12.5px] text-[#475569] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
        <span>
          A mostrar
          <strong class="text-[#0f172a] dark:text-slate-100">{{ paginationStart }}–{{ paginationEnd }}</strong>
          de
          <strong class="text-[#0f172a] dark:text-slate-100">{{ totalCount }}</strong>
          anomalias
        </span>

        <div class="flex flex-wrap items-center gap-1.5">
          <button type="button" :disabled="currentPage <= 1 || loading"
            class="h-8 cursor-pointer rounded-[8px] border border-[#cbd5e1] bg-white px-3 text-[12px] font-semibold text-[#0f172a] transition hover:bg-[#f8fafc] disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            @click="goToPage(currentPage - 1)">
            Anterior
          </button>

          <template v-for="(item, idx) in paginationItems" :key="`${item}-${idx}`">
            <span v-if="item === '...'" class="px-1.5 font-semibold text-[#64748b] dark:text-slate-500">
              …
            </span>
            <button v-else type="button" :disabled="loading"
              :aria-current="currentPage === item ? 'page' : undefined"
              class="h-8 min-w-[32px] cursor-pointer rounded-[8px] border px-2.5 text-[12px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-50"
              :class="currentPage === item
                ? 'border-[#1d4ed8] bg-[#1d4ed8] text-white dark:border-blue-600 dark:bg-blue-600'
                : 'border-[#cbd5e1] bg-white text-[#0f172a] hover:bg-[#f8fafc] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                " @click="goToPage(item)">
              {{ item }}
            </button>
          </template>

          <button type="button" :disabled="currentPage >= totalPages || loading"
            class="h-8 cursor-pointer rounded-[8px] border border-[#cbd5e1] bg-white px-3 text-[12px] font-semibold text-[#0f172a] transition hover:bg-[#f8fafc] disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            @click="goToPage(currentPage + 1)">
            Seguinte
          </button>
        </div>
      </nav>
    </div>

    <div v-if="technicianModal.open"
      class="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(15,23,42,0.48)] p-4 dark:bg-slate-950/75"
      @click.self="closeTechnicianModal">
      <div
        class="w-full max-w-[430px] rounded-[16px] border border-[#cbd5e1] bg-white px-[22px] py-5 shadow-[0_18px_36px_rgba(15,23,42,0.18)] dark:border-slate-800 dark:bg-slate-900">
        <div class="mb-4 flex items-start justify-between gap-3">
          <div>
            <span
              class="mb-1 block text-[11px] font-bold tracking-[0.08em] text-[#1d4ed8] uppercase dark:text-blue-400">
              ATRIBUIÇÃO DE ANOMALIA
            </span>
            <h2 class="m-0 text-[17px] font-bold text-[#0f172a] dark:text-slate-100">
              Criar e atribuir técnico
            </h2>
            <p v-if="technicianModal.anomaly" class="mt-0.5 mb-0 text-[12px] text-[#475569] dark:text-slate-400">
              {{ technicianModal.anomaly.machine_location }} · {{ technicianModal.anomaly.machine_code }}
            </p>
          </div>
          <button type="button" aria-label="Fechar"
            class="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] border border-[#cbd5e1] bg-white text-[#475569] hover:bg-[#f8fafc] hover:text-[#0f172a] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white"
            @click="closeTechnicianModal">
            <X :size="16" />
          </button>
        </div>

        <form class="flex flex-col gap-3" @submit.prevent="handleSubmitTechnicianModal">
          <div class="flex flex-col gap-1">
            <label for="tech-modal-name" class="text-[12px] font-semibold text-[#1e293b] dark:text-slate-300">
              Nome
            </label>
            <input id="tech-modal-name" v-model="technicianForm.name" type="text" required placeholder="Ex.: Rui Almeida"
              class="h-9 rounded-[10px] border border-[#cbd5e1] bg-white px-3 text-[12.5px] text-[#0f172a] placeholder:text-[#64748b] focus:border-[#1d4ed8] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500" />
          </div>

          <div class="flex flex-col gap-1">
            <label for="tech-modal-email" class="text-[12px] font-semibold text-[#1e293b] dark:text-slate-300">
              Email
            </label>
            <input id="tech-modal-email" v-model="technicianForm.email" type="email" required
              placeholder="tecnico@exemplo.pt"
              class="h-9 rounded-[10px] border border-[#cbd5e1] bg-white px-3 text-[12.5px] text-[#0f172a] placeholder:text-[#64748b] focus:border-[#1d4ed8] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500" />
          </div>

          <p
            class="m-0 rounded-[10px] border border-[#cbd5e1] bg-[#f8fafc] px-3 py-2 text-[11.5px] text-[#475569] dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
            Será enviado um email ao técnico com a atribuição e o link para definir a palavra-passe.
          </p>

          <p v-if="technicianModal.error"
            class="m-0 rounded-[10px] border border-[#fca5a5] bg-[#fef2f2] px-3 py-2 text-[12px] font-medium text-[#b91c1c] dark:border-red-800/70 dark:bg-red-950/50 dark:text-red-300">
            {{ technicianModal.error }}
          </p>

          <div class="mt-1 flex justify-end gap-2">
            <button type="button"
              class="h-9 cursor-pointer rounded-[10px] border border-[#cbd5e1] bg-white px-3.5 text-[12.5px] font-semibold text-[#334155] hover:bg-[#f8fafc] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              @click="closeTechnicianModal">
              Cancelar
            </button>
            <button type="submit" :disabled="technicianModal.saving"
              class="h-9 cursor-pointer rounded-[10px] border-0 bg-[#1d4ed8] px-4 text-[12.5px] font-semibold text-white hover:bg-[#1e40af] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-blue-600 dark:hover:bg-blue-500">
              {{ technicianModal.saving ? 'A guardar...' : 'Guardar e atribuir' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <div v-if="previewAnomaly"
      class="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(15,23,42,0.65)] p-4 dark:bg-slate-950/80"
      @click.self="previewAnomaly = null">
      <div
        class="w-full max-w-[640px] overflow-hidden rounded-[18px] border border-[#cbd5e1] bg-white shadow-[0_20px_40px_rgba(15,23,42,0.28)] dark:border-slate-800 dark:bg-slate-900">
        <div
          class="flex items-center justify-between gap-3 border-b border-[#e2e8f0] px-5 py-3.5 dark:border-slate-800">
          <div>
            <h2 class="m-0 text-[15px] font-bold text-[#0f172a] dark:text-slate-100">
              {{ formatAnomalyTitle(previewAnomaly) }}
            </h2>
            <p class="m-0 text-[12px] text-[#475569] dark:text-slate-400">
              {{ previewAnomaly.machine_location }} · {{ previewAnomaly.machine_code }} · {{ previewAnomaly.created_at
              }}
            </p>
          </div>
          <button type="button" aria-label="Fechar"
            class="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] border border-[#cbd5e1] bg-white text-[#475569] hover:bg-[#f8fafc] hover:text-[#0f172a] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white"
            @click="previewAnomaly = null">
            <X :size="16" />
          </button>
        </div>

        <div class="flex min-h-[240px] w-full items-center justify-center bg-white p-0 dark:bg-slate-950">
          <template v-if="hasAnomalyMedia(previewAnomaly)">
            <video v-if="isVideoMedia(getAnomalyMediaUrl(previewAnomaly))" :src="getAnomalyMediaUrl(previewAnomaly)"
              controls autoplay playsinline class="max-h-[75vh] w-full object-contain"
              @error="markMediaBroken(previewAnomaly.id)" />
            <img v-else :src="getAnomalyMediaUrl(previewAnomaly)" :alt="formatAnomalyTitle(previewAnomaly)"
              class="max-h-[75vh] w-full object-contain" @error="markMediaBroken(previewAnomaly.id)" />
          </template>

          <div v-else
            class="flex flex-col items-center gap-2 px-4 py-10 text-center text-[#475569] dark:text-slate-400">
            <AlertTriangle :size="28" class="text-[#d97706] dark:text-amber-400" />
            <span class="text-[13px] font-medium">
              Não foi possível carregar o ficheiro multimédia.
            </span>
          </div>
        </div>
      </div>
    </div>

    <ConfirmActionModal
      v-model:open="removeTechConfirm.open"
      eyebrow="AÇÃO IRREVERSÍVEL"
      title="Remover técnico atribuído"
      :message="`Tem a certeza de que pretende remover o técnico &quot;${removeTechConfirm.anomaly?.technician_name || ''}&quot; de ${removeTechConfirm.anomaly ? getAnomalyLabel(removeTechConfirm.anomaly) : 'esta anomalia'}?`"
      confirm-text="Sim, remover"
      cancel-text="Cancelar"
      loading-text="A remover..."
      :loading="removeTechConfirm.loading"
      variant="danger"
      irreversible
      @confirm="executeRemoveTechnician"
    />
  </section>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  Droplets,
  Flame,
  Search,
  Thermometer,
  Trash2,
  UserPlus,
  Volume2,
  X,
} from '@lucide/vue'
import { useOperationsContext } from '../composables/useOperationsContext'
import {
  assignAnomaly,
  findAnomalyAcrossPages,
  getAnomalies,
  resolveAnomaly,
  startAnomaly,
  unassignAnomaly,
  unverifyAnomaly,
  verifyAnomaly,
} from '../services/anomalies'
import { getSession } from '../services/auth'
import NotificationBell from '../components/NotificationBell.vue'
import ConfirmActionModal from '../components/ConfirmActionModal.vue'

const PAGE_SIZE = 50
const MEDIA_ANOMALY_TYPES = new Set(['oil', 'smoke'])

const allStatusOptions = [
  { value: 'detected', label: 'Detetada' },
  { value: 'verified', label: 'Verificada' },
  { value: 'assigned', label: 'Atribuída' },
  { value: 'in_progress', label: 'Em curso' },
  { value: 'resolved', label: 'Resolvida' },
]

const baseStatusFilterOptions = [
  { value: 'all', label: 'Todos os estados' },
  ...allStatusOptions,
]

const typeFilterOptions = [
  { value: 'all', label: 'Todos os tipos' },
  { value: 'temperature', label: 'Temperatura' },
  { value: 'noise', label: 'Ruído' },
  { value: 'smoke', label: 'Fumo' },
  { value: 'oil', label: 'Óleo' },
]

const route = useRoute()

const {
  selectedFactoryId,
  currentEnterprise,
  currentFactory,
  enterpriseFactories,
  refreshSummary,
} = useOperationsContext()

const anomalies = ref([])
const currentPage = ref(1)
const serverLastPage = ref(1)
const serverTotal = ref(0)
const serverFrom = ref(null)
const serverTo = ref(null)
const isMergedFocusList = ref(false)

const loading = ref(false)
const updatingId = ref(null)
const feedbackError = ref('')
const feedbackSuccess = ref('')
const highlightedAnomalyId = ref(null)

const resolutionFilter = ref('all')
const statusFilter = ref('all')
const typeFilter = ref('all')
const searchQuery = ref('')
const appliedSearch = ref('')

const openDropdownKey = ref(null)
const statusFilterDropdownRef = ref(null)
const typeFilterDropdownRef = ref(null)
const rowStatusDropdownRefs = new Map()

const previewAnomaly = ref(null)
const brokenMediaIds = reactive({})

const technicianModal = reactive({
  open: false,
  anomaly: null,
  saving: false,
  error: '',
})

const technicianForm = reactive({
  name: '',
  email: '',
})

const removeTechConfirm = reactive({
  open: false,
  loading: false,
  anomaly: null,
})

let latestLoadId = 0
let highlightTimer = null
let focusRetryTimer = null
let searchDebounceTimer = null
let resolvedFocusId = null
let isMounted = false

const activeUser = computed(() => getSession()?.user || null)
const role = computed(() => activeUser.value?.role || null)
const isOperator = computed(() => role.value === 'operator')
const isTechnician = computed(() => role.value === 'technician')
const canAssignTechnician = computed(() =>
  ['admin', 'manager'].includes(role.value)
)
const canChangeStatus = computed(() =>
  ['admin', 'manager', 'operator', 'technician'].includes(role.value)
)

const isStatusFilterLocked = computed(() => resolutionFilter.value === 'resolved')

const statusFilterOptions = computed(() => {
  if (resolutionFilter.value === 'active') {
    return baseStatusFilterOptions.filter((o) => o.value !== 'resolved')
  }
  if (resolutionFilter.value === 'resolved') {
    return baseStatusFilterOptions.filter((o) => o.value === 'resolved')
  }
  return baseStatusFilterOptions
})

function setResolutionFilter(value) {
  if (value === 'resolved') {
    statusFilter.value = 'resolved'
  } else if (resolutionFilter.value === 'resolved' || (value === 'active' && statusFilter.value === 'resolved')) {
    statusFilter.value = 'all'
  }
  if (openDropdownKey.value === 'filter-status') openDropdownKey.value = null
  resolutionFilter.value = value
}

const selectedStatusFilterLabel = computed(
  () =>
    baseStatusFilterOptions.find((o) => o.value === statusFilter.value)?.label ||
    'Todos os estados'
)

const selectedTypeFilterLabel = computed(
  () =>
    typeFilterOptions.find((o) => o.value === typeFilter.value)?.label ||
    'Todos os tipos'
)

const filteredAnomalies = computed(() => {
  const list = Array.isArray(anomalies.value) ? anomalies.value : []
  const term = String(searchQuery.value || '').trim().toLowerCase()
  const shouldApplyLocalSearch =
    term.length > 0 && (isMergedFocusList.value || Number(serverLastPage.value) <= 1)

  if (!shouldApplyLocalSearch) return list

  return list.filter((item) => {
    const haystack = [
      item.id,
      item.type,
      item.status,
      item.machine_code,
      item.machine_name,
      item.machine_location,
      item.factory_name,
      item.technician_name,
      item.technician_email,
    ]
      .filter((v) => v != null)
      .join(' ')
      .toLowerCase()
    return haystack.includes(term)
  })
})

const totalPages = computed(() => {
  if (isMergedFocusList.value) {
    return Math.max(1, Math.ceil(filteredAnomalies.value.length / PAGE_SIZE))
  }
  return Math.max(1, Number(serverLastPage.value) || 1)
})

const totalCount = computed(() => {
  if (isMergedFocusList.value) {
    return filteredAnomalies.value.length
  }
  const term = String(searchQuery.value || '').trim()
  if (term.length > 0 && Number(serverLastPage.value) <= 1) {
    return filteredAnomalies.value.length
  }
  return Number(serverTotal.value) || filteredAnomalies.value.length
})

const paginatedAnomalies = computed(() => {
  if (!isMergedFocusList.value) {
    return filteredAnomalies.value
  }
  const start = (currentPage.value - 1) * PAGE_SIZE
  return filteredAnomalies.value.slice(start, start + PAGE_SIZE)
})

const paginationStart = computed(() => {
  if (filteredAnomalies.value.length === 0) return 0
  if (!isMergedFocusList.value && serverFrom.value != null && Number(serverLastPage.value) > 1) {
    return Number(serverFrom.value)
  }
  return (currentPage.value - 1) * PAGE_SIZE + 1
})

const paginationEnd = computed(() => {
  if (filteredAnomalies.value.length === 0) return 0
  if (!isMergedFocusList.value && serverTo.value != null && Number(serverLastPage.value) > 1) {
    return Number(serverTo.value)
  }
  return Math.min(totalCount.value, currentPage.value * PAGE_SIZE)
})

const paginationItems = computed(() => {
  const total = totalPages.value
  const current = currentPage.value
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1)
  }

  const items = [1]
  const start = Math.max(2, current - 1)
  const end = Math.min(total - 1, current + 1)

  if (start > 2) items.push('...')
  for (let p = start; p <= end; p += 1) {
    items.push(p)
  }
  if (end < total - 1) items.push('...')
  items.push(total)

  return items
})

const headerEyebrow = computed(() => {
  if (currentFactory.value) return currentFactory.value.name.toUpperCase()
  return 'TODAS AS FÁBRICAS'
})

const headerSubtitle = computed(() => {
  const enterpriseName = currentEnterprise.value?.name || 'empresa ativa'

  if (currentFactory.value) {
    return `Visão de ${currentFactory.value.name} em ${enterpriseName}.`
  }

  const count = enterpriseFactories.value?.length || 0
  return `Visão de ${count} ${count === 1 ? 'fábrica' : 'fábricas'} em ${enterpriseName}.`
})

function setRowStatusDropdownRef(id, el) {
  if (el) {
    rowStatusDropdownRefs.set(Number(id), el)
  } else {
    rowStatusDropdownRefs.delete(Number(id))
  }
}

function toggleDropdown(key) {
  openDropdownKey.value = openDropdownKey.value === key ? null : key
}

function selectStatusFilter(value) {
  statusFilter.value = value
  openDropdownKey.value = null
}

function selectTypeFilter(value) {
  typeFilter.value = value
  openDropdownKey.value = null
}

function getStatusOptionsForAnomaly(anomaly) {
  if (anomaly.is_resolved || anomaly.status === 'resolved') {
    return allStatusOptions.filter((o) => o.value === 'resolved')
  }

  if (anomaly.status === 'detected') {
    if (isTechnician.value) return []
    return allStatusOptions.filter((o) =>
      ['detected', 'verified'].includes(o.value)
    )
  }

  if (anomaly.status === 'verified') {
    if (isTechnician.value) return []
    return allStatusOptions.filter((o) =>
      ['detected', 'verified'].includes(o.value)
    )
  }

  if (anomaly.status === 'assigned') {
    if (isOperator.value) return []
    return allStatusOptions.filter((o) =>
      ['assigned', 'in_progress'].includes(o.value)
    )
  }

  if (anomaly.status === 'in_progress') {
    if (isOperator.value) return []
    return allStatusOptions.filter((o) =>
      ['in_progress', 'resolved'].includes(o.value)
    )
  }

  return []
}

function isRowStatusDisabled(anomaly) {
  return (
    !canChangeStatus.value ||
    anomaly.is_resolved ||
    updatingId.value === anomaly.id ||
    getStatusOptionsForAnomaly(anomaly).length <= 1
  )
}

async function goToPage(page) {
  const clamped = Math.min(Math.max(1, Number(page) || 1), totalPages.value)
  if (clamped === currentPage.value) return
  currentPage.value = clamped
  openDropdownKey.value = null

  if (isMergedFocusList.value) {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    return
  }

  await loadAnomalies({ silent: true, page: clamped })
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

async function scrollAndHighlight(targetId, attempt = 0) {
  await nextTick()
  const el = document.getElementById(`anomaly-${targetId}`)

  if (!el) {
    if (attempt < 6) {
      if (focusRetryTimer) clearTimeout(focusRetryTimer)
      focusRetryTimer = setTimeout(() => {
        scrollAndHighlight(targetId, attempt + 1)
      }, 120)
    }
    return
  }

  feedbackError.value = ''
  el.scrollIntoView({ behavior: 'smooth', block: 'center' })
  highlightedAnomalyId.value = targetId

  if (highlightTimer) clearTimeout(highlightTimer)
  highlightTimer = setTimeout(() => {
    highlightedAnomalyId.value = null
  }, 3500)
}

async function focusRequestedAnomaly() {
  const rawId = route.query.anomalyId
  if (rawId == null || String(rawId).trim() === '') return

  const targetId = String(rawId).trim()
  let targetIndex = anomalies.value.findIndex((a) => String(a.id) === targetId)

  if (targetIndex === -1 && resolvedFocusId !== targetId) {
    resolvedFocusId = targetId
    loading.value = true
    feedbackError.value = ''

    try {
      resolutionFilter.value = 'all'
      statusFilter.value = 'all'
      typeFilter.value = 'all'
      searchQuery.value = ''
      appliedSearch.value = ''

      const result = await findAnomalyAcrossPages({
        targetId,
        factoryId: selectedFactoryId.value,
        resolutionFilter: 'all',
        statusFilter: 'all',
        typeFilter: 'all',
        search: '',
      })

      if (result.anomalies.length > 0) {
        const existingMap = new Map(anomalies.value.map((a) => [String(a.id), a]))
        for (const item of result.anomalies) {
          existingMap.set(String(item.id), item)
        }
        anomalies.value = Array.from(existingMap.values())
        isMergedFocusList.value = true
      }

      targetIndex = anomalies.value.findIndex((a) => String(a.id) === targetId)

      if (targetIndex === -1) {
        const machineCode = String(route.query.machineCode || '').trim()
        if (machineCode && searchQuery.value !== machineCode) {
          searchQuery.value = machineCode
          appliedSearch.value = machineCode
          return
        }
        feedbackError.value = `A anomalia #${targetId} não foi encontrada na listagem carregada.`
        return
      }
    } finally {
      loading.value = false
    }
  }

  if (targetIndex !== -1) {
    currentPage.value = isMergedFocusList.value
      ? Math.floor(targetIndex / PAGE_SIZE) + 1
      : currentPage.value
    await scrollAndHighlight(targetId)
  }
}

async function loadAnomalies({ silent = false, page = currentPage.value } = {}) {
  const requestId = ++latestLoadId
  if (!silent || anomalies.value.length === 0) {
    loading.value = true
  }
  feedbackError.value = ''

  try {
    const data = await getAnomalies({
      factoryId: selectedFactoryId.value,
      resolutionFilter: resolutionFilter.value,
      statusFilter: statusFilter.value,
      typeFilter: typeFilter.value,
      search: appliedSearch.value,
      page,
    })
    if (requestId !== latestLoadId) return

    isMergedFocusList.value = false
    anomalies.value = data.anomalies
    currentPage.value = Number(data.meta?.current_page) || Number(page) || 1
    serverLastPage.value = Math.max(1, Number(data.meta?.last_page) || 1)
    serverTotal.value = Number(data.meta?.total ?? data.anomalies.length) || 0
    serverFrom.value = data.meta?.from ?? (data.anomalies.length ? 1 : null)
    serverTo.value = data.meta?.to ?? (data.anomalies.length ? data.anomalies.length : null)

    Object.keys(brokenMediaIds).forEach((k) => delete brokenMediaIds[k])
    if (currentPage.value > totalPages.value) {
      currentPage.value = totalPages.value
    }
    await focusRequestedAnomaly()
  } catch (err) {
    if (requestId !== latestLoadId) return
    feedbackError.value = err?.message || 'Não foi possível carregar as anomalias.'
  } finally {
    if (requestId === latestLoadId) {
      loading.value = false
    }
  }
}

function getAnomalyLabel(anomaly) {
  const title = formatAnomalyTitle(anomaly)
  const machine = anomaly.machine_location || 'Máquina'
  const code = anomaly.machine_code && anomaly.machine_code !== '—' ? ` (${anomaly.machine_code})` : ''
  return `${title} em ${machine}${code}`
}

function openCreateTechnicianModal(anomaly) {
  if (!canAssignTechnician.value || anomaly.is_resolved) return
  if (anomaly.technician_id) {
    feedbackError.value =
      'Esta anomalia já tem um técnico atribuído. Remova-o antes de atribuir outro.'
    return
  }
  if (anomaly.status !== 'verified') {
    feedbackError.value = 'Só é possível atribuir um técnico a anomalias no estado Verificada.'
    return
  }
  openDropdownKey.value = null
  feedbackError.value = ''
  feedbackSuccess.value = ''
  technicianModal.error = ''
  technicianModal.saving = false
  technicianModal.anomaly = anomaly
  technicianForm.name = ''
  technicianForm.email = ''
  technicianModal.open = true
}

function closeTechnicianModal() {
  technicianModal.open = false
  technicianModal.anomaly = null
  technicianModal.saving = false
  technicianModal.error = ''
}

async function handleSubmitTechnicianModal() {
  const anomaly = technicianModal.anomaly
  if (!canAssignTechnician.value || !anomaly || technicianModal.saving) return

  technicianModal.error = ''
  technicianModal.saving = true
  updatingId.value = anomaly.id

  const label = getAnomalyLabel(anomaly)
  const name = technicianForm.name.trim()
  const email = technicianForm.email.trim()

  try {
    const updated = await assignAnomaly(anomaly.id, { name, email })
    const assignedName = updated?.technician_name || name

    closeTechnicianModal()
    feedbackSuccess.value = `Técnico "${assignedName}" atribuído a "${label}". Estado atualizado para Atribuída.`
    await Promise.all([loadAnomalies({ silent: true, page: currentPage.value }), refreshSummary()])
  } catch (err) {
    technicianModal.error = err?.message || 'Não foi possível guardar os dados do técnico.'
  } finally {
    technicianModal.saving = false
    updatingId.value = null
  }
}

function handleRemoveTechnician(anomaly) {
  if (!canAssignTechnician.value || anomaly.is_resolved || !anomaly.technician_id) return

  openDropdownKey.value = null
  feedbackError.value = ''
  feedbackSuccess.value = ''

  removeTechConfirm.anomaly = anomaly
  removeTechConfirm.open = true
}

async function executeRemoveTechnician() {
  const anomaly = removeTechConfirm.anomaly
  if (!canAssignTechnician.value || !anomaly || removeTechConfirm.loading) return

  removeTechConfirm.loading = true
  updatingId.value = anomaly.id

  const label = getAnomalyLabel(anomaly)

  try {
    await unassignAnomaly(anomaly.id)
    removeTechConfirm.open = false
    removeTechConfirm.anomaly = null
    feedbackSuccess.value = `Associação de técnico removida de "${label}". Estado atualizado para Verificada.`
    await Promise.all([loadAnomalies({ silent: true, page: currentPage.value }), refreshSummary()])
  } catch (err) {
    removeTechConfirm.open = false
    removeTechConfirm.anomaly = null
    feedbackError.value = err?.message || 'Não foi possível remover o técnico.'
    await Promise.all([loadAnomalies({ silent: true, page: currentPage.value }), refreshSummary()])
  } finally {
    removeTechConfirm.loading = false
    updatingId.value = null
  }
}

async function handleRowStatusSelect(anomaly, nextStatus) {
  openDropdownKey.value = null
  if (nextStatus === anomaly.status) return
  if (!canChangeStatus.value) return

  feedbackError.value = ''
  feedbackSuccess.value = ''
  updatingId.value = anomaly.id

  const label = getAnomalyLabel(anomaly)

  try {
    if (nextStatus === 'verified') {
      await verifyAnomaly(anomaly.id)
    } else if (nextStatus === 'detected' && anomaly.status === 'verified') {
      await unverifyAnomaly(anomaly.id)
    } else if (nextStatus === 'in_progress') {
      await startAnomaly(anomaly.id)
    } else if (nextStatus === 'resolved') {
      await resolveAnomaly(anomaly.id)
    } else {
      throw new Error('Transição de estado não suportada pela API.')
    }

    feedbackSuccess.value =
      nextStatus === 'resolved'
        ? `"${label}" marcada como resolvida.`
        : `Estado de "${label}" atualizado para ${formatStatusLabel(nextStatus)}.`
    await Promise.all([loadAnomalies({ silent: true, page: currentPage.value }), refreshSummary()])
  } catch (err) {
    feedbackError.value = err?.message || 'Não foi possível atualizar o estado.'
    await Promise.all([loadAnomalies({ silent: true, page: currentPage.value }), refreshSummary()])
  } finally {
    updatingId.value = null
  }
}

function handleClickOutside(event) {
  if (!openDropdownKey.value) return

  if (openDropdownKey.value === 'filter-status') {
    if (!statusFilterDropdownRef.value?.contains(event.target)) {
      openDropdownKey.value = null
    }
    return
  }

  if (openDropdownKey.value === 'filter-type') {
    if (!typeFilterDropdownRef.value?.contains(event.target)) {
      openDropdownKey.value = null
    }
    return
  }

  if (openDropdownKey.value.startsWith('row-status-')) {
    const id = Number(openDropdownKey.value.replace('row-status-', ''))
    const el = rowStatusDropdownRefs.get(id)
    if (!el?.contains(event.target)) {
      openDropdownKey.value = null
    }
  }
}

function handleKeyDown(event) {
  if (event.key === 'Escape') {
    openDropdownKey.value = null
  }
}

function formatTypeLabel(type) {
  const map = {
    temperature: 'THERMAL',
    noise: 'ACOUSTIC',
    smoke: 'SMOKE',
    oil: 'OIL',
  }
  return map[type] || String(type || '').toUpperCase()
}

function formatAnomalyTitle(anomaly) {
  const titles = {
    temperature: 'Temperatura acima do limite',
    noise: 'Padrão acústico anormal',
    smoke: 'Deteção de fumo',
    oil: 'Fuga de óleo',
  }
  return titles[anomaly.type] || 'Anomalia detetada'
}

function formatReadingValue(anomaly) {
  if (anomaly.type === 'temperature' && anomaly.registered_temperature != null) {
    return `${anomaly.registered_temperature}°C`
  }
  if (anomaly.type === 'noise' && anomaly.registered_noise != null) {
    return `${anomaly.registered_noise} dB`
  }
  return anomaly.is_resolved ? 'Alerta resolvido' : 'Alerta ativo'
}

function formatLimitValue(anomaly) {
  if (anomaly.type === 'temperature' && anomaly.max_temperature != null) {
    return `Limite: ${anomaly.max_temperature}°C`
  }
  if (anomaly.type === 'noise' && anomaly.max_noise != null) {
    return `Referência: ${anomaly.max_noise} dB`
  }
  return anomaly.is_resolved ? 'Inspeção concluída' : 'Inspeção requerida'
}

function formatStatusLabel(status) {
  const labels = {
    detected: 'Detetada',
    verified: 'Verificada',
    assigned: 'Atribuída',
    in_progress: 'Em curso',
    resolved: 'Resolvida',
  }
  return labels[status] || status
}

function getAnomalyMediaUrl(anomaly) {
  const raw = anomaly?.image_url || anomaly?.media_url || ''
  return typeof raw === 'string' ? raw.trim() : ''
}

function markMediaBroken(id) {
  if (id != null) brokenMediaIds[id] = true
}

function hasAnomalyMedia(anomaly) {
  return (
    Boolean(getAnomalyMediaUrl(anomaly)) &&
    MEDIA_ANOMALY_TYPES.has(anomaly.type) &&
    !brokenMediaIds[anomaly.id]
  )
}

function isVideoMedia(path) {
  const cleanUrl = String(path || '').split('?')[0]
  return /\.(mp4|webm|ogg|mov)$/i.test(cleanUrl)
}

function getStatusPillClass(status) {
  const classes = {
    detected: 'bg-[#fee2e2] text-[#b91c1c] dark:bg-red-500/20 dark:text-red-400',
    verified: 'bg-[#ede9fe] text-[#6d28d9] dark:bg-violet-500/20 dark:text-violet-300',
    assigned: 'bg-[#dbeafe] text-[#1d4ed8] dark:bg-blue-500/20 dark:text-blue-300',
    in_progress: 'bg-[#fef3c7] text-[#b45309] dark:bg-amber-500/20 dark:text-amber-300',
    resolved: 'bg-[#dcfce7] text-[#15803d] dark:bg-emerald-500/20 dark:text-emerald-400',
  }
  return classes[status] || 'bg-[#e2e8f0] text-[#334155] dark:bg-slate-800 dark:text-slate-300'
}

function getTypeBadgeClass(type) {
  const classes = {
    temperature: 'bg-[#fee2e2] text-[#dc2626] dark:bg-red-500/20 dark:text-red-400',
    noise: 'bg-[#fef3c7] text-[#b45309] dark:bg-amber-500/20 dark:text-amber-400',
    smoke: 'bg-[#e2e8f0] text-[#1e293b] dark:bg-slate-800 dark:text-slate-200',
    oil: 'bg-[#dbeafe] text-[#1d4ed8] dark:bg-blue-500/20 dark:text-blue-400',
  }
  return classes[type] || 'bg-[#e2e8f0] text-[#1e293b] dark:bg-slate-800 dark:text-slate-200'
}

watch(
  [
    selectedFactoryId,
    () => currentEnterprise.value?.id,
    resolutionFilter,
    statusFilter,
    typeFilter,
  ],
  () => {
    if (!isMounted) return
    currentPage.value = 1
    isMergedFocusList.value = false
    feedbackSuccess.value = ''
    loadAnomalies({ silent: true, page: 1 })
  }
)

watch(searchQuery, (nextVal) => {
  if (!isMounted) return
  if (searchDebounceTimer) clearTimeout(searchDebounceTimer)
  searchDebounceTimer = setTimeout(() => {
    const trimmed = String(nextVal || '').trim()
    if (trimmed === appliedSearch.value) return
    appliedSearch.value = trimmed
    currentPage.value = 1
    isMergedFocusList.value = false
    feedbackSuccess.value = ''
    loadAnomalies({ silent: true, page: 1 })
  }, 300)
})

watch(
  () => [route.query.anomalyId, route.query.factoryId],
  ([newId, newFactoryId]) => {
    resolvedFocusId = null
    if (!newId) return

    if (
      newFactoryId &&
      selectedFactoryId.value !== 'all' &&
      String(selectedFactoryId.value) !== String(newFactoryId)
    ) {
      selectedFactoryId.value = Number(newFactoryId) || newFactoryId
    }

    resolutionFilter.value = 'all'
    statusFilter.value = 'all'
    typeFilter.value = 'all'
    searchQuery.value = ''
    appliedSearch.value = ''
    isMergedFocusList.value = false

    if (isMounted) {
      loadAnomalies({ silent: true, page: 1 })
    }
  },
  { immediate: true }
)

onMounted(() => {
  isMounted = true
  document.addEventListener('click', handleClickOutside)
  document.addEventListener('keydown', handleKeyDown)
  loadAnomalies({ page: 1 })
})

onBeforeUnmount(() => {
  isMounted = false
  document.removeEventListener('click', handleClickOutside)
  document.removeEventListener('keydown', handleKeyDown)
  if (highlightTimer) clearTimeout(highlightTimer)
  if (focusRetryTimer) clearTimeout(focusRetryTimer)
  if (searchDebounceTimer) clearTimeout(searchDebounceTimer)
})
</script>