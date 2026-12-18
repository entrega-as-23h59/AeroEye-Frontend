<template>
  <section class="flex w-full flex-col gap-5">
    <header class="flex flex-wrap items-center justify-between gap-4">
      <div class="flex flex-wrap items-center gap-7">
        <div class="shrink-0">
          <span class="mb-1 block text-[11px] font-bold tracking-[0.08em] text-[#1d4ed8] uppercase dark:text-blue-400">
            {{ headerEyebrow }}
          </span>
          <h1 class="m-0 text-[28px] font-bold tracking-[-0.02em] text-[#0f172a] dark:text-slate-100">
            Máquinas
          </h1>
          <p class="mt-1 mb-0 text-[13.5px] text-[#475569] dark:text-slate-400">
            {{ headerSubtitle }}
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <div class="relative inline-flex items-center">
            <Search :size="15" class="pointer-events-none absolute left-3 text-[#64748b] dark:text-slate-400" />
            <input v-model="searchQuery" type="search" placeholder="Pesquisar máquina..."
              class="h-10 w-full min-w-0 rounded-[12px] border border-[#cbd5e1] bg-white pr-[14px] pl-9 text-[13px] text-[#0f172a] shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-[border-color,box-shadow] duration-150 placeholder:text-[#64748b] focus:border-[#1d4ed8] focus:shadow-[0_0_0_3px_rgba(29,78,216,0.12)] focus:outline-none sm:w-auto sm:min-w-[260px] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500 dark:focus:shadow-[0_0_0_3px_rgba(59,130,246,0.2)]" />
          </div>

          <button v-if="canManageMachines" type="button"
            class="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[12px] border border-[#cbd5e1] bg-white pr-[14px] pl-2 text-[12.5px] font-bold text-[#0f172a] shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-[background,border-color] duration-150 hover:border-[#94a3b8] hover:bg-[#f8fafc] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-slate-600 dark:hover:bg-slate-800"
            @click="openCreateModal">
            <span
              class="inline-flex h-[26px] w-[26px] items-center justify-center rounded-full bg-[#dbeafe] text-[#1d4ed8] dark:bg-blue-500/20 dark:text-blue-400">
              <Plus :size="14" />
            </span>
            <span>Nova máquina</span>
          </button>
        </div>
      </div>

      <NotificationBell />
    </header>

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
      A carregar máquinas...
    </div>

    <div v-else-if="machines.length === 0"
      class="rounded-[16px] border border-[#cbd5e1] bg-white px-5 py-7 text-center text-[13px] font-medium text-[#475569] shadow-[0_1px_3px_rgba(15,23,42,0.04)] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
      Não existem máquinas para o filtro atual.
    </div>

    <div v-else class="flex flex-col gap-4">
      <div
        class="overflow-x-auto rounded-[16px] border border-[#cbd5e1] bg-white shadow-[0_1px_3px_rgba(15,23,42,0.05)] dark:border-slate-800 dark:bg-slate-900">
        <table class="w-full border-collapse">
          <thead>
            <tr>
              <th
                class="border-b border-[#cbd5e1] bg-[#f8fafc] px-4 py-3 text-left text-[11px] font-bold tracking-[0.06em] text-[#475569] uppercase dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-400">
                Máquina
              </th>
              <th
                class="border-b border-[#cbd5e1] bg-[#f8fafc] px-4 py-3 text-left text-[11px] font-bold tracking-[0.06em] text-[#475569] uppercase dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-400">
                Estado
              </th>
              <th
                class="border-b border-[#cbd5e1] bg-[#f8fafc] px-4 py-3 text-left text-[11px] font-bold tracking-[0.06em] text-[#475569] uppercase dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-400">
                Temperatura
              </th>
              <th
                class="border-b border-[#cbd5e1] bg-[#f8fafc] px-4 py-3 text-left text-[11px] font-bold tracking-[0.06em] text-[#475569] uppercase dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-400">
                Ruído
              </th>
              <th
                class="border-b border-[#cbd5e1] bg-[#f8fafc] px-4 py-3 text-left text-[11px] font-bold tracking-[0.06em] text-[#475569] uppercase dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-400">
                Fábrica
              </th>
              <th
                class="w-[310px] border-b border-[#cbd5e1] bg-[#f8fafc] px-4 py-3 text-center text-[11px] font-bold tracking-[0.06em] text-[#475569] uppercase dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-400">
                Ação
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="machine in paginatedMachines" :key="machine.id"
              class="cursor-pointer transition-[background] duration-150 hover:bg-[#f8fafc] [&:last-child>td]:border-b-0 dark:hover:bg-slate-800/70"
              @click="openMetricsModal(machine)">
              <td
                class="border-b border-[#cbd5e1] px-4 py-[13px] text-left align-middle text-[13px] text-[#334155] dark:border-slate-800 dark:text-slate-300">
                <div class="flex items-center gap-3">
                  <div
                    class="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#e2e8f0] text-[#1e293b] dark:bg-slate-800 dark:text-slate-200">
                    <Factory :size="17" />
                  </div>
                  <div class="flex min-w-0 flex-col gap-0.5">
                    <strong class="text-[13.5px] font-bold text-[#0f172a] dark:text-slate-100">
                      {{ machine.location }}
                    </strong>
                    <span class="text-[11.5px] font-medium text-[#475569] dark:text-slate-400">
                      {{ machine.code }}{{ machine.zone ? ` · ${machine.zone}` : '' }}
                    </span>
                  </div>
                </div>
              </td>

              <td
                class="border-b border-[#cbd5e1] px-4 py-[13px] text-left align-middle text-[13px] text-[#334155] dark:border-slate-800 dark:text-slate-300">
                <div class="flex flex-col items-start gap-1">
                  <span
                    class="inline-flex items-center gap-1.5 rounded-full px-[10px] py-1 text-[11.5px] font-semibold whitespace-nowrap"
                    :class="machine.has_open_anomaly
                      ? 'bg-[#fee2e2] text-[#b91c1c] dark:bg-red-500/20 dark:text-red-400'
                      : 'bg-[#dcfce7] text-[#15803d] dark:bg-emerald-500/20 dark:text-emerald-400'
                      ">
                    <span class="inline-block h-1.5 w-1.5 rounded-full"
                      :class="machine.has_open_anomaly ? 'bg-[#dc2626] dark:bg-red-400' : 'bg-[#16a34a] dark:bg-emerald-400'"></span>
                    {{ machine.has_open_anomaly ? 'Com anomalia' : 'Operacional' }}
                  </span>

                  <div v-if="machine.has_open_anomaly" class="flex flex-col gap-0.5">
                    <span v-for="type in (machine.open_anomaly_types?.length
                      ? machine.open_anomaly_types
                      : [machine.open_anomaly_type].filter(Boolean))" :key="type"
                      class="text-[11px] font-semibold text-[#991b1b] dark:text-red-300">
                      {{ formatAnomalyCause(type) }}
                    </span>
                  </div>
                </div>
              </td>

              <td
                class="border-b border-[#cbd5e1] px-4 py-[13px] text-left align-middle text-[13px] text-[#334155] dark:border-slate-800 dark:text-slate-300">
                <div class="flex flex-col gap-0.5">
                  <strong class="text-[13px] font-bold" :class="machine.temperature == null
                    ? 'font-medium text-[#64748b] dark:text-slate-500'
                    : isTemperatureExceeded(machine)
                      ? 'text-[#dc2626] dark:text-red-400'
                      : 'text-[#0f172a] dark:text-slate-100'
                    ">
                    {{ formatTemp(machine.temperature) }}
                  </strong>
                  <span class="text-[11.5px] font-medium text-[#475569] dark:text-slate-400">
                    Máx: {{ formatTemp(machine.max_temperature) }}
                  </span>
                </div>
              </td>

              <td
                class="border-b border-[#cbd5e1] px-4 py-[13px] text-left align-middle text-[13px] text-[#334155] dark:border-slate-800 dark:text-slate-300">
                <div class="flex flex-col gap-0.5">
                  <strong class="text-[13px] font-bold" :class="machine.noise == null
                    ? 'font-medium text-[#64748b] dark:text-slate-500'
                    : isNoiseExceeded(machine)
                      ? 'text-[#dc2626] dark:text-red-400'
                      : 'text-[#0f172a] dark:text-slate-100'
                    ">
                    {{ formatNoise(machine.noise) }}
                  </strong>
                  <span class="text-[11.5px] font-medium text-[#475569] dark:text-slate-400">
                    Máx: {{ formatNoise(machine.max_noise) }}
                  </span>
                </div>
              </td>

              <td
                class="border-b border-[#cbd5e1] px-4 py-[13px] text-left align-middle text-[13px] text-[#334155] dark:border-slate-800 dark:text-slate-300">
                <span class="text-[12.5px] font-semibold text-[#334155] dark:text-slate-200">
                  {{ machine.factory_name }}
                </span>
              </td>

              <td
                class="w-[310px] border-b border-[#cbd5e1] px-4 py-[13px] align-middle text-[13px] whitespace-nowrap text-[#334155] dark:border-slate-800 dark:text-slate-300">
                <div class="flex w-full items-center justify-center gap-1.5" @click.stop>
                  <button type="button" :disabled="deletingId === machine.id"
                    :title="machine.qr_code ? 'Ver QR code da máquina' : 'Sem QR code'"
                    class="inline-flex h-[30px] cursor-pointer items-center gap-[5px] rounded-[8px] border border-[#cbd5e1] bg-white px-[10px] text-[12px] font-semibold text-[#1e293b] transition-[background,border-color] duration-150 hover:border-[#94a3b8] hover:bg-[#f8fafc] disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-700"
                    :class="{ 'opacity-50': !machine.qr_code }"
                    @click="openMachineQr(machine)">
                    <QrCode :size="13" class="shrink-0 text-[#1d4ed8] dark:text-blue-400" />
                    QR
                  </button>

                  <button v-if="canManageMachines" type="button" title="Editar máquina"
                    :disabled="deletingId === machine.id"
                    class="inline-flex h-[30px] cursor-pointer items-center gap-[5px] rounded-[8px] border border-[#cbd5e1] bg-white px-[10px] text-[12px] font-semibold text-[#1e293b] transition-[background,border-color] duration-150 hover:border-[#94a3b8] hover:bg-[#f8fafc] disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-700"
                    @click="openEditModal(machine)">
                    <Pencil :size="13" />
                    Editar
                  </button>

                  <button v-if="canManageMachines" type="button" title="Remover máquina"
                    :disabled="deletingId === machine.id"
                    class="inline-flex h-[30px] cursor-pointer items-center gap-[5px] rounded-[8px] border border-[#fca5a5] bg-white px-[10px] text-[12px] font-semibold text-[#dc2626] transition-[background,border-color] duration-150 hover:bg-[#fef2f2] disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-800/70 dark:bg-slate-800 dark:text-red-400 dark:hover:bg-red-950/50"
                    @click="handleDelete(machine)">
                    <Trash2 :size="13" />
                    Remover
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="totalPages > 1"
        class="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-[#cbd5e1] bg-white px-4 py-3 text-[12.5px] text-[#475569] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
        <span>
          A mostrar <strong class="text-[#0f172a] dark:text-slate-100">{{ paginationStart }}–{{ paginationEnd
            }}</strong> de
          <strong class="text-[#0f172a] dark:text-slate-100">{{ machines.length }}</strong> máquinas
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

    <div v-if="qrModal.machine"
      class="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(15,23,42,0.55)] p-4 dark:bg-slate-950/75"
      @click.self="closeQrModal">
      <div
        class="w-full max-w-[360px] rounded-[18px] border border-[#cbd5e1] bg-white p-5 shadow-[0_20px_40px_rgba(15,23,42,0.22)] dark:border-slate-800 dark:bg-slate-900">
        <div class="mb-4 flex items-start justify-between gap-3">
          <div>
            <span
              class="mb-1 block text-[11px] font-bold tracking-[0.08em] text-[#1d4ed8] uppercase dark:text-blue-400">
              CÓDIGO QR DA MÁQUINA
            </span>
            <h2 class="m-0 text-[16px] font-bold text-[#0f172a] dark:text-slate-100">
              {{ qrModal.machine.location }}
            </h2>
            <p class="mt-0.5 mb-0 text-[12px] text-[#475569] dark:text-slate-400">
              {{ qrModal.machine.code }} · {{ qrModal.machine.factory_name }}
            </p>
          </div>

          <button type="button" aria-label="Fechar"
            class="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] border border-[#cbd5e1] bg-white text-[#475569] hover:bg-[#f8fafc] hover:text-[#0f172a] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white"
            @click="closeQrModal">
            <X :size="16" />
          </button>
        </div>

        <div
          class="flex items-center justify-center rounded-[14px] border border-[#cbd5e1] bg-white p-4 dark:border-slate-700">
          <img :src="qrModal.machine.qr_code" :alt="`QR Code ${qrModal.machine.code}`"
            class="h-[220px] w-[220px] object-contain" />
        </div>

        <div class="mt-4 flex justify-end gap-2">
          <a :href="qrModal.machine.qr_code" :download="`qr-${qrModal.machine.code || 'maquina'}.svg`"
            class="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-[#cbd5e1] bg-white px-3.5 text-[12.5px] font-semibold text-[#0f172a] no-underline transition hover:bg-[#f8fafc] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700">
            <Download :size="14" />
            Descarregar SVG
          </a>

          <button type="button"
            class="h-9 cursor-pointer rounded-[10px] border-0 bg-[#1d4ed8] px-4 text-[12.5px] font-semibold text-white transition hover:bg-[#1e40af] dark:bg-blue-600 dark:hover:bg-blue-500"
            @click="closeQrModal">
            Fechar
          </button>
        </div>
      </div>
    </div>

    <div v-if="isModalOpen"
      class="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(15,23,42,0.48)] p-4 dark:bg-slate-950/75"
      @click.self="closeModal">
      <div
        class="w-full max-w-[440px] rounded-[16px] border border-[#cbd5e1] bg-white px-[22px] py-5 shadow-[0_18px_36px_rgba(15,23,42,0.18)] dark:border-slate-800 dark:bg-slate-900">
        <div class="mb-4 flex items-start justify-between gap-3">
          <div>
            <span
              class="mb-1 block text-[11px] font-bold tracking-[0.08em] text-[#1d4ed8] uppercase dark:text-blue-400">
              GESTÃO DE EQUIPAMENTOS
            </span>
            <h2 class="m-0 text-[17px] font-bold text-[#0f172a] dark:text-slate-100">
              {{ editingMachineId ? 'Editar máquina' : 'Nova máquina' }}
            </h2>
          </div>
          <button type="button" aria-label="Fechar"
            class="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] border border-[#cbd5e1] bg-white text-[#475569] hover:bg-[#f8fafc] hover:text-[#0f172a] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white"
            @click="closeModal">
            <X :size="16" />
          </button>
        </div>

        <form class="flex flex-col gap-3" @submit.prevent="handleSaveMachine">
          <div class="flex flex-1 flex-col gap-[5px]">
            <label for="machine-location" class="text-[12px] font-semibold text-[#1e293b] dark:text-slate-300">
              Nome / Localização
            </label>
            <input id="machine-location" v-model="form.location" type="text" required
              placeholder="Ex.: Compressor Atlas C9"
              class="h-9 rounded-[10px] border border-[#cbd5e1] bg-white px-[10px] text-[12.5px] text-[#0f172a] placeholder:text-[#64748b] focus:border-[#1d4ed8] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500"
              @input="modalInfo = ''" />
          </div>

          <div class="flex flex-1 flex-col gap-[5px]">
            <label for="machine-code" class="text-[12px] font-semibold text-[#1e293b] dark:text-slate-300">
              Código
            </label>
            <input id="machine-code" v-model="form.code" type="text" required placeholder="Ex.: LEI-M020"
              class="h-9 rounded-[10px] border border-[#cbd5e1] bg-white px-[10px] text-[12.5px] text-[#0f172a] placeholder:text-[#64748b] focus:border-[#1d4ed8] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500"
              @input="modalInfo = ''" />
          </div>

          <div ref="factorySelectRef" class="relative flex flex-1 flex-col gap-[5px]">
            <span class="text-[12px] font-semibold text-[#1e293b] dark:text-slate-300">
              Fábrica
            </span>

            <button type="button" :aria-expanded="isFactorySelectOpen"
              class="flex h-10 w-full cursor-pointer items-center justify-between gap-2.5 rounded-[10px] border border-[#cbd5e1] bg-white px-3 text-left transition-[border-color,box-shadow,background] duration-150 hover:border-[#94a3b8] hover:bg-[#f8fafc] focus:border-[#1d4ed8] focus:shadow-[0_0_0_3px_rgba(29,78,216,0.12)] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:hover:border-slate-600 dark:hover:bg-slate-800/70 dark:focus:border-blue-500"
              @click="isFactorySelectOpen = !isFactorySelectOpen">
              <span class="flex min-w-0 items-center gap-2.5">
                <span
                  class="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[7px] bg-[#dbeafe] text-[#1d4ed8] dark:bg-blue-500/20 dark:text-blue-400">
                  <Factory :size="13" />
                </span>
                <span class="truncate text-[12.5px] font-semibold"
                  :class="selectedFormFactory ? 'text-[#0f172a] dark:text-slate-100' : 'text-[#64748b] dark:text-slate-400'">
                  {{ selectedFormFactory ? selectedFormFactory.name : 'Escolher fábricas...' }}
                </span>
              </span>
              <ChevronDown :size="15"
                class="shrink-0 text-[#64748b] transition-transform duration-150 dark:text-slate-400"
                :class="{ 'rotate-180': isFactorySelectOpen }" />
            </button>

            <div v-if="isFactorySelectOpen"
              class="absolute top-[calc(100%+4px)] right-0 left-0 z-30 flex max-h-[210px] flex-col gap-0.5 overflow-y-auto rounded-[12px] border border-[#cbd5e1] bg-white p-1 shadow-[0_12px_24px_rgba(15,23,42,0.14)] dark:border-slate-700 dark:bg-slate-800">
              <div v-if="enterpriseFactories.length === 0"
                class="px-3 py-2 text-[12px] text-[#64748b] dark:text-slate-400">
                Sem fábricas disponíveis
              </div>

              <button v-for="factory in enterpriseFactories" :key="factory.id" type="button"
                class="flex w-full cursor-pointer items-center justify-between gap-2 rounded-[8px] border-0 px-2.5 py-2 text-left transition-colors duration-100"
                :class="Number(form.factory_id) === Number(factory.id)
                  ? 'bg-[#eff6ff] text-[#1d4ed8] dark:bg-blue-500/20 dark:text-blue-300'
                  : 'bg-transparent text-[#0f172a] hover:bg-[#f8fafc] dark:text-slate-200 dark:hover:bg-slate-700/70'
                  " @click="selectModalFactory(factory.id)">
                <span class="flex min-w-0 flex-col">
                  <span class="truncate text-[12.5px] font-semibold">
                    {{ factory.name }}
                  </span>
                  <span v-if="factory.location || factory.code"
                    class="truncate text-[11px] text-[#64748b] dark:text-slate-400">
                    {{ [factory.location, factory.code].filter(Boolean).join(' · ') }}
                  </span>
                </span>
                <Check v-if="Number(form.factory_id) === Number(factory.id)" :size="15"
                  class="shrink-0 text-[#1d4ed8] dark:text-blue-400" />
              </button>
            </div>
          </div>

          <div class="flex gap-3">
            <div class="flex flex-1 flex-col gap-[5px]">
              <label for="machine-max-temp" class="text-[12px] font-semibold text-[#1e293b] dark:text-slate-300">
                Temperatura máx. (°C)
              </label>
              <input id="machine-max-temp" v-model="form.max_temperature" type="number" step="0.1" required
                placeholder="Ex.: 75"
                class="h-9 rounded-[10px] border border-[#cbd5e1] bg-white px-[10px] text-[12.5px] text-[#0f172a] placeholder:text-[#64748b] focus:border-[#1d4ed8] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500"
                @input="modalInfo = ''" />
            </div>

            <div class="flex flex-1 flex-col gap-[5px]">
              <label for="machine-max-noise" class="text-[12px] font-semibold text-[#1e293b] dark:text-slate-300">
                Ruído máx. (dB)
              </label>
              <input id="machine-max-noise" v-model="form.max_noise" type="number" step="0.1" required
                placeholder="Ex.: 80"
                class="h-9 rounded-[10px] border border-[#cbd5e1] bg-white px-[10px] text-[12.5px] text-[#0f172a] placeholder:text-[#64748b] focus:border-[#1d4ed8] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500"
                @input="modalInfo = ''" />
            </div>
          </div>

          <p v-if="modalInfo"
            class="m-0 rounded-[10px] border border-[#93c5fd] bg-[#eff6ff] px-3 py-2 text-[12px] font-semibold text-[#1e40af] dark:border-blue-800/70 dark:bg-blue-950/50 dark:text-blue-300"
            role="status">
            {{ modalInfo }}
          </p>

          <p v-if="modalError"
            class="m-0 rounded-[12px] border border-[#fca5a5] bg-[#fef2f2] px-[14px] py-[10px] text-[12.5px] font-medium text-[#b91c1c] dark:border-red-800/70 dark:bg-red-950/50 dark:text-red-300">
            {{ modalError }}
          </p>

          <div class="mt-1.5 flex justify-end gap-2">
            <button type="button"
              class="h-9 cursor-pointer rounded-[10px] border border-[#cbd5e1] bg-white px-[13px] text-[12.5px] font-semibold text-[#334155] transition-[background,border-color] duration-150 hover:border-[#94a3b8] hover:bg-[#f8fafc] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-700"
              @click="closeModal">
              Cancelar
            </button>
            <button type="submit" :disabled="saving"
              class="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[10px] border-0 bg-[#1d4ed8] px-[14px] text-[12.5px] font-semibold text-white transition-[background] duration-150 hover:bg-[#1e40af] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-blue-600 dark:hover:bg-blue-500">
              {{ saving ? 'A guardar...' : 'Guardar' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <div v-if="metricsModal.machine"
      class="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(15,23,42,0.48)] p-4 dark:bg-slate-950/75"
      @click.self="closeMetricsModal">
      <div
        class="w-full max-w-[760px] rounded-[18px] border border-[#cbd5e1] bg-white p-5 shadow-[0_20px_40px_rgba(15,23,42,0.2)] dark:border-slate-800 dark:bg-slate-900">
        <div class="mb-4 flex items-start justify-between gap-3">
          <div>
            <span
              class="mb-1 block text-[11px] font-bold tracking-[0.08em] text-[#1d4ed8] uppercase dark:text-blue-400">
              MÉDIAS DIÁRIAS · ÚLTIMOS 7 DIAS
            </span>
            <h2 class="m-0 text-[18px] font-bold text-[#0f172a] dark:text-slate-100">
              {{ metricsModal.machine.location }} · {{ metricsModal.machine.code }}
            </h2>
            <p class="mt-0.5 mb-0 text-[12px] text-[#475569] dark:text-slate-400">
              {{ metricsModal.machine.factory_name }} · Limites: {{ formatTemp(metricsModal.machine.max_temperature) }}
              / {{ formatNoise(metricsModal.machine.max_noise) }}
            </p>
          </div>

          <button type="button" aria-label="Fechar"
            class="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] border border-[#cbd5e1] bg-white text-[#475569] hover:bg-[#f8fafc] hover:text-[#0f172a] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white"
            @click="closeMetricsModal">
            <X :size="16" />
          </button>
        </div>

        <p v-if="metricsModal.error"
          class="m-0 rounded-[12px] border border-[#fca5a5] bg-[#fef2f2] px-[14px] py-[10px] text-[12.5px] font-medium text-[#b91c1c] dark:border-red-800/70 dark:bg-red-950/50 dark:text-red-300">
          {{ metricsModal.error }}
        </p>

        <div v-else class="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div
            class="rounded-[14px] border border-[#cbd5e1] bg-[#f8fafc] p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
            <div class="mb-2 flex items-center justify-between">
              <span class="text-[12px] font-bold text-[#0f172a] dark:text-slate-100">Temperatura média (°C)</span>
              <span v-if="metricsModal.loading" class="text-[11px] text-[#64748b] dark:text-slate-400">A
                carregar...</span>
            </div>
            <div class="h-[220px]">
              <canvas ref="tempCanvas"></canvas>
            </div>
          </div>

          <div
            class="rounded-[14px] border border-[#cbd5e1] bg-[#f8fafc] p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
            <div class="mb-2 flex items-center justify-between">
              <span class="text-[12px] font-bold text-[#0f172a] dark:text-slate-100">Ruído médio (dB)</span>
              <span v-if="metricsModal.loading" class="text-[11px] text-[#64748b] dark:text-slate-400">A
                carregar...</span>
            </div>
            <div class="h-[220px]">
              <canvas ref="noiseCanvas"></canvas>
            </div>
          </div>
        </div>
      </div>
    </div>

    <ConfirmActionModal
      v-model:open="actionConfirm.open"
      :eyebrow="actionConfirm.mode === 'delete' ? 'AÇÃO IRREVERSÍVEL' : 'CONFIRMAR ALTERAÇÕES'"
      :title="actionConfirm.mode === 'delete' ? 'Remover máquina' : 'Guardar alterações da máquina'"
      :message="actionConfirm.mode === 'delete'
        ? `Tem a certeza de que pretende remover a máquina &quot;${actionConfirm.machine?.location || ''}&quot; (${actionConfirm.machine?.code || ''})?`
        : `Tem a certeza de que pretende guardar as alterações efetuadas na máquina &quot;${initialEditSnapshot?.location || form.location}&quot;?`"
      :confirm-text="actionConfirm.mode === 'delete' ? 'Sim, remover' : 'Sim, guardar'"
      cancel-text="Cancelar"
      :loading-text="actionConfirm.mode === 'delete' ? 'A remover...' : 'A guardar...'"
      :loading="actionConfirm.loading"
      :variant="actionConfirm.mode === 'delete' ? 'danger' : 'warning'"
      :irreversible="actionConfirm.mode === 'delete'"
      @confirm="executeConfirmedAction"
    />
  </section>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { Check, ChevronDown, Download, Factory, Pencil, Plus, QrCode, Search, Trash2, X } from '@lucide/vue'
import {
  CategoryScale,
  Chart,
  Filler,
  Legend,
  LineController,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
} from 'chart.js'
import { getSession } from '../data/mockAuth'
import { useOperationsContext } from '../composables/useOperationsContext'
import { useTheme } from '../composables/useTheme'
import {
  createMachine,
  deleteMachine,
  getMachines,
  getMachineSevenDayAverages,
  updateMachine,
} from '../data/mockMachines'
import NotificationBell from '../components/NotificationBell.vue'
import ConfirmActionModal from '../components/ConfirmActionModal.vue'

Chart.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  LineController,
  Filler,
  Tooltip,
  Legend
)

const PAGE_SIZE = 50

const {
  selectedFactoryId,
  currentEnterprise,
  currentFactory,
  enterpriseFactories,
  refreshSummary,
} = useOperationsContext()

const { isDark } = useTheme()

const canManageMachines = computed(() =>
  ['admin', 'manager'].includes(getSession()?.user?.role)
)

const machines = ref([])
const currentPage = ref(1)
const searchQuery = ref('')
const loading = ref(false)
const deletingId = ref(null)
const feedbackError = ref('')
const feedbackSuccess = ref('')

const isModalOpen = ref(false)
const isFactorySelectOpen = ref(false)
const factorySelectRef = ref(null)
const editingMachineId = ref(null)
const initialEditSnapshot = ref(null)
const saving = ref(false)
const modalInfo = ref('')
const modalError = ref('')

const actionConfirm = reactive({
  open: false,
  mode: 'edit', // 'edit' | 'delete'
  loading: false,
  machine: null,
})

const qrModal = reactive({
  machine: null,
})

const metricsModal = reactive({
  machine: null,
  loading: false,
  error: '',
  series: null,
})

const tempCanvas = ref(null)
const noiseCanvas = ref(null)
let tempChart = null
let noiseChart = null
let latestMetricsLoadId = 0
let latestLoadId = 0

const form = reactive({
  code: '',
  location: '',
  factory_id: '',
  max_temperature: '',
  max_noise: '',
})

const selectedFormFactory = computed(() =>
  enterpriseFactories.value?.find(
    (f) => Number(f.id) === Number(form.factory_id)
  ) || null
)

const totalPages = computed(() =>
  Math.max(1, Math.ceil(machines.value.length / PAGE_SIZE))
)

const paginatedMachines = computed(() => {
  const start = (currentPage.value - 1) * PAGE_SIZE
  return machines.value.slice(start, start + PAGE_SIZE)
})

const paginationStart = computed(() => {
  if (machines.value.length === 0) return 0
  return (currentPage.value - 1) * PAGE_SIZE + 1
})

const paginationEnd = computed(() =>
  Math.min(machines.value.length, currentPage.value * PAGE_SIZE)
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

function goToPage(page) {
  currentPage.value = Math.min(Math.max(1, page), totalPages.value)
}

function closeQrModal() {
  qrModal.machine = null
}

function openMachineQr(machine) {
  if (!machine?.qr_code) return
  feedbackError.value = ''
  qrModal.machine = machine
}

function formatAnomalyCause(type) {
  const labels = {
    temperature: 'Temperatura acima do limite',
    noise: 'Ruído acima do limite',
    smoke: 'Deteção de fumo',
    oil: 'Fuga de óleo',
  }
  return labels[type] || 'Anomalia ativa'
}

function isTemperatureExceeded(machine) {
  return (
    machine.temperature !== null &&
    machine.temperature !== undefined &&
    machine.max_temperature !== null &&
    machine.max_temperature !== undefined &&
    Number(machine.temperature) > Number(machine.max_temperature)
  )
}

function isNoiseExceeded(machine) {
  return (
    machine.noise !== null &&
    machine.noise !== undefined &&
    machine.max_noise !== null &&
    machine.max_noise !== undefined &&
    Number(machine.noise) > Number(machine.max_noise)
  )
}

function formatTemp(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '—'
  return `${Number(value).toFixed(1)}°C`
}

function formatNoise(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '—'
  return `${Number(value)} dB`
}

function destroyMetricsCharts() {
  tempChart?.destroy()
  noiseChart?.destroy()
  tempChart = null
  noiseChart = null
}

function getChartPalette() {
  const dark = Boolean(isDark.value)
  return {
    tickColor: dark ? '#94a3b8' : '#64748b',
    gridColor: dark ? 'rgba(148, 163, 184, 0.14)' : 'rgba(15, 23, 42, 0.08)',
    tempStroke: dark ? '#f87171' : '#dc2626',
    tempFill: dark ? 'rgba(248, 113, 113, 0.16)' : 'rgba(220, 38, 38, 0.12)',
    noiseStroke: dark ? '#60a5fa' : '#1d4ed8',
    noiseFill: dark ? 'rgba(96, 165, 250, 0.16)' : 'rgba(29, 78, 216, 0.12)',
    tooltipBg: dark ? '#0f172a' : '#1e293b',
    tooltipBorder: dark ? '#334155' : 'transparent',
  }
}

function renderMetricsCharts({ labels, temperatures, noises }) {
  destroyMetricsCharts()
  if (!tempCanvas.value || !noiseCanvas.value) return

  const palette = getChartPalette()
  const baseScales = {
    x: {
      ticks: { color: palette.tickColor, font: { size: 11 } },
      grid: { color: palette.gridColor },
    },
    y: {
      ticks: { color: palette.tickColor, font: { size: 11 } },
      grid: { color: palette.gridColor },
    },
  }
  const baseTooltip = {
    backgroundColor: palette.tooltipBg,
    borderColor: palette.tooltipBorder,
    borderWidth: palette.tooltipBorder === 'transparent' ? 0 : 1,
  }

  tempChart = new Chart(tempCanvas.value, {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: 'Temperatura média (°C)',
          data: temperatures,
          borderColor: palette.tempStroke,
          backgroundColor: palette.tempFill,
          tension: 0.3,
          spanGaps: true,
          fill: true,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: baseTooltip },
      scales: baseScales,
    },
  })

  noiseChart = new Chart(noiseCanvas.value, {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: 'Ruído médio (dB)',
          data: noises,
          borderColor: palette.noiseStroke,
          backgroundColor: palette.noiseFill,
          tension: 0.3,
          spanGaps: true,
          fill: true,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: baseTooltip },
      scales: baseScales,
    },
  })
}

