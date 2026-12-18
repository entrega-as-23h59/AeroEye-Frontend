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
            " @click="resolutionFilter = 'all'">
          Todas
        </button>
        <button type="button" class="cursor-pointer rounded-[8px] px-3 py-1.5 text-[12px] font-semibold transition"
          :class="resolutionFilter === 'active'
            ? 'bg-white text-[#0f172a] shadow-[0_1px_2px_rgba(15,23,42,0.08)] dark:bg-slate-800 dark:text-slate-100'
            : 'text-[#475569] hover:text-[#0f172a] dark:text-slate-400 dark:hover:text-slate-200'
            " @click="resolutionFilter = 'active'">
          Ativas
        </button>
        <button type="button" class="cursor-pointer rounded-[8px] px-3 py-1.5 text-[12px] font-semibold transition"
          :class="resolutionFilter === 'resolved'
            ? 'bg-white text-[#0f172a] shadow-[0_1px_2px_rgba(15,23,42,0.08)] dark:bg-slate-800 dark:text-slate-100'
            : 'text-[#475569] hover:text-[#0f172a] dark:text-slate-400 dark:hover:text-slate-200'
            " @click="resolutionFilter = 'resolved'">
          Resolvidas
        </button>
      </div>

      <div class="flex flex-wrap items-center gap-2.5">
        <div ref="statusFilterDropdownRef" class="relative">
          <button type="button" :aria-expanded="openDropdownKey === 'filter-status'"
            class="inline-flex h-9 cursor-pointer items-center justify-between gap-2 rounded-[10px] border border-[#cbd5e1] bg-white px-3 text-[12.5px] font-semibold text-[#1e293b] transition hover:border-[#94a3b8] hover:bg-[#f8fafc] focus:border-[#1d4ed8] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800/70 dark:focus:border-blue-500"
            @click="toggleDropdown('filter-status')">
            <span>{{ selectedStatusFilterLabel }}</span>
            <ChevronDown :size="14"
              class="shrink-0 text-[#64748b] transition-transform duration-150 dark:text-slate-400"
              :class="{ 'rotate-180': openDropdownKey === 'filter-status' }" />
          </button>

          <div v-if="openDropdownKey === 'filter-status'"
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

    <div v-else-if="anomalies.length === 0"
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
            <video v-if="isVideoMedia(anomaly.media_path)" :src="anomaly.media_path" muted playsinline
              class="h-full w-full object-cover transition duration-150 group-hover:scale-105"
              @error="brokenMediaIds.add(anomaly.id)" />
            <img v-else :src="anomaly.media_path" :alt="formatAnomalyTitle(anomaly)"
              class="h-full w-full object-cover transition duration-150 group-hover:scale-105"
              @error="brokenMediaIds.add(anomaly.id)" />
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
            <div class="text-[18px] font-bold text-[#dc2626] dark:text-red-400">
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
                title="Editar dados do técnico" :disabled="updatingId === anomaly.id"
                class="inline-flex h-[30px] cursor-pointer items-center gap-[5px] rounded-[8px] border border-[#cbd5e1] bg-white px-[10px] text-[12px] font-semibold text-[#1e293b] transition-[background,border-color] duration-150 hover:border-[#94a3b8] hover:bg-[#f8fafc] disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-700"
                @click="openEditTechnicianModal(anomaly)">
                <Pencil :size="13" />
                Editar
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

      <div v-if="totalPages > 1"
        class="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-[#cbd5e1] bg-white px-4 py-3 text-[12.5px] text-[#475569] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
        <span>
          A mostrar <strong class="text-[#0f172a] dark:text-slate-100">{{ paginationStart }}–{{ paginationEnd
            }}</strong> de
          <strong class="text-[#0f172a] dark:text-slate-100">{{ anomalies.length }}</strong> anomalias
        </span>

        <div class="flex items-center gap-2">
          <button type="button" :disabled="currentPage <= 1"
            class="h-8 cursor-pointer rounded-[8px] border border-[#cbd5e1] bg-white px-3 text-[12px] font-semibold text-[#0f172a] transition hover:bg-[#f8fafc] disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            @click="goToPage(currentPage - 1)">
            Anterior
          </button>

          <span class="px-2 font-semibold text-[#0f172a] dark:text-slate-200">
            Página {{ currentPage }} de {{ totalPages }}
          </span>

          <button type="button" :disabled="currentPage >= totalPages"
            class="h-8 cursor-pointer rounded-[8px] border border-[#cbd5e1] bg-white px-3 text-[12px] font-semibold text-[#0f172a] transition hover:bg-[#f8fafc] disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            @click="goToPage(currentPage + 1)">
            Seguinte
          </button>
        </div>
      </div>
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
              {{ technicianModal.mode === 'edit' ? 'DADOS DO TÉCNICO' : 'ATRIBUIÇÃO DE ANOMALIA' }}
            </span>
            <h2 class="m-0 text-[17px] font-bold text-[#0f172a] dark:text-slate-100">
              {{ technicianModal.mode === 'edit' ? 'Editar técnico' : 'Criar e atribuir técnico' }}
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
            <input id="tech-modal-name" v-model="technicianForm.name" type="text"
              :required="technicianModal.mode === 'create'" placeholder="Ex.: Rui Almeida"
              class="h-9 rounded-[10px] border border-[#cbd5e1] bg-white px-3 text-[12.5px] text-[#0f172a] placeholder:text-[#64748b] focus:border-[#1d4ed8] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500"
              @input="technicianModal.info = ''" />
          </div>

          <div class="flex flex-col gap-1">
            <label for="tech-modal-email" class="text-[12px] font-semibold text-[#1e293b] dark:text-slate-300">
              Email
            </label>
            <input id="tech-modal-email" v-model="technicianForm.email" type="email"
              :required="technicianModal.mode === 'create'" placeholder="tecnico@exemplo.pt"
              class="h-9 rounded-[10px] border border-[#cbd5e1] bg-white px-3 text-[12.5px] text-[#0f172a] placeholder:text-[#64748b] focus:border-[#1d4ed8] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500"
              @input="technicianModal.info = ''" />
          </div>

          <div v-if="technicianModal.mode === 'edit'"
            class="flex flex-col gap-2.5 rounded-[12px] border border-[#cbd5e1] bg-[#f8fafc] p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
            <div>
              <div class="text-[13px] font-bold text-[#0f172a] dark:text-slate-100">
                Palavra-passe
              </div>
              <p class="mt-0.5 mb-0 text-[12px] text-[#475569] dark:text-slate-400">
                Enviar email para o utilizador alterar a palavra-passe.
              </p>
            </div>

            <div>
              <button type="button" :disabled="technicianModal.saving || technicianModal.sendingReset"
                class="inline-flex h-9 cursor-pointer items-center justify-center rounded-[10px] border border-[#cbd5e1] bg-white px-3.5 text-[12.5px] font-semibold text-[#1d4ed8] transition hover:bg-[#eff6ff] disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800/80 dark:text-blue-400 dark:hover:bg-slate-800"
                @click="handleSendPasswordResetEmail">
                {{ technicianModal.sendingReset ? 'A enviar...' : 'Enviar email' }}
              </button>
            </div>

            <p v-if="technicianModal.info"
              class="m-0 text-[12.5px] font-semibold text-[#15803d] dark:text-emerald-400"
              role="status">
              {{ technicianModal.info }}
            </p>
          </div>

          <p v-else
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
            <button type="submit" :disabled="technicianModal.saving || technicianModal.sendingReset"
              class="h-9 cursor-pointer rounded-[10px] border-0 bg-[#1d4ed8] px-4 text-[12.5px] font-semibold text-white hover:bg-[#1e40af] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-blue-600 dark:hover:bg-blue-500">
              {{
                technicianModal.saving
                  ? 'A guardar...'
                  : technicianModal.mode === 'edit'
                    ? 'Guardar alterações'
                    : 'Guardar e atribuir'
              }}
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
            <video v-if="isVideoMedia(previewAnomaly.media_path)" :src="previewAnomaly.media_path" controls autoplay
              playsinline class="max-h-[75vh] w-full object-contain" @error="brokenMediaIds.add(previewAnomaly.id)" />
            <img v-else :src="previewAnomaly.media_path" :alt="formatAnomalyTitle(previewAnomaly)"
              class="max-h-[75vh] w-full object-contain" @error="brokenMediaIds.add(previewAnomaly.id)" />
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
      v-model:open="editTechConfirm.open"
      eyebrow="CONFIRMAR ALTERAÇÕES"
      title="Guardar alterações do técnico"
      :message="`Tem a certeza de que pretende guardar as alterações nos dados do técnico &quot;${editTechConfirm.payload?.name || editTechConfirm.anomaly?.technician_name || technicianForm.name}&quot;?`"
      confirm-text="Sim, guardar"
      cancel-text="Cancelar"
      loading-text="A guardar..."
      :loading="editTechConfirm.loading"
      variant="warning"
      @confirm="executeEditTechnician"
    />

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
  Pencil,
  Search,
  Thermometer,
  Trash2,
  UserPlus,
  Volume2,
  X,
} from '@lucide/vue'
import { useOperationsContext } from '../composables/useOperationsContext'
import { getAnomalies, updateAnomaly } from '../data/mockAnomalies'
import {
  createUser,
  requestUserPasswordResetEmail,
  updateUser,
} from '../data/mockManagement/mockUsers'
import { getSession } from '../data/mockAuth'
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

