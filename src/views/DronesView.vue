<template>
  <section class="flex w-full flex-col gap-6">
    <header class="flex flex-wrap items-start justify-between gap-4">
      <div class="flex flex-wrap items-center gap-7">
        <div class="shrink-0">
          <span class="mb-1 block text-[11px] font-bold tracking-[0.08em] text-[#1d4ed8] uppercase dark:text-blue-400">
            {{ headerEyebrow }}
          </span>
          <h1 class="m-0 text-[28px] font-bold tracking-[-0.02em] text-[#0f172a] dark:text-slate-100">
            Drones
          </h1>
          <p class="mt-1 mb-0 text-[13.5px] text-[#475569] dark:text-slate-400">
            {{ headerSubtitle }}
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <div class="relative inline-flex items-center">
            <Search :size="15" class="pointer-events-none absolute left-3 text-[#64748b] dark:text-slate-400" />
            <input v-model="searchQuery" type="search" placeholder="Pesquisar drone ou série..."
              class="h-10 w-full min-w-0 rounded-[12px] border border-[#cbd5e1] bg-white pr-[14px] pl-9 text-[13px] text-[#0f172a] shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-[border-color,box-shadow] duration-150 placeholder:text-[#64748b] focus:border-[#1d4ed8] focus:shadow-[0_0_0_3px_rgba(29,78,216,0.12)] focus:outline-none sm:w-auto sm:min-w-[260px] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500 dark:focus:shadow-[0_0_0_3px_rgba(59,130,246,0.2)]" />
          </div>

          <button v-if="canManageDrones" type="button"
            class="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[12px] border border-[#cbd5e1] bg-white pr-[14px] pl-2 text-[12.5px] font-bold text-[#0f172a] shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-[background,border-color] duration-150 hover:border-[#94a3b8] hover:bg-[#f8fafc] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-slate-600 dark:hover:bg-slate-800"
            @click="openCreateModal">
            <span
              class="inline-flex h-[26px] w-[26px] items-center justify-center rounded-full bg-[#dbeafe] text-[#1d4ed8] dark:bg-blue-500/20 dark:text-blue-400">
              <Plus :size="14" />
            </span>
            <span>Novo drone</span>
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
      A carregar drones...
    </div>

    <div v-else-if="drones.length === 0"
      class="rounded-[16px] border border-[#cbd5e1] bg-white px-5 py-7 text-center text-[13px] font-medium text-[#475569] shadow-[0_1px_3px_rgba(15,23,42,0.04)] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
      Não existem drones para o filtro atual.
    </div>

    <div v-else class="flex flex-col gap-5">
      <div class="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <article v-for="drone in paginatedDrones" :key="drone.id"
          class="relative flex flex-col gap-5 rounded-[18px] border border-[#cbd5e1] bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.05)] dark:border-slate-800 dark:bg-slate-900">
          <div v-if="canManageDrones" class="absolute top-4 right-5 flex items-center gap-1.5">
            <button type="button" title="Sincronizar drone" :disabled="deletingId === drone.id"
              class="inline-flex h-[30px] cursor-pointer items-center gap-[5px] rounded-[8px] border border-[#93c5fd] bg-white px-[10px] text-[12px] font-semibold text-[#1d4ed8] transition-[background,border-color] duration-150 hover:bg-[#eff6ff] disabled:cursor-not-allowed disabled:opacity-50 dark:border-blue-800/70 dark:bg-slate-800 dark:text-blue-400 dark:hover:bg-blue-950/50"
              @click="openSyncModal(drone)">
              <RefreshCw :size="13" />
              Sincronizar
            </button>
            <button type="button" title="Editar drone" :disabled="deletingId === drone.id"
              class="inline-flex h-[30px] cursor-pointer items-center gap-[5px] rounded-[8px] border border-[#cbd5e1] bg-white px-[10px] text-[12px] font-semibold text-[#1e293b] transition-[background,border-color] duration-150 hover:border-[#94a3b8] hover:bg-[#f8fafc] disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-700"
              @click="openEditModal(drone)">
              <Pencil :size="13" />
              Editar
            </button>
            <button type="button" title="Remover drone" :disabled="deletingId === drone.id"
              class="inline-flex h-[30px] cursor-pointer items-center gap-[5px] rounded-[8px] border border-[#fca5a5] bg-white px-[10px] text-[12px] font-semibold text-[#dc2626] transition-[background,border-color] duration-150 hover:bg-[#fef2f2] disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-800/70 dark:bg-slate-800 dark:text-red-400 dark:hover:bg-red-950/50"
              @click="handleDelete(drone)">
              <Trash2 :size="13" />
              Remover
            </button>
          </div>

          <div class="flex items-center gap-5">
            <div
              class="inline-flex h-[100px] w-[100px] shrink-0 items-center justify-center rounded-[16px] bg-[#dbeafe] text-[#1d4ed8] dark:bg-blue-500/20 dark:text-blue-400">
              <Drone :size="50" :stroke-width="2.1" />
            </div>

            <div class="flex min-w-0 flex-col items-start gap-1.5">
              <span class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold" :class="drone.is_active
                ? 'bg-[#dcfce7] text-[#15803d] dark:bg-emerald-500/20 dark:text-emerald-400'
                : 'bg-[#fee2e2] text-[#b91c1c] dark:bg-red-500/20 dark:text-red-400'
                ">
                <span class="inline-block h-1.5 w-1.5 rounded-full"
                  :class="drone.is_active ? 'bg-[#16a34a] dark:bg-emerald-400' : 'bg-[#dc2626] dark:bg-red-400'"></span>
                {{ drone.is_active ? 'Ativo' : 'Inativo' }}
              </span>

              <h2 class="m-0 text-[20px] font-bold tracking-[-0.015em] text-[#0f172a] dark:text-slate-100">
                {{ drone.name }}
              </h2>

              <span class="text-[12.5px] font-medium text-[#475569] dark:text-slate-400">
                {{ drone.serial_number }} · {{ getFactoryName(drone) }}
              </span>
            </div>
          </div>

          <div class="h-px bg-[#cbd5e1] dark:bg-slate-800"></div>

          <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div
              class="flex flex-col justify-between gap-2 rounded-[12px] border border-[#cbd5e1] bg-[#f8fafc] px-3.5 py-3 dark:border-slate-800 dark:bg-slate-950/60">
              <div class="flex items-center gap-2 text-[11.5px] font-semibold text-[#475569] dark:text-slate-400">
                <BatteryMedium :size="15" class="text-[#1d4ed8] dark:text-blue-400" />
                <span>Nível de bateria</span>
              </div>
              <strong class="text-[15px] font-bold"
                :class="drone.battery_level <= 20 ? 'text-[#dc2626] dark:text-red-400' : 'text-[#0f172a] dark:text-slate-100'">
                {{ drone.battery_level != null ? `${drone.battery_level}%` : '—' }}
              </strong>
            </div>

            <div
              class="flex flex-col justify-between gap-2 rounded-[12px] border border-[#cbd5e1] bg-[#f8fafc] px-3.5 py-3 dark:border-slate-800 dark:bg-slate-950/60">
              <div class="flex items-center gap-2 text-[11.5px] font-semibold text-[#475569] dark:text-slate-400">
                <AlertTriangle :size="15" class="text-[#1d4ed8] dark:text-blue-400" />
                <span>Anomalias detetadas</span>
              </div>
              <strong class="text-[15px] font-bold text-[#0f172a] dark:text-slate-100">
                {{ drone.anomalies_count }}
              </strong>
            </div>

            <div
              class="flex flex-col justify-between gap-1.5 rounded-[12px] border border-[#cbd5e1] bg-[#f8fafc] px-3.5 py-3 dark:border-slate-800 dark:bg-slate-950/60">
              <div class="flex items-center gap-2 text-[11.5px] font-semibold text-[#475569] dark:text-slate-400">
                <Clock :size="15" class="text-[#1d4ed8] dark:text-blue-400" />
                <span>Ativo desde</span>
              </div>
              <span class="text-[12.5px] font-bold text-[#0f172a] dark:text-slate-100">
                {{ formatDroneDate(drone.active_since) }}
              </span>
            </div>

            <div
              class="flex flex-col justify-between gap-1.5 rounded-[12px] border border-[#cbd5e1] bg-[#f8fafc] px-3.5 py-3 dark:border-slate-800 dark:bg-slate-950/60">
              <div class="flex items-center gap-2 text-[11.5px] font-semibold text-[#475569] dark:text-slate-400">
                <Radio :size="15" class="text-[#1d4ed8] dark:text-blue-400" />
                <span>Último ping</span>
              </div>
              <span class="text-[12.5px] font-bold text-[#0f172a] dark:text-slate-100">
                {{ formatDroneDate(drone.last_ping) }}
              </span>
            </div>
          </div>
        </article>
      </div>

      <nav
        v-if="totalPages > 1"
        aria-label="Paginação de drones"
        class="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-[#cbd5e1] bg-white px-4 py-3 text-[12.5px] text-[#475569] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400"
      >
        <span>
          A mostrar
          <strong class="text-[#0f172a] dark:text-slate-100">{{ paginationStart }}–{{ paginationEnd }}</strong>
          de
          <strong class="text-[#0f172a] dark:text-slate-100">{{ totalCount }}</strong>
          drones
        </span>

        <div class="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            :disabled="currentPage <= 1 || loading"
            class="h-8 cursor-pointer rounded-[8px] border border-[#cbd5e1] bg-white px-3 text-[12px] font-semibold text-[#0f172a] transition hover:bg-[#f8fafc] disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            @click="goToPage(currentPage - 1)"
          >
            Anterior
          </button>

          <template v-for="(item, idx) in paginationItems" :key="`${item}-${idx}`">
            <span v-if="item === '...'" class="px-1.5 font-semibold text-[#64748b] dark:text-slate-500">
              …
            </span>
            <button
              v-else
              type="button"
              :disabled="loading"
              :aria-current="currentPage === item ? 'page' : undefined"
              class="h-8 min-w-[32px] cursor-pointer rounded-[8px] border px-2.5 text-[12px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-50"
              :class="
                currentPage === item
                  ? 'border-[#1d4ed8] bg-[#1d4ed8] text-white dark:border-blue-600 dark:bg-blue-600'
                  : 'border-[#cbd5e1] bg-white text-[#0f172a] hover:bg-[#f8fafc] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
              "
              @click="goToPage(item)"
            >
              {{ item }}
            </button>
          </template>

          <button
            type="button"
            :disabled="currentPage >= totalPages || loading"
            class="h-8 cursor-pointer rounded-[8px] border border-[#cbd5e1] bg-white px-3 text-[12px] font-semibold text-[#0f172a] transition hover:bg-[#f8fafc] disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            @click="goToPage(currentPage + 1)"
          >
            Seguinte
          </button>
        </div>
      </nav>
    </div>

    <div v-if="isModalOpen" class="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(15,23,42,0.48)] p-4 dark:bg-slate-950/75"
      @click.self="closeModal">
      <div
        class="w-full max-w-[440px] rounded-[16px] border border-[#cbd5e1] bg-white px-[22px] py-5 shadow-[0_18px_36px_rgba(15,23,42,0.18)] dark:border-slate-800 dark:bg-slate-900">
        <div class="mb-4 flex items-start justify-between gap-3">
          <div>
            <span class="mb-1 block text-[11px] font-bold tracking-[0.08em] text-[#1d4ed8] uppercase dark:text-blue-400">
              GESTÃO DE EQUIPAMENTOS
            </span>
            <h2 class="m-0 text-[17px] font-bold text-[#0f172a] dark:text-slate-100">
              {{ editingDroneId ? 'Editar drone' : 'Novo drone' }}
            </h2>
          </div>
          <button type="button" aria-label="Fechar"
            class="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] border border-[#cbd5e1] bg-white text-[#475569] hover:bg-[#f8fafc] hover:text-[#0f172a] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white"
            @click="closeModal">
            <X :size="16" />
          </button>
        </div>

        <form class="flex flex-col gap-3" @submit.prevent="handleSaveDrone">
          <div class="flex flex-col gap-[5px]">
            <label for="drone-name" class="text-[12px] font-semibold text-[#1e293b] dark:text-slate-300">
              Nome
            </label>
            <input id="drone-name" v-model="form.name" type="text" required placeholder="Ex.: AeroEye AE-04"
              class="h-9 rounded-[10px] border border-[#cbd5e1] bg-white px-[10px] text-[12.5px] text-[#0f172a] placeholder:text-[#64748b] focus:border-[#1d4ed8] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500"
              @input="modalInfo = ''" />
          </div>

          <div class="flex flex-col gap-[5px]">
            <label for="drone-serial" class="text-[12px] font-semibold text-[#1e293b] dark:text-slate-300">
              Número de série
            </label>
            <input id="drone-serial" v-model="form.serial_number" type="text" required placeholder="Ex.: AE-LEI-004"
              class="h-9 rounded-[10px] border border-[#cbd5e1] bg-white px-[10px] text-[12.5px] text-[#0f172a] placeholder:text-[#64748b] focus:border-[#1d4ed8] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500"
              @input="modalInfo = ''" />
          </div>

          <div ref="factorySelectRef" class="relative flex flex-col gap-[5px]">
            <span class="text-[12px] font-semibold text-[#1e293b] dark:text-slate-300">
              Fábrica
            </span>

            <div
              v-if="editingDroneId"
              class="flex h-10 w-full items-center gap-2.5 rounded-[10px] border border-[#cbd5e1] bg-[#f8fafc] px-3 text-[12.5px] font-semibold text-[#475569] dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300"
            >
              <span class="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[7px] bg-[#dbeafe] text-[#1d4ed8] dark:bg-blue-500/20 dark:text-blue-400">
                <Factory :size="13" />
              </span>
              <span class="truncate">
                {{ selectedFormFactory?.name || 'Fábrica' }}
              </span>
            </div>

            <button
              v-else
              type="button"
              :aria-expanded="isFactorySelectOpen"
              class="flex h-10 w-full cursor-pointer items-center justify-between gap-2.5 rounded-[10px] border border-[#cbd5e1] bg-white px-3 text-left transition-[border-color,box-shadow,background] duration-150 hover:border-[#94a3b8] hover:bg-[#f8fafc] focus:border-[#1d4ed8] focus:shadow-[0_0_0_3px_rgba(29,78,216,0.12)] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:hover:border-slate-600 dark:hover:bg-slate-800/70 dark:focus:border-blue-500"
              @click="isFactorySelectOpen = !isFactorySelectOpen"
            >
              <span class="flex min-w-0 items-center gap-2.5">
                <span class="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[7px] bg-[#dbeafe] text-[#1d4ed8] dark:bg-blue-500/20 dark:text-blue-400">
                  <Factory :size="13" />
                </span>
                <span
                  class="truncate text-[12.5px] font-semibold"
                  :class="selectedFormFactory ? 'text-[#0f172a] dark:text-slate-100' : 'text-[#64748b] dark:text-slate-400'"
                >
                  {{ selectedFormFactory ? selectedFormFactory.name : 'Selecione uma fábrica' }}
                </span>
              </span>
              <ChevronDown
                :size="15"
                class="shrink-0 text-[#64748b] transition-transform duration-150 dark:text-slate-400"
                :class="{ 'rotate-180': isFactorySelectOpen }"
              />
            </button>

            <div
              v-if="!editingDroneId && isFactorySelectOpen"
              class="absolute top-[calc(100%+4px)] right-0 left-0 z-30 flex max-h-[210px] flex-col gap-0.5 overflow-y-auto rounded-[12px] border border-[#cbd5e1] bg-white p-1 shadow-[0_12px_24px_rgba(15,23,42,0.14)] dark:border-slate-700 dark:bg-slate-800"
            >
              <div
                v-if="enterpriseFactories.length === 0"
                class="px-3 py-2 text-[12px] text-[#64748b] dark:text-slate-400"
              >
                Sem fábricas disponíveis
              </div>

              <button
                v-for="factory in enterpriseFactories"
                :key="factory.id"
                type="button"
                class="flex w-full cursor-pointer items-center justify-between gap-2 rounded-[8px] border-0 px-2.5 py-2 text-left transition-colors duration-100"
                :class="
                  String(form.factory_id) === String(factory.id)
                    ? 'bg-[#eff6ff] text-[#1d4ed8] dark:bg-blue-500/20 dark:text-blue-300'
                    : 'bg-transparent text-[#0f172a] hover:bg-[#f8fafc] dark:text-slate-200 dark:hover:bg-slate-700/70'
                "
                @click="selectModalFactory(factory.id)"
              >
                <span class="flex min-w-0 flex-col">
                  <span class="truncate text-[12.5px] font-semibold">
                    {{ factory.name }}
                  </span>
                  <span
                    v-if="factory.location || factory.code"
                    class="truncate text-[11px] text-[#64748b] dark:text-slate-400"
                  >
                    {{ [factory.location, factory.code].filter(Boolean).join(' · ') }}
                  </span>
                </span>
                <Check
                  v-if="String(form.factory_id) === String(factory.id)"
                  :size="15"
                  class="shrink-0 text-[#1d4ed8] dark:text-blue-400"
                />
              </button>
            </div>
          </div>

          <template v-if="!editingDroneId">
            <div class="flex flex-col gap-[5px]">
              <label for="drone-wifi-ssid" class="text-[12px] font-semibold text-[#1e293b] dark:text-slate-300">
                Wi-Fi SSID
              </label>
              <input id="drone-wifi-ssid" v-model="form.wifi_ssid" type="text"
                placeholder="Rede Wi-Fi do drone" :required="isBluetoothSupported()"
                class="h-9 rounded-[10px] border border-[#cbd5e1] bg-white px-[10px] text-[12.5px] text-[#0f172a] placeholder:text-[#64748b] focus:border-[#1d4ed8] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500"
                @input="modalInfo = ''" />
            </div>

            <div class="flex flex-col gap-[5px]">
              <label for="drone-wifi-pass" class="text-[12px] font-semibold text-[#1e293b] dark:text-slate-300">
                Wi-Fi Password
              </label>
              <input id="drone-wifi-pass" v-model="form.wifi_password" type="password"
                placeholder="Deixe vazio se a rede for aberta"
                class="h-9 rounded-[10px] border border-[#cbd5e1] bg-white px-[10px] text-[12.5px] text-[#0f172a] placeholder:text-[#64748b] focus:border-[#1d4ed8] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500"
                @input="modalInfo = ''" />
            </div>

            <p v-if="!isBluetoothSupported()"
              class="m-0 text-[11.5px] font-medium text-[#b45309] dark:text-amber-400">
              Web Bluetooth não está disponível neste navegador. Use Chrome/Edge em HTTPS.
            </p>
          </template>

          <p v-if="provisioningStatus"
            class="m-0 rounded-[10px] border border-[#93c5fd] bg-[#eff6ff] px-3 py-2 text-[12px] font-semibold text-[#1e40af] dark:border-blue-800/70 dark:bg-blue-950/50 dark:text-blue-300"
            role="status">
            {{ provisioningStatus }}
          </p>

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

    <div v-if="syncModalOpen" class="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(15,23,42,0.48)] p-4 dark:bg-slate-950/75"
      @click.self="closeSyncModal">
      <div
        class="w-full max-w-[440px] rounded-[16px] border border-[#cbd5e1] bg-white px-[22px] py-5 shadow-[0_18px_36px_rgba(15,23,42,0.18)] dark:border-slate-800 dark:bg-slate-900">
        <div class="mb-4 flex items-start justify-between gap-3">
          <div>
            <span class="mb-1 block text-[11px] font-bold tracking-[0.08em] text-[#1d4ed8] uppercase dark:text-blue-400">
              GESTÃO DE EQUIPAMENTOS
            </span>
            <h2 class="m-0 text-[17px] font-bold text-[#0f172a] dark:text-slate-100">
              Sincronizar {{ syncDrone?.name || 'drone' }}
            </h2>
            <p class="mt-1 mb-0 text-[12px] text-[#475569] dark:text-slate-400">
              {{ syncDrone?.serial_number }} · {{ syncDrone ? getFactoryName(syncDrone) : '' }}
            </p>
          </div>
          <button type="button" aria-label="Fechar" :disabled="syncBusy"
            class="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] border border-[#cbd5e1] bg-white text-[#475569] hover:bg-[#f8fafc] hover:text-[#0f172a] disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white"
            @click="closeSyncModal">
            <X :size="16" />
          </button>
        </div>

        <div class="flex flex-col gap-3">
          <p class="m-0 text-[12px] text-[#475569] dark:text-slate-400">
            Gera novos tokens de acesso e envia-os para o drone por Bluetooth.
            Use quando o drone deixar de autenticar (token expirado ou revogado).
          </p>

          <div class="flex flex-col gap-[5px]">
            <label for="sync-wifi-ssid" class="text-[12px] font-semibold text-[#1e293b] dark:text-slate-300">
              Wi-Fi SSID
            </label>
            <input id="sync-wifi-ssid" v-model="syncForm.wifi_ssid" type="text"
              placeholder="Rede Wi-Fi do drone" :disabled="syncBusy"
              class="h-9 rounded-[10px] border border-[#cbd5e1] bg-white px-[10px] text-[12.5px] text-[#0f172a] placeholder:text-[#64748b] focus:border-[#1d4ed8] focus:outline-none disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500" />
          </div>

          <div class="flex flex-col gap-[5px]">
            <label for="sync-wifi-pass" class="text-[12px] font-semibold text-[#1e293b] dark:text-slate-300">
              Wi-Fi Password
            </label>
            <input id="sync-wifi-pass" v-model="syncForm.wifi_password" type="password"
              placeholder="Deixe vazio se a rede for aberta" :disabled="syncBusy"
              class="h-9 rounded-[10px] border border-[#cbd5e1] bg-white px-[10px] text-[12.5px] text-[#0f172a] placeholder:text-[#64748b] focus:border-[#1d4ed8] focus:outline-none disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500" />
          </div>

          <div class="flex flex-col gap-[5px]">
            <label for="sync-api-url" class="text-[12px] font-semibold text-[#1e293b] dark:text-slate-300">
              API URL
            </label>
            <input id="sync-api-url" v-model="syncForm.api_url" type="url" :disabled="syncBusy"
              class="h-9 rounded-[10px] border border-[#cbd5e1] bg-white px-[10px] text-[12.5px] text-[#0f172a] placeholder:text-[#64748b] focus:border-[#1d4ed8] focus:outline-none disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500" />
          </div>

          <p v-if="syncStatus"
            class="m-0 rounded-[10px] border border-[#93c5fd] bg-[#eff6ff] px-3 py-2 text-[12px] font-semibold text-[#1e40af] dark:border-blue-800/70 dark:bg-blue-950/50 dark:text-blue-300"
            role="status">
            {{ syncStatus }}
          </p>

          <p v-if="syncInfo"
            class="m-0 rounded-[10px] border border-[#86efac] bg-[#f0fdf4] px-3 py-2 text-[12px] font-semibold text-[#166534] dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:text-emerald-300"
            role="status">
            {{ syncInfo }}
          </p>

          <p v-if="syncError"
            class="m-0 rounded-[12px] border border-[#fca5a5] bg-[#fef2f2] px-[14px] py-[10px] text-[12.5px] font-medium text-[#b91c1c] dark:border-red-800/70 dark:bg-red-950/50 dark:text-red-300">
            {{ syncError }}
          </p>

          <div class="mt-1.5 flex flex-wrap justify-end gap-2">
            <button type="button" :disabled="syncBusy"
              class="h-9 cursor-pointer rounded-[10px] border border-[#fca5a5] bg-white px-[13px] text-[12.5px] font-semibold text-[#dc2626] transition-[background] duration-150 hover:bg-[#fef2f2] disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-800/70 dark:bg-slate-800 dark:text-red-400 dark:hover:bg-red-950/50"
              @click="handleRevokeTokens">
              <span class="inline-flex items-center gap-1.5">
                <ShieldOff :size="14" />
                Revogar tokens
              </span>
            </button>
            <button type="button" :disabled="syncBusy"
              class="h-9 cursor-pointer rounded-[10px] border border-[#cbd5e1] bg-white px-[13px] text-[12.5px] font-semibold text-[#334155] transition-[background,border-color] duration-150 hover:border-[#94a3b8] hover:bg-[#f8fafc] disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-700"
              @click="closeSyncModal">
              Fechar
            </button>
            <button type="button" :disabled="syncBusy"
              class="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[10px] border-0 bg-[#1d4ed8] px-[14px] text-[12.5px] font-semibold text-white transition-[background] duration-150 hover:bg-[#1e40af] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-blue-600 dark:hover:bg-blue-500"
              @click="handleResyncDrone">
              <Bluetooth :size="14" />
              {{ syncBusy ? 'A sincronizar...' : 'Re-sincronizar' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <ConfirmActionModal
      v-model:open="actionConfirm.open"
      :eyebrow="actionConfirm.mode === 'delete' ? 'AÇÃO IRREVERSÍVEL' : 'CONFIRMAR ALTERAÇÕES'"
      :title="actionConfirm.mode === 'delete' ? 'Remover drone' : 'Guardar alterações do drone'"
      :message="actionConfirm.mode === 'delete'
        ? `Tem a certeza de que pretende remover o drone &quot;${actionConfirm.drone?.name || ''}&quot; (${actionConfirm.drone?.serial_number || ''})?`
        : `Tem a certeza de que pretende guardar as alterações efetuadas no drone &quot;${initialEditSnapshot?.name || form.name}&quot;?`"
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
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import {
  AlertTriangle,
  BatteryMedium,
  Bluetooth,
  Check,
  ChevronDown,
  Clock,
  Drone,
  Factory,
  Pencil,
  Plus,
  Radio,
  RefreshCw,
  Search,
  ShieldOff,
  Trash2,
  X,
} from '@lucide/vue'
import { getSession } from '../services/auth'
import { DEFAULT_API_URL } from '../config'
import {
  isBluetoothSupported,
  provisionDrone,
  requestAeroEyeDevice,
} from '../services/bleProvisioning'
import { useOperationsContext } from '../composables/useOperationsContext'
import {
  createDrone,
  deleteDrone,
  getDrones,
  issueDroneToken,
  revokeDroneToken,
  updateDrone,
} from '../services/drones'
import NotificationBell from '../components/NotificationBell.vue'
import ConfirmActionModal from '../components/ConfirmActionModal.vue'

const {
  selectedFactoryId,
  currentEnterprise,
  currentFactory,
  enterpriseFactories,
} = useOperationsContext()

const canManageDrones = computed(() =>
  ['admin', 'manager'].includes(getSession()?.user?.role)
)

const drones = ref([])
const currentPage = ref(1)
const serverLastPage = ref(1)
const serverTotal = ref(0)
const serverFrom = ref(null)
const serverTo = ref(null)

const searchQuery = ref('')
const loading = ref(false)
const deletingId = ref(null)
const feedbackError = ref('')
const feedbackSuccess = ref('')

const isModalOpen = ref(false)
const isFactorySelectOpen = ref(false)
const factorySelectRef = ref(null)
const editingDroneId = ref(null)
const initialEditSnapshot = ref(null)
const saving = ref(false)
const modalInfo = ref('')
const modalError = ref('')
const provisioningStatus = ref('')

const syncModalOpen = ref(false)
const syncDrone = ref(null)
const syncBusy = ref(false)
const syncStatus = ref('')
const syncInfo = ref('')
const syncError = ref('')
const syncForm = reactive({
  wifi_ssid: '',
  wifi_password: '',
  api_url: DEFAULT_API_URL,
})

const actionConfirm = reactive({
  open: false,
  mode: 'edit', // 'edit' | 'delete'
  loading: false,
  drone: null,
})

let latestLoadId = 0

const form = reactive({
  name: '',
  serial_number: '',
  factory_id: '',
  wifi_ssid: '',
  wifi_password: '',
})

const selectedFormFactory = computed(() =>
  enterpriseFactories.value?.find(
    (f) => String(f.id) === String(form.factory_id)
  ) || null
)

const totalPages = computed(() => Math.max(1, Number(serverLastPage.value) || 1))
const totalCount = computed(() => Number(serverTotal.value) || drones.value.length)
const paginatedDrones = computed(() => drones.value)

const paginationStart = computed(() => {
  if (drones.value.length === 0) return 0
  if (serverFrom.value != null) return Number(serverFrom.value)
  return 1
})

const paginationEnd = computed(() => {
  if (drones.value.length === 0) return 0
  if (serverTo.value != null) return Number(serverTo.value)
  return drones.value.length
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

function getFactoryName(drone) {
  const name = drone?.factory_name
  if (typeof name === 'string' && name.trim() !== '') {
    return name.trim()
  }
  return 'Fábrica'
}

function formatDroneDate(value) {
  if (!value || value === '-') return '—'
  return String(value)
}

async function goToPage(page) {
  const clamped = Math.min(Math.max(1, Number(page) || 1), totalPages.value)
  if (clamped === currentPage.value) return
  currentPage.value = clamped
  await loadDrones({ silent: true, page: clamped })
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

async function loadDrones({ silent = false, page = currentPage.value } = {}) {
  const requestId = ++latestLoadId
  if (!silent || drones.value.length === 0) {
    loading.value = true
  }
  feedbackError.value = ''

  try {
    const result = await getDrones({
      factoryId: selectedFactoryId.value,
      enterpriseId: currentEnterprise.value?.id ?? null,
      search: searchQuery.value,
      page,
    })
    if (requestId !== latestLoadId) return

    drones.value = result.drones || []
    currentPage.value = Number(result.meta?.current_page) || Number(page) || 1
    serverLastPage.value = Math.max(1, Number(result.meta?.last_page) || 1)
    serverTotal.value = Number(result.meta?.total ?? drones.value.length) || 0
    serverFrom.value = result.meta?.from ?? (drones.value.length ? 1 : null)
    serverTo.value = result.meta?.to ?? (drones.value.length ? drones.value.length : null)
  } catch (err) {
    if (requestId !== latestLoadId) return
    feedbackError.value = err?.message || 'Não foi possível carregar os drones.'
  } finally {
    if (requestId === latestLoadId) {
      loading.value = false
    }
  }
}

function getDefaultFactoryId() {
  if (selectedFactoryId.value !== 'all' && selectedFactoryId.value != null) {
    return Number(selectedFactoryId.value)
  }
  return enterpriseFactories.value?.[0]?.id ?? ''
}

function openCreateModal() {
  if (!canManageDrones.value) return
  feedbackError.value = ''
  feedbackSuccess.value = ''
  modalInfo.value = ''
  modalError.value = ''
  isFactorySelectOpen.value = false
  editingDroneId.value = null
  initialEditSnapshot.value = null
  form.name = ''
  form.serial_number = ''
  form.factory_id = getDefaultFactoryId()
  form.wifi_ssid = ''
  form.wifi_password = ''
  provisioningStatus.value = ''
  isModalOpen.value = true
}

function openEditModal(drone) {
  if (!canManageDrones.value) return
  feedbackError.value = ''
  feedbackSuccess.value = ''
  modalInfo.value = ''
  modalError.value = ''
  isFactorySelectOpen.value = false
  editingDroneId.value = drone.id
  form.name = drone.name ?? ''
  form.serial_number = drone.serial_number ?? ''
  form.factory_id = drone.factory_id ?? ''
  initialEditSnapshot.value = {
    name: String(form.name).trim(),
    serial_number: String(form.serial_number).trim(),
  }
  isModalOpen.value = true
}

function closeModal() {
  isModalOpen.value = false
  isFactorySelectOpen.value = false
  modalInfo.value = ''
  modalError.value = ''
  provisioningStatus.value = ''
  editingDroneId.value = null
  initialEditSnapshot.value = null
}

function selectModalFactory(factoryId) {
  if (editingDroneId.value) return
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

async function handleSaveDrone() {
  modalInfo.value = ''
  modalError.value = ''

  if (!editingDroneId.value && !form.factory_id) {
    modalError.value = 'Selecione uma fábrica.'
    return
  }

  if (editingDroneId.value && initialEditSnapshot.value) {
    const snap = initialEditSnapshot.value
    const sameName = String(form.name ?? '').trim() === snap.name
    const sameSerial = String(form.serial_number ?? '').trim() === snap.serial_number

    if (sameName && sameSerial) {
      modalInfo.value = 'Não foram detetadas alterações nos dados do drone.'
      return
    }

    actionConfirm.mode = 'edit'
    actionConfirm.drone = null
    actionConfirm.open = true
    return
  }

  let device = null
  if (isBluetoothSupported()) {
    if (!String(form.wifi_ssid || '').trim()) {
      modalError.value = 'Introduza o SSID da rede Wi-Fi para emparelhar o drone.'
      return
    }
    try {
      provisioningStatus.value = 'A procurar drones AeroEye...'
      device = await requestAeroEyeDevice()
    } catch (err) {
      provisioningStatus.value = ''
      modalError.value = err?.message || 'Não foi possível selecionar o drone.'
      return
    }
  }

  saving.value = true

  const payload = {
    name: form.name,
    serial_number: form.serial_number,
    factory_id: form.factory_id,
  }

  try {
    const result = await createDrone(payload)
    modalInfo.value = device
      ? 'Drone criado com sucesso. A emparelhar com o drone por Bluetooth...'
      : 'Drone criado com sucesso.'
    const refreshToken = result?.refreshToken

    if (device) {
      if (!refreshToken) {
        modalError.value =
          'Drone criado, mas a resposta não incluiu o refresh token necessário para o emparelhamento.'
        await loadDrones({ silent: true, page: currentPage.value })
        return
      }

      try {
        provisioningStatus.value = 'A ligar ao drone...'
        await provisionDrone({
          device,
          apiUrl: DEFAULT_API_URL,
          wifiSsid: form.wifi_ssid,
          wifiPassword: form.wifi_password,
          refreshToken,
          onStatus: (msg) => {
            provisioningStatus.value = msg
          },
        })
      } catch (err) {
        modalError.value =
          `Drone "${form.name}" criado, mas o envio por Bluetooth falhou: ${err?.message || err}`
        provisioningStatus.value = ''
        await loadDrones({ silent: true, page: currentPage.value })
        return
      }
    }

    feedbackSuccess.value = `Drone "${form.name}" criado.`
    closeModal()
    await loadDrones({ silent: true, page: currentPage.value })
  } catch (err) {
    modalError.value = err?.message || 'Não foi possível guardar o drone.'
  } finally {
    provisioningStatus.value = ''
    saving.value = false
  }
}

function openSyncModal(drone) {
  if (!canManageDrones.value) return
  syncDrone.value = drone
  syncForm.wifi_ssid = ''
  syncForm.wifi_password = ''
  syncForm.api_url = DEFAULT_API_URL
  syncStatus.value = ''
  syncInfo.value = ''
  syncError.value = ''
  syncBusy.value = false
  syncModalOpen.value = true
}

function closeSyncModal() {
  if (syncBusy.value) return
  syncModalOpen.value = false
  syncDrone.value = null
  syncStatus.value = ''
  syncInfo.value = ''
  syncError.value = ''
}

async function handleResyncDrone() {
  syncStatus.value = ''
  syncInfo.value = ''
  syncError.value = ''

  if (!syncDrone.value) return
  if (!isBluetoothSupported()) {
    syncError.value =
      'Web Bluetooth não está disponível neste navegador. Use Chrome/Edge em HTTPS.'
    return
  }
  if (!String(syncForm.wifi_ssid || '').trim()) {
    syncError.value = 'Introduza o SSID da rede Wi-Fi para emparelhar o drone.'
    return
  }
  if (!String(syncForm.api_url || '').trim()) {
    syncError.value = 'Introduza o URL da API.'
    return
  }

  syncBusy.value = true
  let device = null
  try {
    syncStatus.value = 'A procurar drones AeroEye...'
    device = await requestAeroEyeDevice()
  } catch (err) {
    syncStatus.value = ''
    syncBusy.value = false
    syncError.value = err?.message || 'Não foi possível selecionar o drone.'
    return
  }

  try {
    syncStatus.value = 'A gerar novos tokens...'
    const tokens = await issueDroneToken(syncDrone.value.id)
    const refreshToken = tokens.refreshToken
    if (!refreshToken) {
      throw new Error('A resposta não incluiu o refresh token necessário.')
    }

    syncStatus.value = 'Tokens gerados. A enviar para o drone...'
    await provisionDrone({
      device,
      apiUrl: syncForm.api_url.trim(),
      wifiSsid: syncForm.wifi_ssid,
      wifiPassword: syncForm.wifi_password,

      refreshToken,
      onStatus: (msg) => {
        syncStatus.value = msg
      },
    })

    syncStatus.value = ''
    syncInfo.value = 'Drone re-sincronizado com sucesso. Novos tokens enviados.'
  } catch (err) {
    syncStatus.value = ''
    syncError.value = err?.message || 'Não foi possível re-sincronizar o drone.'
  } finally {
    syncBusy.value = false
  }
}

async function handleRevokeTokens() {
  syncStatus.value = ''
  syncInfo.value = ''
  syncError.value = ''

  if (!syncDrone.value) return
  if (!window.confirm(`Revogar os tokens do drone "${syncDrone.value.name}"?`)) return

  syncBusy.value = true
  syncStatus.value = 'A revogar tokens...'
  try {
    await revokeDroneToken(syncDrone.value.id)
    syncStatus.value = ''
    syncInfo.value =
      'Tokens revogados. Use "Re-sincronizar" para gerar e enviar novos tokens ao drone.'
  } catch (err) {
    syncStatus.value = ''
    syncError.value = err?.message || 'Não foi possível revogar os tokens.'
  } finally {
    syncBusy.value = false
  }
}

function handleDelete(drone) {
  if (!canManageDrones.value) return
  feedbackError.value = ''
  feedbackSuccess.value = ''

  actionConfirm.mode = 'delete'
  actionConfirm.drone = drone
  actionConfirm.open = true
}

async function executeConfirmedAction() {
  actionConfirm.loading = true

  if (actionConfirm.mode === 'edit') {
    saving.value = true
    const payload = {
      name: form.name,
      serial_number: form.serial_number,
    }

    try {
      await updateDrone(editingDroneId.value, payload)
      feedbackSuccess.value = `Drone "${form.name}" atualizado.`
      actionConfirm.open = false
      closeModal()
      await loadDrones({ silent: true, page: currentPage.value })
    } catch (err) {
      actionConfirm.open = false
      modalError.value = err?.message || 'Não foi possível guardar o drone.'
    } finally {
      saving.value = false
      actionConfirm.loading = false
    }
    return
  }

  const drone = actionConfirm.drone
  if (!canManageDrones.value || !drone) {
    actionConfirm.loading = false
    actionConfirm.open = false
    return
  }

  deletingId.value = drone.id
  try {
    await deleteDrone(drone.id)
    feedbackSuccess.value = `Drone "${drone.name}" removido.`
    actionConfirm.open = false
    actionConfirm.drone = null
    await loadDrones({ silent: true, page: currentPage.value })
  } catch (err) {
    actionConfirm.open = false
    actionConfirm.drone = null
    feedbackError.value = err?.message || 'Não foi possível remover o drone.'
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
    loadDrones({ silent: true, page: 1 })
  }
)

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
  loadDrones({ page: 1 })
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>
