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
                      {{ machine.name || machine.location }}
                    </strong>
                    <span class="text-[11.5px] font-medium text-[#475569] dark:text-slate-400">
                      {{ machine.code }}{{ machine.location ? ` · ${machine.location}` : '' }}
                    </span>
                    <span v-if="machine.last_recorded_at"
                      class="text-[11px] text-[#64748b] dark:text-slate-500">
                      Última leitura: {{ machine.last_recorded_at }}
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
                  <strong class="text-[13px] font-bold" :class="getLastTemperature(machine) == null
                    ? 'font-medium text-[#64748b] dark:text-slate-500'
                    : isTemperatureExceeded(machine)
                      ? 'text-[#dc2626] dark:text-red-400'
                      : 'text-[#0f172a] dark:text-slate-100'
                    ">
                    {{ formatTemp(getLastTemperature(machine)) }}
                  </strong>
                  <span class="text-[11.5px] font-medium text-[#475569] dark:text-slate-400">
                    Máx: {{ formatTemp(machine.max_temperature) }}
                  </span>
                </div>
              </td>

              <td
                class="border-b border-[#cbd5e1] px-4 py-[13px] text-left align-middle text-[13px] text-[#334155] dark:border-slate-800 dark:text-slate-300">
                <div class="flex flex-col gap-0.5">
                  <strong class="text-[13px] font-bold" :class="getLastNoise(machine) == null
                    ? 'font-medium text-[#64748b] dark:text-slate-500'
                    : isNoiseExceeded(machine)
                      ? 'text-[#dc2626] dark:text-red-400'
                      : 'text-[#0f172a] dark:text-slate-100'
                    ">
                    {{ formatNoise(getLastNoise(machine)) }}
                  </strong>
                  <span class="text-[11.5px] font-medium text-[#475569] dark:text-slate-400">
                    Máx: {{ formatNoise(machine.max_noise) }}
                  </span>
                </div>
              </td>

              <td
                class="border-b border-[#cbd5e1] px-4 py-[13px] text-left align-middle text-[13px] text-[#334155] dark:border-slate-800 dark:text-slate-300">
                <span class="text-[12.5px] font-semibold text-[#334155] dark:text-slate-200">
                  {{ getFactoryName(machine) }}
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

      <nav v-if="totalPages > 1 || totalCount > 0" aria-label="Paginação de máquinas"
        class="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-[#cbd5e1] bg-white px-4 py-3 text-[12.5px] text-[#475569] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
        <span>
          A mostrar
          <strong class="text-[#0f172a] dark:text-slate-100">{{ paginationStart }}–{{ paginationEnd }}</strong>
          de
          <strong class="text-[#0f172a] dark:text-slate-100">{{ totalCount }}</strong>
          máquinas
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
              {{ qrModal.machine.name || qrModal.machine.location }}
            </h2>
            <p class="mt-0.5 mb-0 text-[12px] text-[#475569] dark:text-slate-400">
              {{ qrModal.machine.code }} · {{ getFactoryName(qrModal.machine) }}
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
            <label for="machine-name" class="text-[12px] font-semibold text-[#1e293b] dark:text-slate-300">
              Nome
            </label>
            <input id="machine-name" v-model="form.name" type="text" required
              placeholder="Ex.: Compressor Atlas C9"
              class="h-9 rounded-[10px] border border-[#cbd5e1] bg-white px-[10px] text-[12.5px] text-[#0f172a] placeholder:text-[#64748b] focus:border-[#1d4ed8] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500"
              @input="modalInfo = ''" />
          </div>

          <div class="flex flex-1 flex-col gap-[5px]">
            <label for="machine-location" class="text-[12px] font-semibold text-[#1e293b] dark:text-slate-300">
              Localização
            </label>
            <input id="machine-location" v-model="form.location" type="text" required
              placeholder="Ex.: Linha de Montagem B"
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

            <div v-if="editingMachineId"
              class="flex h-10 w-full items-center gap-2.5 rounded-[10px] border border-[#cbd5e1] bg-[#f8fafc] px-3 text-[12.5px] font-semibold text-[#475569] dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300">
              <span
                class="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[7px] bg-[#dbeafe] text-[#1d4ed8] dark:bg-blue-500/20 dark:text-blue-400">
                <Factory :size="13" />
              </span>
              <span class="truncate">
                {{ selectedFormFactory?.name || 'Fábrica associada' }}
              </span>
            </div>

            <button v-else type="button" :aria-expanded="isFactorySelectOpen"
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

            <div v-if="!editingMachineId && isFactorySelectOpen"
              class="absolute top-[calc(100%+4px)] right-0 left-0 z-30 flex max-h-[210px] flex-col gap-0.5 overflow-y-auto rounded-[12px] border border-[#cbd5e1] bg-white p-1 shadow-[0_12px_24px_rgba(15,23,42,0.14)] dark:border-slate-700 dark:bg-slate-800">
              <div v-if="enterpriseFactories.length === 0"
                class="px-3 py-2 text-[12px] text-[#64748b] dark:text-slate-400">
                Sem fábricas disponíveis
              </div>

              <button v-for="factory in enterpriseFactories" :key="factory.id" type="button"
                class="flex w-full cursor-pointer items-center justify-between gap-2 rounded-[8px] border-0 px-2.5 py-2 text-left transition-colors duration-100"
                :class="String(form.factory_id) === String(factory.id)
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
                <Check v-if="String(form.factory_id) === String(factory.id)" :size="15"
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
              {{ metricsModal.machine.name || metricsModal.machine.location }} · {{ metricsModal.machine.code }}
            </h2>
            <p class="mt-0.5 mb-0 text-[12px] text-[#475569] dark:text-slate-400">
              {{ getFactoryName(metricsModal.machine) }} · Limites: {{ formatTemp(metricsModal.machine.max_temperature) }}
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
        ? `Tem a certeza de que pretende remover a máquina &quot;${actionConfirm.machine?.name || actionConfirm.machine?.location || ''}&quot; (${actionConfirm.machine?.code || ''})?`
        : `Tem a certeza de que pretende guardar as alterações efetuadas na máquina &quot;${initialEditSnapshot?.name || form.name}&quot;?`"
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
import {
  Check,
  ChevronDown,
  Download,
  Factory,
  Pencil,
  Plus,
  QrCode,
  Search,
  Trash2,
  X,
} from '@lucide/vue'
import Chart from 'chart.js/auto'
import { getSession } from '../services/auth'
import { useOperationsContext } from '../composables/useOperationsContext'
import {
  createMachine,
  deleteMachine,
  getMachineCharts,
  getMachines,
  updateMachine,
} from '../services/machines'
import NotificationBell from '../components/NotificationBell.vue'
import ConfirmActionModal from '../components/ConfirmActionModal.vue'