watch(isDark, async () => {
  if (metricsModal.machine && metricsModal.series && !metricsModal.loading && !metricsModal.error) {
    await nextTick()
    renderMetricsCharts(metricsModal.series)
  }
})

async function openMetricsModal(machine) {
  const requestId = ++latestMetricsLoadId
  feedbackError.value = ''
  feedbackSuccess.value = ''
  metricsModal.machine = machine
  metricsModal.loading = true
  metricsModal.error = ''
  metricsModal.series = null

  try {
    const stats = await getMachineSevenDayAverages(machine.id)
    if (requestId !== latestMetricsLoadId || !metricsModal.machine) return
    metricsModal.series = stats
    await nextTick()
    renderMetricsCharts(stats)
  } catch (err) {
    if (requestId !== latestMetricsLoadId) return
    metricsModal.error = err?.message || 'Não foi possível carregar os gráficos.'
  } finally {
    if (requestId === latestMetricsLoadId) {
      metricsModal.loading = false
    }
  }
}

function closeMetricsModal() {
  latestMetricsLoadId++
  destroyMetricsCharts()
  metricsModal.machine = null
  metricsModal.loading = false
  metricsModal.error = ''
  metricsModal.series = null
}

async function loadMachines({ silent = false } = {}) {
  const requestId = ++latestLoadId
  if (!silent || machines.value.length === 0) {
    loading.value = true
  }
  feedbackError.value = ''

  try {
    const result = await getMachines({
      factoryId: selectedFactoryId.value,
      enterpriseId: currentEnterprise.value?.id ?? null,
      search: searchQuery.value,
    })
    if (requestId !== latestLoadId) return
    machines.value = result
    if (currentPage.value > totalPages.value) {
      currentPage.value = totalPages.value
    }
  } catch (err) {
    if (requestId !== latestLoadId) return
    feedbackError.value = err?.message || 'Não foi possível carregar as máquinas.'
  } finally {
    if (requestId === latestLoadId) {
      loading.value = false
    }
  }
}