const statusFilterOptions = [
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
const loading = ref(false)
const updatingId = ref(null)
const feedbackError = ref('')
const feedbackSuccess = ref('')
const highlightedAnomalyId = ref(null)

const resolutionFilter = ref('all')
const statusFilter = ref('all')
const typeFilter = ref('all')
const searchQuery = ref('')

const openDropdownKey = ref(null)
const statusFilterDropdownRef = ref(null)
const typeFilterDropdownRef = ref(null)
const rowStatusDropdownRefs = new Map()

const previewAnomaly = ref(null)
const brokenMediaIds = reactive(new Set())

const technicianModal = reactive({
  open: false,
  mode: 'create',
  anomaly: null,
  saving: false,
  sendingReset: false,
  info: '',
  error: '',
})

const technicianForm = reactive({
  name: '',
  email: '',
})

const editTechConfirm = reactive({
  open: false,
  loading: false,
  anomaly: null,
  payload: null,
})

const removeTechConfirm = reactive({
  open: false,
  loading: false,
  anomaly: null,
})

let latestLoadId = 0
let highlightTimer = null

const activeUser = computed(() => getSession()?.user || null)
const role = computed(() => activeUser.value?.role || null)
const isOperator = computed(() => role.value === 'operator')
const canAssignTechnician = computed(() =>
  ['admin', 'manager'].includes(role.value)
)
const canChangeStatus = computed(() =>
  ['admin', 'manager', 'operator'].includes(role.value)
)

const selectedStatusFilterLabel = computed(
  () =>
    statusFilterOptions.find((o) => o.value === statusFilter.value)?.label ||
    'Todos os estados'
)

const selectedTypeFilterLabel = computed(
  () =>
    typeFilterOptions.find((o) => o.value === typeFilter.value)?.label ||
    'Todos os tipos'
)

const totalPages = computed(() =>
  Math.max(1, Math.ceil(anomalies.value.length / PAGE_SIZE))
)

const paginatedAnomalies = computed(() => {
  const start = (currentPage.value - 1) * PAGE_SIZE
  return anomalies.value.slice(start, start + PAGE_SIZE)
})

const paginationStart = computed(() => {
  if (anomalies.value.length === 0) return 0
  return (currentPage.value - 1) * PAGE_SIZE + 1
})

const paginationEnd = computed(() =>
  Math.min(anomalies.value.length, currentPage.value * PAGE_SIZE)
)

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
  if (anomaly.status === 'verified') {
    return allStatusOptions.filter((o) =>
      ['verified', 'detected'].includes(o.value)
    )
  }

  if (isOperator.value) {
    if (anomaly.status === 'detected') {
      return allStatusOptions.filter((o) =>
        ['detected', 'verified'].includes(o.value)
      )
    }
    return allStatusOptions.filter((o) => o.value === anomaly.status)
  }

  if (anomaly.status === 'detected') {
    return allStatusOptions.filter((o) =>
      ['detected', 'verified'].includes(o.value)
    )
  }

  return allStatusOptions.filter((o) =>
    [anomaly.status, 'in_progress', 'resolved'].includes(o.value)
  )
}