const MACHINE_SEARCH_SYNONYM_GROUPS = [
  ['operational', 'operacional', 'ativo', 'ativa', 'ok', 'normal', 'healthy'],
  ['anomaly', 'anomalia', 'com anomalia', 'alerta', 'avaria', 'falha', 'fault'],
  ['temperature', 'temperatura', 'temp', 'thermal', 'termica', 'calor', 'sobreaquecimento'],
  ['noise', 'ruido', 'ruidos', 'acoustic', 'acustica', 'som', 'barulho', 'decibeis', 'db'],
  ['smoke', 'fumo', 'fumos', 'fogueira'],
  ['oil', 'oleo', 'fuga de oleo', 'lubrificante'],
  ['factory', 'fabrica', 'planta', 'plant', 'unidade'],
]

const {
  selectedFactoryId,
  currentEnterprise,
  currentFactory,
  enterpriseFactories,
} = useOperationsContext()

const canManageMachines = computed(() =>
  ['admin', 'manager'].includes(getSession()?.user?.role)
)

const machines = ref([])
const currentPage = ref(1)
const serverLastPage = ref(1)
const serverTotal = ref(0)
const serverFrom = ref(null)
const serverTo = ref(null)

const searchQuery = ref('')
const appliedSearch = ref('')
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

const qrModal = reactive({ machine: null })

const metricsModal = reactive({
  machine: null,
  loading: false,
  error: '',
})
const tempCanvas = ref(null)
const noiseCanvas = ref(null)
let tempChart = null
let noiseChart = null

const actionConfirm = reactive({
  open: false,
  mode: 'edit',
  loading: false,
  machine: null,
})

let latestLoadId = 0
let searchDebounceTimer = null
let isMounted = false

const form = reactive({
  name: '',
  location: '',
  code: '',
  factory_id: '',
  max_temperature: '',
  max_noise: '',
})

const selectedFormFactory = computed(() =>
  enterpriseFactories.value?.find(
    (f) => String(f.id) === String(form.factory_id)
  ) || null
)