function openCreateModal() {
  if (!canManageMachines.value) return
  feedbackError.value = ''
  feedbackSuccess.value = ''
  modalInfo.value = ''
  modalError.value = ''
  isFactorySelectOpen.value = false
  editingMachineId.value = null
  initialEditSnapshot.value = null
  form.code = ''
  form.location = ''
  form.factory_id = ''
  form.max_temperature = ''
  form.max_noise = ''
  isModalOpen.value = true
}

function openEditModal(machine) {
  if (!canManageMachines.value) return
  feedbackError.value = ''
  feedbackSuccess.value = ''
  modalInfo.value = ''
  modalError.value = ''
  isFactorySelectOpen.value = false
  editingMachineId.value = machine.id
  form.code = machine.code ?? ''
  form.location = machine.location ?? ''
  form.factory_id = machine.factory_id ?? ''
  form.max_temperature = String(machine.max_temperature ?? '')
  form.max_noise = String(machine.max_noise ?? '')
  initialEditSnapshot.value = {
    code: String(form.code).trim(),
    location: String(form.location).trim(),
    factory_id: Number(form.factory_id),
    max_temperature: String(form.max_temperature).trim(),
    max_noise: String(form.max_noise).trim(),
  }
  isModalOpen.value = true
}

function closeModal() {
  isModalOpen.value = false
  isFactorySelectOpen.value = false
  modalInfo.value = ''
  modalError.value = ''
  editingMachineId.value = null
  initialEditSnapshot.value = null
}