function isRowStatusDisabled(anomaly) {
  return (
    !canChangeStatus.value ||
    anomaly.is_resolved ||
    updatingId.value === anomaly.id ||
    getStatusOptionsForAnomaly(anomaly).length <= 1
  )
}

function goToPage(page) {
  const clamped = Math.min(Math.max(1, page), totalPages.value)
  currentPage.value = clamped
}

async function focusRequestedAnomaly() {
  const rawId = route.query.anomalyId
  if (rawId == null || String(rawId).trim() === '') return

  const targetId = String(rawId)
  const targetIndex = anomalies.value.findIndex((a) => String(a.id) === targetId)
  if (targetIndex !== -1) {
    currentPage.value = Math.floor(targetIndex / PAGE_SIZE) + 1
  }

  await nextTick()
  setTimeout(() => {
    const el = document.getElementById(`anomaly-${targetId}`)
    if (!el) return

    el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    highlightedAnomalyId.value = targetId

    if (highlightTimer) clearTimeout(highlightTimer)
    highlightTimer = setTimeout(() => {
      highlightedAnomalyId.value = null
    }, 3500)
  }, 80)
}

async function loadAnomalies({ silent = false } = {}) {
  const requestId = ++latestLoadId
  if (!silent || anomalies.value.length === 0) {
    loading.value = true
  }
  feedbackError.value = ''

  try {
    const data = await getAnomalies({
      factoryId: selectedFactoryId.value,
      enterpriseId: currentEnterprise.value?.id ?? null,
      resolutionFilter: resolutionFilter.value,
      statusFilter: statusFilter.value,
      typeFilter: typeFilter.value,
      search: searchQuery.value,
    })
    if (requestId !== latestLoadId) return
    anomalies.value = data.anomalies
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
      'Esta anomalia já tem um técnico atribuído. Use Editar ou Remover antes de atribuir outro.'
    return
  }
  if (anomaly.status !== 'verified') {
    feedbackError.value = 'Só é possível atribuir um técnico a anomalias no estado Verificada.'
    return
  }
  openDropdownKey.value = null
  feedbackError.value = ''
  feedbackSuccess.value = ''
  technicianModal.info = ''
  technicianModal.error = ''
  technicianModal.saving = false
  technicianModal.sendingReset = false
  technicianModal.mode = 'create'
  technicianModal.anomaly = anomaly
  technicianForm.name = ''
  technicianForm.email = ''
  technicianModal.open = true
}