function normalizeSearchText(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

function expandSearchToken(token) {
  const normalized = normalizeSearchText(token)
  if (!normalized) return []

  const variants = new Set([normalized])
  for (const group of MACHINE_SEARCH_SYNONYM_GROUPS) {
    const normalizedGroup = group.map(normalizeSearchText)
    if (
      normalizedGroup.some(
        (entry) =>
          entry === normalized ||
          entry.includes(normalized) ||
          normalized.includes(entry)
      )
    ) {
      for (const entry of normalizedGroup) {
        variants.add(entry)
      }
    }
  }
  return Array.from(variants)
}

function buildMachineHaystack(machine) {
  const openTypes = Array.isArray(machine?.open_anomaly_types)
    ? machine.open_anomaly_types.map((t) => `${t} ${formatAnomalyCause(t)}`).join(' ')
    : ''

  return normalizeSearchText(
    [
      machine?.id,
      machine?.name,
      machine?.code,
      machine?.location,
      machine?.qr_code,
      machine?.factory_name,
      machine?.status,
      machine?.open_anomaly_type,
      openTypes,
      machine?.last_temperature != null ? `${machine.last_temperature} c` : '',
      machine?.last_noise != null ? `${machine.last_noise} db` : '',
      machine?.max_temperature != null ? `${machine.max_temperature} c` : '',
      machine?.max_noise != null ? `${machine.max_noise} db` : '',
    ]
      .filter((v) => v != null)
      .join(' ')
  )
}

const filteredMachines = computed(() => {
  const list = Array.isArray(machines.value) ? machines.value : []
  const rawTerm = normalizeSearchText(searchQuery.value)
  const shouldApplyLocalSearch =
    rawTerm.length > 0 && Number(serverLastPage.value) <= 1

  if (!shouldApplyLocalSearch) return list

  const tokens = rawTerm.split(/\s+/).filter(Boolean)
  return list.filter((machine) => {
    const haystack = buildMachineHaystack(machine)
    return tokens.every((token) => {
      const variants = expandSearchToken(token)
      return variants.some((variant) => haystack.includes(variant))
    })
  })
})

const totalPages = computed(() => Math.max(1, Number(serverLastPage.value) || 1))

const totalCount = computed(() => {
  const term = normalizeSearchText(searchQuery.value)
  if (term.length > 0 && Number(serverLastPage.value) <= 1) {
    return filteredMachines.value.length
  }
  return Number(serverTotal.value) || filteredMachines.value.length
})

const paginatedMachines = computed(() => filteredMachines.value)

const paginationStart = computed(() => {
  if (filteredMachines.value.length === 0) return 0
  if (serverFrom.value != null && Number(serverLastPage.value) > 1) {
    return Number(serverFrom.value)
  }
  return 1
})

const paginationEnd = computed(() => {
  if (filteredMachines.value.length === 0) return 0
  if (serverTo.value != null && Number(serverLastPage.value) > 1) {
    return Number(serverTo.value)
  }
  return filteredMachines.value.length
})

const paginationItems = computed(() => {
  const total = totalPages.value
  const current = currentPage.value
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)

  const items = [1]
  const start = Math.max(2, current - 1)
  const end = Math.min(total - 1, current + 1)
  if (start > 2) items.push('...')
  for (let p = start; p <= end; p += 1) items.push(p)
  if (end < total - 1) items.push('...')
  items.push(total)
  return items
})

const headerEyebrow = computed(() =>
  currentFactory.value ? currentFactory.value.name.toUpperCase() : 'TODAS AS FÁBRICAS'
)

const headerSubtitle = computed(() => {
  const enterpriseName = currentEnterprise.value?.name || 'empresa ativa'
  if (currentFactory.value) {
    return `Visão de ${currentFactory.value.name} em ${enterpriseName}.`
  }
  const count = enterpriseFactories.value?.length || 0
  return `Visão de ${count} ${count === 1 ? 'fábrica' : 'fábricas'} em ${enterpriseName}.`
})

function getFactoryName(machine) {
  const name = machine?.factory_name
  return typeof name === 'string' && name.trim() !== '' ? name.trim() : 'Fábrica'
}

function toNum(v) {
  if (v === null || v === undefined || v === '') return null
  const n = Number(v)
  return Number.isNaN(n) ? null : n
}

function getLastTemperature(m) {
  return toNum(m?.last_temperature ?? m?.temperature)
}