function selectModalFactory(factoryId) {
  form.factory_id = Number(factoryId)
  modalInfo.value = ''
  isFactorySelectOpen.value = false
}

function handleClickOutside(event) {
  if (
    factorySelectRef.value &&
    !factorySelectRef.value.contains(event.target)
  ) {
    isFactorySelectOpen.value = false
  }
}

function handleKeyDown(event) {
  if (event.key !== 'Escape') return

  if (isFactorySelectOpen.value) {
    isFactorySelectOpen.value = false
    return
  }

  if (qrModal.machine) {
    closeQrModal()
    return
  }

  if (isModalOpen.value) {
    closeModal()
    return
  }

  if (metricsModal.machine) {
    closeMetricsModal()
  }
}

async function handleSaveMachine() {
  modalInfo.value = ''
  modalError.value = ''

  if (!form.factory_id) {
    modalError.value = 'Selecione uma fábrica.'
    return
  }

  if (editingMachineId.value && initialEditSnapshot.value) {
    const snap = initialEditSnapshot.value
    const sameCode = String(form.code ?? '').trim() === snap.code
    const sameLocation = String(form.location ?? '').trim() === snap.location
    const sameFactory = Number(form.factory_id) === snap.factory_id
    const sameMaxTemp = String(form.max_temperature ?? '').trim() === snap.max_temperature
    const sameMaxNoise = String(form.max_noise ?? '').trim() === snap.max_noise

    if (sameCode && sameLocation && sameFactory && sameMaxTemp && sameMaxNoise) {
      modalInfo.value = 'Não foram detetadas alterações nos dados da máquina.'
      return
    }

    actionConfirm.mode = 'edit'
    actionConfirm.machine = null
    actionConfirm.open = true
    return
  }

  saving.value = true

  const payload = {
    code: form.code,
    location: form.location,
    factory_id: form.factory_id,
    max_temperature: form.max_temperature,
    max_noise: form.max_noise,
  }

  try {
    const createdMachine = await createMachine(payload)
    machines.value = [...machines.value, createdMachine]
    feedbackSuccess.value = `Máquina "${form.location}" criada.`
    closeModal()
    await Promise.all([loadMachines({ silent: true }), refreshSummary()])
  } catch (err) {
    modalError.value = err?.message || 'Não foi possível guardar a máquina.'
  } finally {
    saving.value = false
  }
}