function openEditTechnicianModal(anomaly) {
  if (!canAssignTechnician.value || anomaly.is_resolved || !anomaly.technician_id) return
  openDropdownKey.value = null
  feedbackError.value = ''
  feedbackSuccess.value = ''
  technicianModal.info = ''
  technicianModal.error = ''
  technicianModal.saving = false
  technicianModal.sendingReset = false
  technicianModal.mode = 'edit'
  technicianModal.anomaly = anomaly
  technicianForm.name = anomaly.technician_name || ''
  technicianForm.email = anomaly.technician_email || ''
  technicianModal.open = true
}

function closeTechnicianModal() {
  technicianModal.open = false
  technicianModal.mode = 'create'
  technicianModal.anomaly = null
  technicianModal.saving = false
  technicianModal.sendingReset = false
  technicianModal.info = ''
  technicianModal.error = ''
}

async function handleSendPasswordResetEmail() {
  const anomaly = technicianModal.anomaly
  if (!canAssignTechnician.value || !anomaly?.technician_id || technicianModal.sendingReset) return

  technicianModal.info = ''
  technicianModal.error = ''
  technicianModal.sendingReset = true

  try {
    const result = await requestUserPasswordResetEmail(anomaly.technician_id)
    const targetEmail =
      result?.email ||
      String(technicianForm.email || '').trim().toLowerCase() ||
      String(anomaly.technician_email || '').trim().toLowerCase()

    technicianModal.info = targetEmail
      ? `Email de alteração de palavra-passe enviado para ${targetEmail}.`
      : 'Email de alteração de palavra-passe enviado.'
  } catch (err) {
    technicianModal.error =
      err?.message || 'Não foi possível enviar o email para alterar a palavra-passe.'
  } finally {
    technicianModal.sendingReset = false
  }
}

async function handleSubmitTechnicianModal() {
  const anomaly = technicianModal.anomaly
  if (!canAssignTechnician.value || !anomaly || technicianModal.saving) return

  technicianModal.info = ''
  technicianModal.error = ''

  if (technicianModal.mode === 'edit' && anomaly.technician_id) {
    const currentName = String(anomaly.technician_name || '').trim()
    const currentEmail = String(anomaly.technician_email || '').trim().toLowerCase()
    const nextName = String(technicianForm.name || '').trim()
    const nextEmail = String(technicianForm.email || '').trim().toLowerCase()

    const payload = {}
    if (nextName && nextName !== currentName) {
      payload.name = nextName
    }
    if (nextEmail && nextEmail !== currentEmail) {
      payload.email = nextEmail
    }

    if (Object.keys(payload).length === 0) {
      technicianModal.info = 'Não foram detetadas alterações nos dados do técnico.'
      return
    }

    editTechConfirm.anomaly = anomaly
    editTechConfirm.payload = payload
    editTechConfirm.open = true
    return
  }

  technicianModal.saving = true
  updatingId.value = anomaly.id

  const label = getAnomalyLabel(anomaly)

  try {
    const createdTech = await createUser({
      name: technicianForm.name,
      email: technicianForm.email,
      role: 'technician',
    })

    await updateAnomaly(anomaly.id, {
      technicianId: createdTech.id,
    })

    closeTechnicianModal()
    feedbackSuccess.value = `Técnico "${createdTech.name}" atribuído a "${label}". Estado atualizado para Atribuída.`
    await Promise.all([loadAnomalies({ silent: true }), refreshSummary()])
  } catch (err) {
    technicianModal.error = err?.message || 'Não foi possível guardar os dados do técnico.'
  } finally {
    technicianModal.saving = false
    updatingId.value = null
  }
}