function getLastNoise(m) {
  return toNum(m?.last_noise ?? m?.noise)
}

function isTemperatureExceeded(m) {
  const last = getLastTemperature(m)
  const max = toNum(m?.max_temperature)
  return last != null && max != null && last > max
}

function isNoiseExceeded(m) {
  const last = getLastNoise(m)
  const max = toNum(m?.max_noise)
  return last != null && max != null && last > max
}

function formatTemp(v) {
  const n = toNum(v)
  return n == null ? '—' : `${n}°C`
}

function formatNoise(v) {
  const n = toNum(v)
  return n == null ? '—' : `${n} dB`
}

function formatAnomalyCause(type) {
  const map = {
    temperature: 'Temperatura elevada',
    noise: 'Ruído elevado',
    smoke: 'Fumo detetado',
    oil: 'Fuga de óleo',
  }
  return map[type] || String(type || 'Anomalia')
}

async function goToPage(page) {
  const clamped = Math.min(Math.max(1, Number(page) || 1), totalPages.value)
  if (clamped === currentPage.value) return
  currentPage.value = clamped
  await loadMachines({ silent: true, page: clamped })
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

async function loadMachines({ silent = false, page = currentPage.value } = {}) {
  const requestId = ++latestLoadId
  if (!silent || machines.value.length === 0) loading.value = true
  feedbackError.value = ''

  try {
    const result = await getMachines({
      factoryId: selectedFactoryId.value,
      enterpriseId: currentEnterprise.value?.id ?? null,
      search: appliedSearch.value,
      page,
    })
    if (requestId !== latestLoadId) return

    machines.value = result.machines || []
    currentPage.value = Number(result.meta?.current_page) || Number(page) || 1
    serverLastPage.value = Math.max(1, Number(result.meta?.last_page) || 1)
    serverTotal.value = Number(result.meta?.total ?? machines.value.length) || 0
    serverFrom.value = result.meta?.from ?? (machines.value.length ? 1 : null)
    serverTo.value = result.meta?.to ?? (machines.value.length ? machines.value.length : null)
  } catch (err) {
    if (requestId !== latestLoadId) return
    feedbackError.value = err?.message || 'Não foi possível carregar as máquinas.'
  } finally {
    if (requestId === latestLoadId) loading.value = false
  }
}

function getDefaultFactoryId() {
  if (selectedFactoryId.value !== 'all' && selectedFactoryId.value != null) {
    return Number(selectedFactoryId.value)
  }
  return enterpriseFactories.value?.[0]?.id ?? ''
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
  form.name = ''
  form.location = ''
  form.code = ''
  form.factory_id = getDefaultFactoryId()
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
  form.name = machine.name ?? ''
  form.location = machine.location ?? ''
  form.code = machine.code ?? ''
  form.factory_id = machine.factory_id ?? ''
  form.max_temperature = machine.max_temperature ?? ''
  form.max_noise = machine.max_noise ?? ''
  initialEditSnapshot.value = {
    name: String(form.name).trim(),
    location: String(form.location).trim(),
    code: String(form.code).trim(),
    max_temperature: String(form.max_temperature),
    max_noise: String(form.max_noise),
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
  if (editingMachineId.value) return
  form.factory_id = Number(factoryId)
  modalInfo.value = ''
  isFactorySelectOpen.value = false
}

function openMachineQr(machine) {
  if (!machine?.qr_code) return
  qrModal.machine = machine
}

function closeQrModal() {
  qrModal.machine = null
}

function destroyCharts() {
  tempChart?.destroy()
  noiseChart?.destroy()
  tempChart = null
  noiseChart = null
}

function normalizeChartSeries(payload) {
  const source = payload?.data ?? payload ?? {}
  const labels = Array.isArray(source.labels)
    ? source.labels
    : Array.isArray(source.days)
      ? source.days
      : []

  const temperatures = Array.isArray(source.temperatures)
    ? source.temperatures
    : Array.isArray(source.temperature)
      ? source.temperature
      : Array.isArray(source.temperature_averages)
        ? source.temperature_averages
        : []

  const noises = Array.isArray(source.noises)
    ? source.noises
    : Array.isArray(source.noise)
      ? source.noise
      : Array.isArray(source.noise_averages)
        ? source.noise_averages
        : []

  return { labels, temperatures, noises }
}

async function openMetricsModal(machine) {
  metricsModal.machine = machine
  metricsModal.loading = true
  metricsModal.error = ''
  destroyCharts()

  try {
    const rawCharts = await getMachineCharts(machine.id)
    const chartData = normalizeChartSeries(rawCharts)
    await nextTick()
    if (!tempCanvas.value || !noiseCanvas.value) return

    tempChart = new Chart(tempCanvas.value.getContext('2d'), {
      type: 'line',
      data: {
        labels: chartData.labels,
        datasets: [
          {
            label: 'Temperatura (°C)',
            data: chartData.temperatures,
            borderColor: '#1d4ed8',
            backgroundColor: 'rgba(29, 78, 216, 0.12)',
            tension: 0.3,
            fill: true,
          },
        ],
      },
      options: { responsive: true, maintainAspectRatio: false },
    })

    noiseChart = new Chart(noiseCanvas.value.getContext('2d'), {
      type: 'line',
      data: {
        labels: chartData.labels,
        datasets: [
          {
            label: 'Ruído (dB)',
            data: chartData.noises,
            borderColor: '#d97706',
            backgroundColor: 'rgba(217, 119, 6, 0.12)',
            tension: 0.3,
            fill: true,
          },
        ],
      },
      options: { responsive: true, maintainAspectRatio: false },
    })
  } catch (err) {
    metricsModal.error = err?.message || 'Não foi possível carregar as estatísticas.'
  } finally {
    metricsModal.loading = false
  }
}

function closeMetricsModal() {
  metricsModal.machine = null
  metricsModal.error = ''
  destroyCharts()
}

async function handleSaveMachine() {
  modalInfo.value = ''
  modalError.value = ''
  if (!editingMachineId.value && !form.factory_id) {
    modalError.value = 'Selecione uma fábrica.'
    return
  }

  if (editingMachineId.value && initialEditSnapshot.value) {
    const snap = initialEditSnapshot.value
    const unchanged =
      String(form.name ?? '').trim() === snap.name &&
      String(form.location ?? '').trim() === snap.location &&
      String(form.code ?? '').trim() === snap.code &&
      String(form.max_temperature) === snap.max_temperature &&
      String(form.max_noise) === snap.max_noise

    if (unchanged) {
      modalInfo.value = 'Não foram detetadas alterações nos dados da máquina.'
      return
    }
    actionConfirm.mode = 'edit'
    actionConfirm.machine = null
    actionConfirm.open = true
    return
  }

  saving.value = true
  try {
    await createMachine({
      factory_id: form.factory_id,
      name: form.name,
      location: form.location,
      code: form.code,
      max_temperature: form.max_temperature,
      max_noise: form.max_noise,
    })
    feedbackSuccess.value = `Máquina "${form.name}" criada.`
    closeModal()
    await loadMachines({ silent: true, page: currentPage.value })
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
    try {
      await updateMachine(editingMachineId.value, {
        name: form.name,
        location: form.location,
        code: form.code,
        max_temperature: form.max_temperature,
        max_noise: form.max_noise,
      })
      feedbackSuccess.value = `Máquina "${form.name}" atualizada.`
      actionConfirm.open = false
      closeModal()
      await loadMachines({ silent: true, page: currentPage.value })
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
    feedbackSuccess.value = `Máquina "${machine.name || machine.code}" removida.`
    actionConfirm.open = false
    actionConfirm.machine = null
    await loadMachines({ silent: true, page: currentPage.value })
  } catch (err) {
    actionConfirm.open = false
    actionConfirm.machine = null
    feedbackError.value = err?.message || 'Não foi possível remover a máquina.'
  } finally {
    actionConfirm.loading = false
    deletingId.value = null
  }
}

function handleClickOutside(event) {
  if (factorySelectRef.value && !factorySelectRef.value.contains(event.target)) {
    isFactorySelectOpen.value = false
  }
}

watch(
  [selectedFactoryId, () => currentEnterprise.value?.id],
  () => {
    if (!isMounted) return
    currentPage.value = 1
    feedbackSuccess.value = ''
    loadMachines({ silent: true, page: 1 })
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
    feedbackSuccess.value = ''
    loadMachines({ silent: true, page: 1 })
  }, 300)
})

onMounted(() => {
  isMounted = true
  document.addEventListener('click', handleClickOutside)
  loadMachines({ page: 1 })
})

onBeforeUnmount(() => {
  isMounted = false
  document.removeEventListener('click', handleClickOutside)
  if (searchDebounceTimer) clearTimeout(searchDebounceTimer)
  destroyCharts()
})
</script>