function handleDelete(machine) {
  if (!canManageMachines.value) return
  feedbackError.value = ''
  feedbackSuccess.value = ''

  actionConfirm.mode = 'delete'
  actionConfirm.machine = machine
  actionConfirm.open = true
}

async function executeConfirmedAction() {
  actionConfirm.loading = true

  if (actionConfirm.mode === 'edit') {
    saving.value = true
    const payload = {
      code: form.code,
      location: form.location,
      factory_id: form.factory_id,
      max_temperature: form.max_temperature,
      max_noise: form.max_noise,
    }

    try {
      const updatedMachine = await updateMachine(editingMachineId.value, payload)
      machines.value = machines.value.map((m) =>
        Number(m.id) === Number(editingMachineId.value) ? updatedMachine : m
      )
      feedbackSuccess.value = `Máquina "${form.location}" atualizada.`
      actionConfirm.open = false
      closeModal()
      await Promise.all([loadMachines({ silent: true }), refreshSummary()])
    } catch (err) {
      actionConfirm.open = false
      modalError.value = err?.message || 'Não foi possível guardar a máquina.'
    } finally {
      saving.value = false
      actionConfirm.loading = false
    }
    return
  }

  const machine = actionConfirm.machine
  if (!canManageMachines.value || !machine) {
    actionConfirm.loading = false
    actionConfirm.open = false
    return
  }

  deletingId.value = machine.id
  try {
    await deleteMachine(machine.id)
    machines.value = machines.value.filter((m) => Number(m.id) !== Number(machine.id))
    feedbackSuccess.value = `Máquina "${machine.location}" removida.`
    actionConfirm.open = false
    actionConfirm.machine = null
    await Promise.all([loadMachines({ silent: true }), refreshSummary()])
  } catch (err) {
    actionConfirm.open = false
    actionConfirm.machine = null
    feedbackError.value = err?.message || 'Não foi possível remover a máquina.'
  } finally {
    actionConfirm.loading = false
    deletingId.value = null
  }
}

watch(
  [selectedFactoryId, () => currentEnterprise.value?.id, searchQuery],
  () => {
    currentPage.value = 1
    feedbackSuccess.value = ''
    loadMachines({ silent: true })
  }
)

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
  document.addEventListener('keydown', handleKeyDown)
  loadMachines()
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleClickOutside)
  document.removeEventListener('keydown', handleKeyDown)
  destroyMetricsCharts()
  if (latestMetricsLoadId) latestMetricsLoadId++
})
</script>