async function executeEditTechnician() {
  const anomaly = editTechConfirm.anomaly
  const payload = editTechConfirm.payload
  if (!canAssignTechnician.value || !anomaly?.technician_id || !payload || editTechConfirm.loading) return

  editTechConfirm.loading = true
  technicianModal.saving = true
  updatingId.value = anomaly.id

  const fallbackName = String(anomaly.technician_name || '').trim()

  try {
    const updatedTech = await updateUser(anomaly.technician_id, payload)

    anomalies.value = anomalies.value.map((a) =>
      a.id === anomaly.id
        ? {
            ...a,
            technician_name: updatedTech?.name ?? (payload.name || a.technician_name),
            technician_email: updatedTech?.email ?? (payload.email || a.technician_email),
          }
        : a
    )

    editTechConfirm.open = false
    editTechConfirm.anomaly = null
    editTechConfirm.payload = null
    closeTechnicianModal()
    feedbackSuccess.value = `Dados do técnico "${updatedTech?.name ?? (payload.name || fallbackName)}" atualizados.`
    await loadAnomalies({ silent: true })
  } catch (err) {
    editTechConfirm.open = false
    editTechConfirm.anomaly = null
    editTechConfirm.payload = null
    technicianModal.error = err?.message || 'Não foi possível guardar os dados do técnico.'
  } finally {
    editTechConfirm.loading = false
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
    await updateAnomaly(anomaly.id, {
      technicianId: null,
    })
    removeTechConfirm.open = false
    removeTechConfirm.anomaly = null
    feedbackSuccess.value = `Associação de técnico removida de "${label}". Estado atualizado para Verificada.`
    await Promise.all([loadAnomalies({ silent: true }), refreshSummary()])
  } catch (err) {
    removeTechConfirm.open = false
    removeTechConfirm.anomaly = null
    feedbackError.value = err?.message || 'Não foi possível remover o técnico.'
    await Promise.all([loadAnomalies({ silent: true }), refreshSummary()])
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
    await updateAnomaly(anomaly.id, {
      status: nextStatus,
    })
    feedbackSuccess.value =
      nextStatus === 'resolved'
        ? `"${label}" marcada como resolvida.`
        : `Estado de "${label}" atualizado para ${formatStatusLabel(nextStatus)}.`
    await Promise.all([loadAnomalies({ silent: true }), refreshSummary()])
  } catch (err) {
    feedbackError.value = err?.message || 'Não foi possível atualizar o estado.'
    await Promise.all([loadAnomalies({ silent: true }), refreshSummary()])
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
  return 'Alerta ativo'
}

function formatLimitValue(anomaly) {
  if (anomaly.type === 'temperature' && anomaly.max_temperature != null) {
    return `Limite: ${anomaly.max_temperature}°C`
  }
  if (anomaly.type === 'noise' && anomaly.max_noise != null) {
    return `Referência: ${anomaly.max_noise} dB`
  }
  return 'Inspeção requerida'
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

function hasAnomalyMedia(anomaly) {
  return (
    Boolean(anomaly?.media_path) &&
    MEDIA_ANOMALY_TYPES.has(anomaly.type) &&
    !brokenMediaIds.has(anomaly.id)
  )
}

function isVideoMedia(path) {
  return /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(String(path || ''))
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
    searchQuery,
  ],
  () => {
    currentPage.value = 1
    feedbackSuccess.value = ''
    loadAnomalies({ silent: true })
  }
)

watch(
  () => route.query.anomalyId,
  (newId) => {
    if (!newId) return
    resolutionFilter.value = 'all'
    statusFilter.value = 'all'
    typeFilter.value = 'all'
    searchQuery.value = ''
    focusRequestedAnomaly()
  },
  { immediate: true }
)

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
  document.addEventListener('keydown', handleKeyDown)
  loadAnomalies()
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleClickOutside)
  document.removeEventListener('keydown', handleKeyDown)
  if (highlightTimer) clearTimeout(highlightTimer)
})
</script>