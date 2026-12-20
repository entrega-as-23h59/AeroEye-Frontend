<template>
  <div class="flex w-full max-w-[960px] flex-col gap-3">
    <p v-if="feedbackError"
      class="m-0 rounded-[12px] border border-[#fca5a5] bg-[#fef2f2] px-[14px] py-[10px] text-[12.5px] font-medium text-[#b91c1c] dark:border-red-800/70 dark:bg-red-950/50 dark:text-red-300">
      {{ feedbackError }}
    </p>

    <p v-if="feedbackSuccess"
      class="m-0 rounded-[12px] border border-[#86efac] bg-[#f0fdf4] px-[14px] py-[10px] text-[12.5px] font-medium text-[#166534] dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:text-emerald-300">
      {{ feedbackSuccess }}
    </p>

    <div v-if="isSuperAdmin || showSearch" class="flex flex-wrap items-center gap-2.5">
      <div v-if="showSearch" class="relative inline-flex items-center">
        <Search :size="15" class="pointer-events-none absolute left-3 text-[#64748b] dark:text-slate-400" />
        <input v-model="searchQuery" type="search" placeholder="Pesquisar nome, código ou administrador..."
          class="h-9 w-full min-w-0 rounded-[10px] border border-[#cbd5e1] bg-white pr-3 pl-9 text-[12.5px] text-[#0f172a] placeholder:text-[#64748b] focus:border-[#1d4ed8] focus:outline-none sm:w-[250px] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500" />
      </div>
      <button v-if="isSuperAdmin" type="button"
        class="inline-flex h-9 cursor-pointer items-center gap-2 rounded-[11px] border border-[#cbd5e1] bg-white pr-3 pl-1.5 text-[12px] font-bold text-[#0f172a] shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition hover:border-[#94a3b8] hover:bg-[#f8fafc] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-slate-600 dark:hover:bg-slate-800"
        @click="openEnterpriseModal()">
        <span class="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#dbeafe] text-[#1d4ed8] dark:bg-blue-500/20 dark:text-blue-400">
          <Plus :size="13" />
        </span>
        <span>Nova Empresa</span>
      </button>
    </div>

    <div v-if="loading"
      class="rounded-[14px] border border-[#cbd5e1] bg-white px-4 py-5 text-center text-[12.5px] font-medium text-[#475569] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
      A carregar empresas...
    </div>

    <div v-else-if="visibleEnterprises.length === 0"
      class="rounded-[14px] border border-[#cbd5e1] bg-white px-4 py-5 text-center text-[12.5px] font-medium text-[#475569] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
      {{ appliedSearch ? 'Sem empresas para a pesquisa indicada.' : 'Não existem empresas registadas.' }}
    </div>

    <template v-else>
      <div
        class="overflow-x-auto rounded-[14px] border border-[#cbd5e1] bg-white shadow-[0_1px_3px_rgba(15,23,42,0.05)] dark:border-slate-800 dark:bg-slate-900">
        <table class="w-full border-collapse">
          <thead>
            <tr>
              <th
                class="border-b border-[#cbd5e1] bg-[#f8fafc] px-3.5 py-2.5 text-left text-[10.5px] font-bold tracking-[0.06em] text-[#475569] uppercase dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-400">
                Empresa
              </th>
              <th
                class="border-b border-[#cbd5e1] bg-[#f8fafc] px-3.5 py-2.5 text-left text-[10.5px] font-bold tracking-[0.06em] text-[#475569] uppercase dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-400">
                Código
              </th>
              <th
                class="border-b border-[#cbd5e1] bg-[#f8fafc] px-3.5 py-2.5 text-left text-[10.5px] font-bold tracking-[0.06em] text-[#475569] uppercase dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-400">
                Administrador
              </th>
              <th v-if="hasEnterpriseActionColumn"
                class="w-[210px] border-b border-[#cbd5e1] bg-[#f8fafc] px-3 py-2.5 text-center text-[10.5px] font-bold tracking-[0.06em] text-[#475569] uppercase dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-400">
                Ação
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="enterprise in paginatedEnterprises" :key="enterprise.id"
              class="transition hover:bg-[#f8fafc] [&:last-child>td]:border-b-0 dark:hover:bg-slate-800/70">
              <td class="border-b border-[#cbd5e1] px-3.5 py-2.5 align-middle dark:border-slate-800">
                <div class="flex items-center gap-2.5">
                  <img
                    v-if="getEnterpriseLogoSrc(enterprise) && !brokenLogos[enterprise.id]"
                    :key="getEnterpriseLogoSrc(enterprise)"
                    :src="getEnterpriseLogoSrc(enterprise)"
                    :alt="enterprise.name || 'Logo da empresa'"
                    class="h-8 w-8 shrink-0 rounded-[8px] border border-[#cbd5e1] object-cover dark:border-slate-700"
                    @error="brokenLogos[enterprise.id] = true"
                  />
                  <div v-else
                    class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-[#dbeafe] text-[#1d4ed8] dark:bg-blue-500/20 dark:text-blue-400">
                    <Briefcase :size="15" />
                  </div>
                  <div class="flex min-w-0 flex-col">
                    <strong class="truncate text-[13px] font-bold text-[#0f172a] dark:text-slate-100">
                      {{ enterprise.name }}
                    </strong>
                    <span v-if="enterprise.description" class="truncate text-[11px] font-medium text-[#475569] dark:text-slate-400">
                      {{ enterprise.description }}
                    </span>
                  </div>
                </div>
              </td>

              <td class="border-b border-[#cbd5e1] px-3.5 py-2.5 align-middle text-[12px] font-medium text-[#475569] dark:border-slate-800 dark:text-slate-400">
                {{ enterprise.code }}
              </td>

              <td class="border-b border-[#cbd5e1] px-3.5 py-2.5 align-middle dark:border-slate-800">
                <div class="flex flex-col items-start">
                  <button v-if="canEditEnterpriseAdmin(enterprise)" type="button"
                    title="Editar administrador"
                    class="group inline-flex cursor-pointer items-center gap-1 border-0 bg-transparent p-0 text-left text-[12.5px] font-semibold text-[#1d4ed8] underline-offset-2 transition hover:text-[#1e40af] hover:underline dark:text-blue-400 dark:hover:text-blue-300"
                    @click="openAdminEditModal(enterprise)">
                    <span>{{ enterprise.admin_name }}</span>
                    <Pencil :size="12" class="shrink-0 opacity-70 transition group-hover:opacity-100" />
                  </button>
                  <span v-else class="text-[12.5px] font-semibold text-[#0f172a] dark:text-slate-100">
                    {{ enterprise.admin_name || 'Sem administrador' }}
                  </span>
                  <span v-if="enterprise.admin_email" class="text-[11px] text-[#475569] dark:text-slate-400">
                    {{ enterprise.admin_email }}
                  </span>
                </div>
              </td>

              <td v-if="hasEnterpriseActionColumn"
                class="w-[210px] border-b border-[#cbd5e1] px-3.5 py-2.5 align-middle whitespace-nowrap dark:border-slate-800">
                <div class="flex w-full items-center justify-center gap-1.5">
                  <button v-if="canEditEnterprise(enterprise)" type="button" title="Editar empresa"
                    :disabled="deletingKey === `enterprise-${enterprise.id}`"
                    class="inline-flex h-[30px] cursor-pointer items-center gap-[5px] rounded-[8px] border border-[#cbd5e1] bg-white px-[10px] text-[12px] font-semibold text-[#1e293b] transition-[background,border-color] duration-150 hover:border-[#94a3b8] hover:bg-[#f8fafc] disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-700"
                    @click="openEnterpriseModal(enterprise)">
                    <Pencil :size="13" />
                    Editar
                  </button>
                  <button v-if="isSuperAdmin" type="button" title="Remover empresa"
                    :disabled="deletingKey === `enterprise-${enterprise.id}`"
                    class="inline-flex h-[30px] cursor-pointer items-center gap-[5px] rounded-[8px] border border-[#fca5a5] bg-white px-[10px] text-[12px] font-semibold text-[#dc2626] transition-[background,border-color] duration-150 hover:bg-[#fef2f2] disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-800/70 dark:bg-slate-800 dark:text-red-400 dark:hover:bg-red-950/50"
                    @click="handleDeleteEnterprise(enterprise)">
                    <Trash2 :size="13" />
                    Remover
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <nav
        v-if="totalPages > 1"
        aria-label="Paginação de empresas"
        class="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-[#cbd5e1] bg-white px-4 py-3 text-[12px] text-[#475569] shadow-[0_1px_3px_rgba(15,23,42,0.05)] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400"
      >
        <span>
          A mostrar
          <strong class="text-[#0f172a] dark:text-slate-100">{{ paginationStart }}–{{ paginationEnd }}</strong>
          de
          <strong class="text-[#0f172a] dark:text-slate-100">{{ totalCount }}</strong>
          empresas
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
    </template>

    <div v-if="adminEditModal.open"
      class="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(15,23,42,0.48)] p-4 dark:bg-slate-950/75"
      @click.self="closeAdminEditModal">
      <div
        class="flex max-h-[90vh] w-full max-w-[440px] flex-col overflow-hidden rounded-[16px] border border-[#cbd5e1] bg-white shadow-[0_18px_36px_rgba(15,23,42,0.18)] dark:border-slate-800 dark:bg-slate-900">
        <div class="flex shrink-0 items-start justify-between gap-3 border-b border-[#e2e8f0] px-[22px] pt-5 pb-3.5 dark:border-slate-800">
          <div>
            <span class="mb-1 block text-[11px] font-bold tracking-[0.08em] text-[#1d4ed8] uppercase dark:text-blue-400">
              ADMINISTRADOR DA EMPRESA
            </span>
            <h2 class="m-0 text-[17px] font-bold text-[#0f172a] dark:text-slate-100">
              Editar administrador
            </h2>
            <p v-if="adminEditModal.enterprise" class="mt-0.5 mb-0 text-[12px] text-[#475569] dark:text-slate-400">
              {{ adminEditModal.enterprise.name }} · {{ adminEditModal.enterprise.code }}
            </p>
          </div>
          <button type="button" aria-label="Fechar"
            class="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] border border-[#cbd5e1] bg-white text-[#475569] hover:bg-[#f8fafc] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white"
            @click="closeAdminEditModal">
            <X :size="16" />
          </button>
        </div>

        <form class="flex flex-col gap-3 overflow-y-auto px-[22px] py-4" @submit.prevent="submitAdminEditModal">
          <div class="flex flex-col items-center gap-2">
            <img
              v-if="adminEditPreviewSrc && !adminEditModal.photoBroken"
              :key="adminEditPreviewSrc"
              :src="adminEditPreviewSrc"
              :alt="adminEditForm.name || 'Administrador'"
              class="h-16 w-16 rounded-full border border-[#cbd5e1] object-cover shadow-xs dark:border-slate-700"
              @error="adminEditModal.photoBroken = true"
            />
            <div v-else
              class="inline-flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-b from-[#1d4ed8] to-[#2563eb] text-[18px] font-bold text-white shadow-xs">
              {{ getInitials(adminEditForm.name || 'AD') }}
            </div>

            <input ref="adminEditPhotoInputRef" type="file" accept="image/*" class="hidden"
              @change="handleAdminEditPhotoFileChange" />

            <button type="button" :disabled="loadingAdminDetails || adminEditModal.saving"
              class="cursor-pointer rounded-[8px] border border-[#e2e8f0] bg-[#f1f5f9] px-4 py-1.5 text-[12px] font-semibold text-[#1e293b] transition hover:bg-[#e2e8f0] disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              @click="triggerAdminEditPhotoPicker">
              Alterar
            </button>
          </div>

          <div class="flex flex-col gap-1">
            <label for="enterprise-edit-admin-name" class="text-[12px] font-semibold text-[#1e293b] dark:text-slate-300">
              Nome
            </label>
            <input id="enterprise-edit-admin-name" v-model="adminEditForm.name" type="text" required
              :disabled="loadingAdminDetails || adminEditModal.saving"
              placeholder="Nome do administrador"
              class="h-9 rounded-[10px] border border-[#cbd5e1] bg-white px-3 text-[12.5px] text-[#0f172a] placeholder:text-[#64748b] focus:border-[#1d4ed8] focus:outline-none disabled:opacity-70 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500"
              @input="adminEditModal.info = ''" />
          </div>

          <div class="flex flex-col gap-1">
            <label for="enterprise-edit-admin-email" class="text-[12px] font-semibold text-[#1e293b] dark:text-slate-300">
              Email
            </label>
            <input id="enterprise-edit-admin-email" v-model="adminEditForm.email" type="email" required
              :disabled="loadingAdminDetails || adminEditModal.saving"
              :placeholder="loadingAdminDetails ? 'A carregar email...' : 'admin@empresa.pt'"
              class="h-9 rounded-[10px] border border-[#cbd5e1] bg-white px-3 text-[12.5px] text-[#0f172a] placeholder:text-[#64748b] focus:border-[#1d4ed8] focus:outline-none disabled:opacity-70 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500"
              @input="adminEditModal.info = ''" />
          </div>

          <div class="flex flex-col gap-1">
            <span class="text-[12px] font-semibold text-[#1e293b] dark:text-slate-300">
              Cargo
            </span>
            <div
              class="flex h-10 items-center gap-2.5 rounded-[11px] border border-[#cbd5e1] bg-[#f8fafc] px-3 text-[12.5px] font-semibold text-[#475569] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
              <span
                class="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[7px] bg-[#dbeafe] text-[#1d4ed8] dark:bg-blue-500/20 dark:text-blue-400">
                <Shield :size="13" />
              </span>
              <span>Administrador</span>
            </div>
          </div>

          <div
            class="flex flex-col gap-1.5 rounded-[10px] border border-[#cbd5e1] bg-[#f8fafc] p-3 dark:border-slate-800 dark:bg-slate-950/60">
            <span class="text-[12px] font-semibold text-[#1e293b] dark:text-slate-300">
              Palavra-passe
            </span>
            <div class="flex flex-wrap items-center justify-between gap-2">
              <span class="text-[11.5px] text-[#475569] dark:text-slate-400">
                Enviar email para o administrador alterar a palavra-passe.
              </span>
              <button type="button" :disabled="adminEditModal.sendingPasswordEmail || adminEditModal.saving || loadingAdminDetails"
                class="h-8 cursor-pointer rounded-[8px] border border-[#cbd5e1] bg-white px-3 text-[11.5px] font-semibold text-[#1d4ed8] transition hover:bg-[#eff6ff] disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-blue-400 dark:hover:bg-slate-700"
                @click="sendAdminPasswordResetEmail">
                {{ adminEditModal.sendingPasswordEmail ? 'A enviar...' : 'Enviar email' }}
              </button>
            </div>
            <span v-if="adminEditModal.passwordEmailNotice" class="text-[11px] font-medium text-[#166534] dark:text-emerald-400">
              {{ adminEditModal.passwordEmailNotice }}
            </span>
          </div>

          <p v-if="adminEditModal.info"
            class="m-0 rounded-[10px] border border-[#93c5fd] bg-[#eff6ff] px-3 py-2 text-[12px] font-semibold text-[#1e40af] dark:border-blue-800/70 dark:bg-blue-950/50 dark:text-blue-300"
            role="status">
            {{ adminEditModal.info }}
          </p>

          <p v-if="adminEditModal.error"
            class="m-0 rounded-[10px] border border-[#fca5a5] bg-[#fef2f2] px-3 py-2 text-[12px] font-medium text-[#b91c1c] dark:border-red-800/70 dark:bg-red-950/50 dark:text-red-300">
            {{ adminEditModal.error }}
          </p>

          <div class="mt-1 flex justify-end gap-2">
            <button type="button"
              class="h-9 cursor-pointer rounded-[10px] border border-[#cbd5e1] bg-white px-3.5 text-[12.5px] font-semibold text-[#334155] hover:bg-[#f8fafc] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              @click="closeAdminEditModal">
              Cancelar
            </button>
            <button type="submit" :disabled="adminEditModal.saving || adminEditModal.sendingPasswordEmail || loadingAdminDetails"
              class="h-9 cursor-pointer rounded-[10px] border-0 bg-[#1d4ed8] px-4 text-[12.5px] font-semibold text-white hover:bg-[#1e40af] disabled:opacity-60 dark:bg-blue-600 dark:hover:bg-blue-500">
              {{ loadingAdminDetails ? 'A carregar...' : adminEditModal.saving ? 'A guardar...' : 'Guardar' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <div v-if="enterpriseModal.open"
      class="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(15,23,42,0.48)] p-4 dark:bg-slate-950/75"
      @click.self="closeEnterpriseModal">
      <div
        class="flex max-h-[90vh] w-full max-w-[440px] flex-col overflow-hidden rounded-[16px] border border-[#cbd5e1] bg-white shadow-[0_18px_36px_rgba(15,23,42,0.18)] dark:border-slate-800 dark:bg-slate-900">
        <div class="flex shrink-0 items-start justify-between gap-3 border-b border-[#e2e8f0] px-[22px] pt-5 pb-3.5 dark:border-slate-800">
          <div>
            <span class="mb-1 block text-[11px] font-bold tracking-[0.08em] text-[#1d4ed8] uppercase dark:text-blue-400">
              GESTÃO DE EMPRESAS
            </span>
            <h2 class="m-0 text-[17px] font-bold text-[#0f172a] dark:text-slate-100">
              {{ enterpriseModal.editingId ? 'Editar empresa' : 'Nova empresa' }}
            </h2>
          </div>
          <button type="button"
            class="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] border border-[#cbd5e1] bg-white text-[#475569] hover:bg-[#f8fafc] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white"
            @click="closeEnterpriseModal">
            <X :size="16" />
          </button>
        </div>

        <form class="flex flex-col gap-3 overflow-y-auto px-[22px] py-4" @submit.prevent="saveEnterpriseModal">
          <div class="flex flex-col items-center gap-1.5">
            <img
              v-if="enterpriseLogoPreviewSrc && !enterpriseModal.logoBroken"
              :key="enterpriseLogoPreviewSrc"
              :src="enterpriseLogoPreviewSrc"
              :alt="enterpriseForm.name || 'Logo da empresa'"
              class="h-16 w-16 rounded-[12px] border border-[#cbd5e1] object-cover shadow-xs dark:border-slate-700"
              @error="enterpriseModal.logoBroken = true"
            />
            <div v-else
              class="inline-flex h-16 w-16 items-center justify-center rounded-[12px] bg-[#dbeafe] text-[#1d4ed8] dark:bg-blue-500/20 dark:text-blue-400">
              <Briefcase :size="22" />
            </div>

            <input ref="enterpriseLogoInputRef" type="file" accept="image/*" class="hidden"
              @change="handleEnterpriseLogoFileChange" />

            <button type="button" :disabled="enterpriseModal.saving"
              class="cursor-pointer rounded-[8px] border border-[#e2e8f0] bg-[#f1f5f9] px-3.5 py-1.5 text-[12px] font-semibold text-[#1e293b] transition hover:bg-[#e2e8f0] disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              @click="triggerEnterpriseLogoPicker">
              {{ enterpriseLogoPreviewSrc ? 'Alterar logótipo' : 'Adicionar logótipo (opcional)' }}
            </button>
          </div>

          <div class="flex flex-col gap-1">
            <label for="enterprise-name" class="text-[12px] font-semibold text-[#1e293b] dark:text-slate-300">
              Nome da empresa
            </label>
            <input id="enterprise-name" v-model="enterpriseForm.name" type="text" required
              placeholder="Ex.: AeroEye Industries"
              class="h-9 rounded-[10px] border border-[#cbd5e1] bg-white px-3 text-[12.5px] text-[#0f172a] placeholder:text-[#64748b] focus:border-[#1d4ed8] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500"
              @input="enterpriseModal.info = ''" />
          </div>

          <div class="flex flex-col gap-1">
            <label for="enterprise-code" class="text-[12px] font-semibold text-[#1e293b] dark:text-slate-300">
              Código
            </label>
            <input id="enterprise-code" v-model="enterpriseForm.code" type="text" required
              placeholder="Ex.: aeroeye-industries"
              class="h-9 rounded-[10px] border border-[#cbd5e1] bg-white px-3 text-[12.5px] text-[#0f172a] placeholder:text-[#64748b] focus:border-[#1d4ed8] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500"
              @input="enterpriseModal.info = ''" />
          </div>

          <div class="flex flex-col gap-1">
            <label for="enterprise-description" class="text-[12px] font-semibold text-[#1e293b] dark:text-slate-300">
              Descrição
            </label>
            <input id="enterprise-description" v-model="enterpriseForm.description" type="text" placeholder="Opcional"
              class="h-9 rounded-[10px] border border-[#cbd5e1] bg-white px-3 text-[12.5px] text-[#0f172a] placeholder:text-[#64748b] focus:border-[#1d4ed8] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500"
              @input="enterpriseModal.info = ''" />
          </div>

          <template v-if="!enterpriseModal.editingId && isSuperAdmin">
            <div class="mt-1 rounded-[12px] border border-[#e2e8f0] bg-[#f8fafc] p-3 dark:border-slate-800 dark:bg-slate-950/60">
              <div class="mb-2.5 flex items-center gap-2">
                <span class="inline-flex h-6 w-6 items-center justify-center rounded-[7px] bg-[#dbeafe] text-[#1d4ed8] dark:bg-blue-500/20 dark:text-blue-400">
                  <Shield :size="13" />
                </span>
                <span class="text-[12px] font-bold text-[#0f172a] dark:text-slate-100">
                  Administrador inicial da empresa
                </span>
              </div>

              <div class="flex flex-col items-center gap-1.5 pb-2.5">
                <img
                  v-if="enterpriseAdminPhotoPreviewSrc && !enterpriseModal.adminPhotoBroken"
                  :key="enterpriseAdminPhotoPreviewSrc"
                  :src="enterpriseAdminPhotoPreviewSrc"
                  :alt="enterpriseForm.admin_name || 'Administrador'"
                  class="h-16 w-16 rounded-full border border-[#cbd5e1] object-cover shadow-xs dark:border-slate-700"
                  @error="enterpriseModal.adminPhotoBroken = true"
                />
                <div v-else
                  class="inline-flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-b from-[#1d4ed8] to-[#2563eb] text-[18px] font-bold text-white shadow-xs">
                  {{ getInitials(enterpriseForm.admin_name || 'AD') }}
                </div>

                <input ref="adminPhotoInputRef" type="file" accept="image/*" class="hidden"
                  @change="handleAdminPhotoFileChange" />

                <button type="button" :disabled="enterpriseModal.saving"
                  class="cursor-pointer rounded-[8px] border border-[#e2e8f0] bg-white px-3 py-1 text-[11.5px] font-semibold text-[#1e293b] transition hover:bg-[#f1f5f9] disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  @click="triggerAdminPhotoPicker">
                  {{ enterpriseAdminPhotoPreviewSrc ? 'Alterar foto' : 'Adicionar foto (opcional)' }}
                </button>
              </div>

              <div class="flex flex-col gap-2.5">
                <div class="flex flex-col gap-1">
                  <label for="enterprise-admin-name" class="text-[12px] font-semibold text-[#1e293b] dark:text-slate-300">
                    Nome do administrador
                  </label>
                  <input id="enterprise-admin-name" v-model="enterpriseForm.admin_name" type="text" required
                    placeholder="Ex.: João Marques"
                    class="h-9 rounded-[10px] border border-[#cbd5e1] bg-white px-3 text-[12.5px] text-[#0f172a] placeholder:text-[#64748b] focus:border-[#1d4ed8] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500" />
                </div>

                <div class="flex flex-col gap-1">
                  <label for="enterprise-admin-email" class="text-[12px] font-semibold text-[#1e293b] dark:text-slate-300">
                    Email do administrador
                  </label>
                  <input id="enterprise-admin-email" v-model="enterpriseForm.admin_email" type="email" required
                    placeholder="Ex.: admin@mail.pt"
                    class="h-9 rounded-[10px] border border-[#cbd5e1] bg-white px-3 text-[12.5px] text-[#0f172a] placeholder:text-[#64748b] focus:border-[#1d4ed8] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500" />
                </div>
              </div>

              <p class="mt-2.5 mb-0 text-[11px] text-[#475569] dark:text-slate-400">
                Será criada a conta de Administrador associada a esta empresa e enviado email para definir a
                palavra-passe.
              </p>
            </div>
          </template>

          <p v-if="enterpriseModal.info"
            class="m-0 rounded-[10px] border border-[#93c5fd] bg-[#eff6ff] px-3 py-2 text-[12px] font-semibold text-[#1e40af] dark:border-blue-800/70 dark:bg-blue-950/50 dark:text-blue-300"
            role="status">
            {{ enterpriseModal.info }}
          </p>

          <p v-if="enterpriseModal.error"
            class="m-0 rounded-[10px] border border-[#fca5a5] bg-[#fef2f2] px-3 py-2 text-[12px] font-medium text-[#b91c1c] dark:border-red-800/70 dark:bg-red-950/50 dark:text-red-300">
            {{ enterpriseModal.error }}
          </p>

          <div class="mt-1 flex justify-end gap-2">
            <button type="button" :disabled="enterpriseModal.saving"
              class="h-9 cursor-pointer rounded-[10px] border border-[#cbd5e1] bg-white px-3.5 text-[12.5px] font-semibold text-[#334155] hover:bg-[#f8fafc] disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              @click="closeEnterpriseModal">
              Cancelar
            </button>
            <button type="submit" :disabled="enterpriseModal.saving"
              class="h-9 cursor-pointer rounded-[10px] border-0 bg-[#1d4ed8] px-4 text-[12.5px] font-semibold text-white hover:bg-[#1e40af] disabled:opacity-60 dark:bg-blue-600 dark:hover:bg-blue-500">
              {{ enterpriseModal.saving ? 'A guardar...' : 'Guardar' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <ConfirmActionModal
      v-model:open="actionConfirm.open"
      :eyebrow="confirmEyebrow"
      :title="confirmTitle"
      :message="confirmMessage"
      :confirm-text="confirmButtonText"
      cancel-text="Cancelar"
      :loading-text="confirmLoadingText"
      :loading="actionConfirm.loading"
      :variant="confirmVariant"
      :irreversible="actionConfirm.mode === 'delete-enterprise'"
      @confirm="executeConfirmedAction"
    />
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { Briefcase, Pencil, Plus, Search, Shield, Trash2, X } from '@lucide/vue'
import ConfirmActionModal from '../../components/ConfirmActionModal.vue'
import {
  createEnterprise,
  deleteEnterprise,
  getEnterprises,
  replaceEnterpriseAdmin,
  sendAdminPasswordReset,
  updateEnterprise,
} from '../../services/Management/enterprises'
import { getUserById, getUsers, updateUser } from '../../services/Management/users'

const props = defineProps({
  currentUser: {
    type: Object,
    default: null,
  },
})

const emit = defineEmits(['updated'])

const enterprises = ref([])
const currentPage = ref(1)
const serverLastPage = ref(1)
const serverTotal = ref(0)
const serverFrom = ref(null)
const serverTo = ref(null)

const searchQuery = ref('')
const appliedSearch = ref('')
let searchDebounceTimer = null

const showSearch = computed(() => Boolean(searchQuery.value.trim()) || Number(serverTotal.value) > 1)

const loading = ref(false)
const deletingKey = ref('')
const feedbackError = ref('')
const feedbackSuccess = ref('')
const brokenLogos = reactive({})

let latestLoadId = 0
let adminLookupToken = 0

const isSuperAdmin = computed(() => props.currentUser?.role === 'super_admin')
const isAdmin = computed(() => props.currentUser?.role === 'admin')

function getCurrentEnterpriseId() {
  const user = props.currentUser
  if (!user) return null
  const raw = user.enterprise_id ?? user.enterprise?.id ?? user.enterpriseId ?? null
  if (raw == null || raw === '') return null
  const num = Number(raw)
  return Number.isNaN(num) ? String(raw).trim() : num
}

const visibleEnterprises = computed(() => {
  const list = Array.isArray(enterprises.value) ? enterprises.value : []
  if (isSuperAdmin.value) return list
  const entId = getCurrentEnterpriseId()
  if (entId != null) {
    const matched = list.filter((e) =>
      typeof entId === 'number'
        ? Number(e.id) === entId
        : String(e.id).trim() === entId
    )
    if (matched.length > 0) return matched
  }
  const currentId = props.currentUser?.id ?? null
  if (currentId != null) {
    return list.filter((e) => {
      const ownerId = e.user_id ?? e.admin_id ?? null
      return ownerId != null && Number(ownerId) === Number(currentId)
    })
  }
  return list
})

const totalPages = computed(() => Math.max(1, Number(serverLastPage.value) || 1))
const totalCount = computed(() => Number(serverTotal.value) || visibleEnterprises.value.length)
const paginatedEnterprises = computed(() => visibleEnterprises.value)

const paginationStart = computed(() => {
  if (visibleEnterprises.value.length === 0) return 0
  if (serverFrom.value != null) return Number(serverFrom.value)
  return 1
})

const paginationEnd = computed(() => {
  if (visibleEnterprises.value.length === 0) return 0
  if (serverTo.value != null) return Number(serverTo.value)
  return visibleEnterprises.value.length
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

function canEditEnterprise(enterprise) {
  if (!enterprise || isSuperAdmin.value || !isAdmin.value) return false

  const entId = getCurrentEnterpriseId()
  if (entId != null) {
    const rowId = Number(enterprise.id)
    if (
      (typeof entId === 'number' && !Number.isNaN(rowId) && rowId === entId) ||
      String(enterprise.id).trim() === String(entId)
    ) {
      return true
    }
  }

  const ownerId = enterprise.user_id ?? enterprise.admin_id ?? null
  const currentId = props.currentUser?.id ?? null
  return ownerId != null && currentId != null && Number(ownerId) === Number(currentId)
}

function canEditEnterpriseAdmin(enterprise) {
  if (!enterprise || !isSuperAdmin.value) return false
  const adminId =
    enterprise.admin_id ??
    enterprise.user_id ??
    enterprise.admin?.id ??
    enterprise.user?.id ??
    null
  const currentId = props.currentUser?.id ?? null
  return !(adminId != null && currentId != null && Number(adminId) === Number(currentId))
}

const hasEnterpriseActionColumn = computed(() =>
  visibleEnterprises.value.some((e) => canEditEnterprise(e) || isSuperAdmin.value)
)

function getInitials(name) {
  return String(name || 'AD')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('') || 'AD'
}

function getEnterpriseLogoSrc(enterprise) {
  return enterprise?.logo_url || enterprise?.logo_path || ''
}

function revokePreviewUrl(urlRef) {
  if (urlRef.value && String(urlRef.value).startsWith('blob:')) {
    URL.revokeObjectURL(urlRef.value)
  }
  urlRef.value = ''
}

async function loadEnterprises({ silent = false, page = currentPage.value } = {}) {
  const requestId = ++latestLoadId
  if (!silent || enterprises.value.length === 0) {
    loading.value = true
  }
  feedbackError.value = ''

  try {
    const result = await getEnterprises({
      currentUser: props.currentUser,
      search: appliedSearch.value,
      page,
    })
    if (requestId !== latestLoadId) return

    enterprises.value = result.enterprises || []
    Object.keys(brokenLogos).forEach((key) => {
      delete brokenLogos[key]
    })
    currentPage.value = Number(result.meta?.current_page) || Number(page) || 1
    serverLastPage.value = Math.max(1, Number(result.meta?.last_page) || 1)
    serverTotal.value = Number(result.meta?.total ?? enterprises.value.length) || 0
    serverFrom.value = result.meta?.from ?? (enterprises.value.length ? 1 : null)
    serverTo.value = result.meta?.to ?? (enterprises.value.length ? enterprises.value.length : null)
  } catch (err) {
    if (requestId !== latestLoadId) return
    feedbackError.value = err?.message || 'Não foi possível carregar as empresas.'
  } finally {
    if (requestId === latestLoadId) {
      loading.value = false
    }
  }
}

async function goToPage(page) {
  const clamped = Math.min(Math.max(1, Number(page) || 1), totalPages.value)
  if (clamped === currentPage.value) return
  currentPage.value = clamped
  await loadEnterprises({ silent: true, page: clamped })
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const enterpriseModal = reactive({
  open: false,
  editingId: null,
  saving: false,
  info: '',
  error: '',
  logoBroken: false,
  adminPhotoBroken: false,
})

const enterpriseForm = reactive({
  name: '',
  code: '',
  description: '',
  logo_path: '',
  logo_file: null,
  admin_name: '',
  admin_email: '',
  admin_photo_path: '',
  admin_photo_file: null,
})

const enterpriseLogoPreviewUrl = ref('')
const enterpriseAdminPhotoPreviewUrl = ref('')

const enterpriseLogoPreviewSrc = computed(
  () => enterpriseLogoPreviewUrl.value || enterpriseForm.logo_path || ''
)
const enterpriseAdminPhotoPreviewSrc = computed(
  () => enterpriseAdminPhotoPreviewUrl.value || enterpriseForm.admin_photo_path || ''
)

const initialEnterpriseSnapshot = ref(null)
const enterpriseLogoInputRef = ref(null)
const adminPhotoInputRef = ref(null)

function openEnterpriseModal(enterprise = null) {
  if (!enterprise && !isSuperAdmin.value) return
  if (enterprise && !canEditEnterprise(enterprise)) return

  revokePreviewUrl(enterpriseLogoPreviewUrl)
  revokePreviewUrl(enterpriseAdminPhotoPreviewUrl)

  feedbackError.value = ''
  feedbackSuccess.value = ''
  enterpriseModal.info = ''
  enterpriseModal.error = ''
  enterpriseModal.logoBroken = false
  enterpriseModal.adminPhotoBroken = false
  enterpriseModal.saving = false
  enterpriseModal.editingId = enterprise?.id ?? null

  enterpriseForm.name = enterprise?.name ?? ''
  enterpriseForm.code = enterprise?.code ?? ''
  enterpriseForm.description = enterprise?.description ?? ''
  enterpriseForm.logo_path = enterprise?.logo_url || enterprise?.logo_path || ''
  enterpriseForm.logo_file = null
  enterpriseForm.admin_name = ''
  enterpriseForm.admin_email = ''
  enterpriseForm.admin_photo_path = ''
  enterpriseForm.admin_photo_file = null

  if (enterpriseLogoInputRef.value) enterpriseLogoInputRef.value.value = ''
  if (adminPhotoInputRef.value) adminPhotoInputRef.value.value = ''

  initialEnterpriseSnapshot.value = enterprise
    ? {
        name: String(enterprise.name ?? '').trim(),
        code: String(enterprise.code ?? '').trim(),
        description: String(enterprise.description ?? '').trim(),
      }
    : null
  enterpriseModal.open = true
}

function closeEnterpriseModal() {
  revokePreviewUrl(enterpriseLogoPreviewUrl)
  revokePreviewUrl(enterpriseAdminPhotoPreviewUrl)
  enterpriseModal.open = false
  enterpriseModal.editingId = null
  enterpriseModal.saving = false
  enterpriseModal.info = ''
  enterpriseModal.error = ''
  enterpriseModal.logoBroken = false
  enterpriseModal.adminPhotoBroken = false
  enterpriseForm.logo_file = null
  enterpriseForm.admin_photo_file = null
  initialEnterpriseSnapshot.value = null
}

function triggerEnterpriseLogoPicker() {
  enterpriseLogoInputRef.value?.click()
}

function handleEnterpriseLogoFileChange(event) {
  const file = event?.target?.files?.[0]
  if (!file) return
  revokePreviewUrl(enterpriseLogoPreviewUrl)
  enterpriseForm.logo_file = file
  enterpriseLogoPreviewUrl.value = URL.createObjectURL(file)
  enterpriseModal.logoBroken = false
  enterpriseModal.info = ''
  enterpriseModal.error = ''
}

function triggerAdminPhotoPicker() {
  adminPhotoInputRef.value?.click()
}

function handleAdminPhotoFileChange(event) {
  const file = event?.target?.files?.[0]
  if (!file) return
  revokePreviewUrl(enterpriseAdminPhotoPreviewUrl)
  enterpriseForm.admin_photo_file = file
  enterpriseAdminPhotoPreviewUrl.value = URL.createObjectURL(file)
  enterpriseModal.adminPhotoBroken = false
  enterpriseModal.info = ''
  enterpriseModal.error = ''
}

const adminEditModal = reactive({
  open: false,
  enterprise: null,
  saving: false,
  sendingPasswordEmail: false,
  passwordEmailNotice: '',
  info: '',
  error: '',
  photoBroken: false,
})

const loadingAdminDetails = ref(false)

const adminEditForm = reactive({
  admin_id: null,
  name: '',
  email: '',
  photo_path: '',
  photo_file: null,
})

const adminEditPreviewUrl = ref('')
const adminEditPreviewSrc = computed(
  () => adminEditPreviewUrl.value || adminEditForm.photo_path || ''
)

const initialAdminSnapshot = ref(null)
const adminEditPhotoInputRef = ref(null)

async function hydrateAdminFromUsers(enterprise, token) {
  const adminId =
    enterprise?.admin_id ??
    enterprise?.user_id ??
    enterprise?.admin?.id ??
    enterprise?.user?.id ??
    null

  let matchedUser = null

  if (adminId != null) {
    matchedUser = await getUserById(adminId, { currentUser: props.currentUser })
  }

  if (!matchedUser && enterprise?.id != null) {
    const { users } = await getUsers({
      enterpriseId: enterprise.id,
      role: 'admin',
      currentUser: props.currentUser,
    })
    matchedUser =
      (users || []).find(
        (u) =>
          (adminId != null && Number(u.id) === Number(adminId)) ||
          Number(u.enterprise_id) === Number(enterprise.id)
      ) || null
  }

  if (token !== adminLookupToken || !adminEditModal.open) return

  if (matchedUser) {
    const resolvedName = String(matchedUser.name ?? adminEditForm.name ?? '').trim()
    const resolvedEmail = String(matchedUser.email ?? adminEditForm.email ?? '')
      .trim()
      .toLowerCase()
    const resolvedPhoto =
      matchedUser.photo_url || matchedUser.photo_path || adminEditForm.photo_path || ''

    adminEditForm.admin_id = matchedUser.id ?? adminEditForm.admin_id
    if (resolvedName) adminEditForm.name = resolvedName
    if (resolvedEmail) adminEditForm.email = resolvedEmail
    if (!adminEditForm.photo_file && resolvedPhoto) {
      adminEditForm.photo_path = resolvedPhoto
      adminEditModal.photoBroken = false
    }

    initialAdminSnapshot.value = {
      name: String(adminEditForm.name).trim(),
      email: String(adminEditForm.email).trim().toLowerCase(),
    }
  }
}

function openAdminEditModal(enterprise) {
  if (!canEditEnterpriseAdmin(enterprise)) return

  adminLookupToken += 1
  const currentToken = adminLookupToken

  revokePreviewUrl(adminEditPreviewUrl)

  feedbackError.value = ''
  feedbackSuccess.value = ''
  adminEditModal.enterprise = enterprise
  adminEditModal.info = ''
  adminEditModal.error = ''
  adminEditModal.passwordEmailNotice = ''
  adminEditModal.photoBroken = false
  adminEditModal.saving = false

  const resolvedEmail =
    enterprise?.admin_email ??
    enterprise?.admin?.email ??
    enterprise?.user?.email ??
    enterprise?.owner?.email ??
    ''

  const resolvedName =
    enterprise?.admin_name ??
    enterprise?.user_name ??
    enterprise?.admin?.name ??
    enterprise?.user?.name ??
    ''

  adminEditForm.admin_id =
    enterprise?.admin_id ??
    enterprise?.user_id ??
    enterprise?.admin?.id ??
    enterprise?.user?.id ??
    null
  adminEditForm.name = String(resolvedName || '').trim()
  adminEditForm.email = String(resolvedEmail || '').trim().toLowerCase()
  adminEditForm.photo_path =
    enterprise?.admin_photo_url ||
    enterprise?.admin_photo_path ||
    enterprise?.admin?.photo_url ||
    enterprise?.admin?.photo_path ||
    ''
  adminEditForm.photo_file = null

  if (adminEditPhotoInputRef.value) adminEditPhotoInputRef.value.value = ''

  initialAdminSnapshot.value = {
    name: String(adminEditForm.name).trim(),
    email: String(adminEditForm.email).trim().toLowerCase(),
  }
  adminEditModal.open = true

  if (!adminEditForm.email || !adminEditForm.photo_path) {
    loadingAdminDetails.value = true
    hydrateAdminFromUsers(enterprise, currentToken)
      .catch(() => {})
      .finally(() => {
        if (currentToken === adminLookupToken) {
          loadingAdminDetails.value = false
        }
      })
  }
}

function closeAdminEditModal() {
  adminLookupToken += 1
  loadingAdminDetails.value = false
  revokePreviewUrl(adminEditPreviewUrl)
  adminEditModal.open = false
  adminEditModal.enterprise = null
  adminEditModal.saving = false
  adminEditModal.info = ''
  adminEditModal.error = ''
  adminEditModal.passwordEmailNotice = ''
  adminEditModal.photoBroken = false
  adminEditForm.photo_file = null
  initialAdminSnapshot.value = null
}

function triggerAdminEditPhotoPicker() {
  adminEditPhotoInputRef.value?.click()
}

function handleAdminEditPhotoFileChange(event) {
  const file = event?.target?.files?.[0]
  if (!file) return
  revokePreviewUrl(adminEditPreviewUrl)
  adminEditForm.photo_file = file
  adminEditPreviewUrl.value = URL.createObjectURL(file)
  adminEditModal.photoBroken = false
  adminEditModal.info = ''
  adminEditModal.error = ''
}

async function sendAdminPasswordResetEmail() {
  if (!adminEditModal.enterprise) return
  adminEditModal.sendingPasswordEmail = true
  adminEditModal.passwordEmailNotice = ''
  adminEditModal.error = ''
  try {
    await sendAdminPasswordReset(adminEditForm.admin_id)
    adminEditModal.passwordEmailNotice = 'Email de redefinição enviado.'
  } catch (err) {
    adminEditModal.error = err?.message || 'Não foi possível enviar o email.'
  } finally {
    adminEditModal.sendingPasswordEmail = false
  }
}

const actionConfirm = reactive({
  open: false,
  mode: 'edit-enterprise',
  loading: false,
  enterprise: null,
})

const confirmEyebrow = computed(() =>
  actionConfirm.mode === 'delete-enterprise' ? 'AÇÃO IRREVERSÍVEL' : 'CONFIRMAR ALTERAÇÕES'
)

const confirmTitle = computed(() => {
  if (actionConfirm.mode === 'delete-enterprise') return 'Remover empresa'
  if (actionConfirm.mode === 'replace-admin') return 'Atualizar administrador'
  return 'Guardar alterações da empresa'
})

const confirmMessage = computed(() => {
  if (actionConfirm.mode === 'delete-enterprise') {
    return `Tem a certeza de que pretende remover a empresa "${actionConfirm.enterprise?.name || ''}"?`
  }
  if (actionConfirm.mode === 'replace-admin') {
    return `Tem a certeza de que pretende atualizar o administrador de "${adminEditModal.enterprise?.name || ''}"?`
  }
  return `Tem a certeza de que pretende guardar as alterações da empresa "${initialEnterpriseSnapshot.value?.name || enterpriseForm.name}"?`
})

const confirmButtonText = computed(() =>
  actionConfirm.mode === 'delete-enterprise' ? 'Sim, remover' : 'Sim, guardar'
)

const confirmLoadingText = computed(() =>
  actionConfirm.mode === 'delete-enterprise' ? 'A remover...' : 'A guardar...'
)

const confirmVariant = computed(() =>
  actionConfirm.mode === 'delete-enterprise' ? 'danger' : 'warning'
)

async function saveEnterpriseModal() {
  if (enterpriseModal.saving) return
  enterpriseModal.info = ''
  enterpriseModal.error = ''

  if (enterpriseModal.editingId) {
    const targetEnterprise = enterprises.value.find(
      (e) => Number(e.id) === Number(enterpriseModal.editingId)
    )
    if (!canEditEnterprise(targetEnterprise)) {
      enterpriseModal.error = 'Apenas o administrador da empresa pode editar os dados da empresa.'
      return
    }

    const snap = initialEnterpriseSnapshot.value
    const unchanged =
      snap &&
      !enterpriseForm.logo_file &&
      String(enterpriseForm.name).trim() === snap.name &&
      String(enterpriseForm.code).trim() === snap.code &&
      String(enterpriseForm.description ?? '').trim() === snap.description

    if (unchanged) {
      enterpriseModal.info = 'Não foram detetadas alterações nos dados da empresa.'
      return
    }
    actionConfirm.mode = 'edit-enterprise'
    actionConfirm.enterprise = null
    actionConfirm.open = true
    return
  }

  if (!isSuperAdmin.value) {
    enterpriseModal.error = 'Apenas o super administrador pode criar empresas.'
    return
  }

  const createdName = String(enterpriseForm.name || '').trim()
  enterpriseModal.saving = true
  try {
    await createEnterprise(
      {
        name: createdName,
        code: enterpriseForm.code,
        description: enterpriseForm.description,
        logo_path: enterpriseForm.logo_path,
        logo_file: enterpriseForm.logo_file,
        admin_name: enterpriseForm.admin_name,
        admin_email: enterpriseForm.admin_email,
        admin_photo_path: enterpriseForm.admin_photo_path,
        admin_photo_file: enterpriseForm.admin_photo_file,
      },
      { currentUser: props.currentUser }
    )
    feedbackSuccess.value = `Empresa "${createdName}" criada.`
    closeEnterpriseModal()
    await loadEnterprises({ silent: true, page: currentPage.value })
    emit('updated')
  } catch (err) {
    enterpriseModal.error = err?.message || 'Erro ao criar empresa.'
  } finally {
    enterpriseModal.saving = false
  }
}

function submitAdminEditModal() {
  if (adminEditModal.saving || loadingAdminDetails.value) return
  adminEditModal.info = ''
  adminEditModal.error = ''
  const snap = initialAdminSnapshot.value
  const unchanged =
    snap &&
    !adminEditForm.photo_file &&
    String(adminEditForm.name).trim() === snap.name &&
    String(adminEditForm.email).trim().toLowerCase() === snap.email

  if (unchanged) {
    adminEditModal.info = 'Não foram detetadas alterações nos dados do administrador.'
    return
  }

  actionConfirm.mode = 'replace-admin'
  actionConfirm.enterprise = adminEditModal.enterprise
  actionConfirm.open = true
}

function handleDeleteEnterprise(enterprise) {
  if (!isSuperAdmin.value) return
  feedbackError.value = ''
  feedbackSuccess.value = ''
  actionConfirm.mode = 'delete-enterprise'
  actionConfirm.enterprise = enterprise
  actionConfirm.open = true
}

async function executeConfirmedAction() {
  actionConfirm.loading = true

  if (actionConfirm.mode === 'edit-enterprise') {
    const updatedName = String(enterpriseForm.name || '').trim()
    enterpriseModal.saving = true
    try {
      await updateEnterprise(
        enterpriseModal.editingId,
        {
          name: updatedName,
          code: enterpriseForm.code,
          description: enterpriseForm.description,
          logo_path: enterpriseForm.logo_path,
          logo_file: enterpriseForm.logo_file,
          original: initialEnterpriseSnapshot.value,
        },
        { currentUser: props.currentUser }
      )
      feedbackSuccess.value = `Empresa "${updatedName}" atualizada.`
      actionConfirm.open = false
      closeEnterpriseModal()
      await loadEnterprises({ silent: true, page: currentPage.value })
      emit('updated')
    } catch (err) {
      actionConfirm.open = false
      enterpriseModal.error = err?.message || 'Erro ao atualizar empresa.'
    } finally {
      enterpriseModal.saving = false
      actionConfirm.loading = false
    }
    return
  }

  if (actionConfirm.mode === 'replace-admin') {
    adminEditModal.saving = true
    try {
      const snap = initialAdminSnapshot.value
      const nextName = String(adminEditForm.name || '').trim()
      const nextEmail = String(adminEditForm.email || '').trim().toLowerCase()
      const nameChanged = !snap || nextName !== snap.name
      const emailChanged = !snap || nextEmail !== snap.email

      const payload = {
        ...(nameChanged ? { name: nextName } : {}),
        ...(emailChanged ? { email: nextEmail } : {}),
        ...(adminEditForm.photo_file
          ? { photo_file: adminEditForm.photo_file }
          : {}),
      }

      if (adminEditForm.admin_id) {
        await updateUser(adminEditForm.admin_id, payload, {
          currentUser: props.currentUser,
        })
      } else {
        await replaceEnterpriseAdmin(
          adminEditModal.enterprise.id,
          {
            admin_id: adminEditForm.admin_id,
            name: nextName,
            email: nextEmail,
            current_email: snap?.email ?? '',
            original_name: snap?.name,
            photo_path: adminEditForm.photo_path,
            photo_file: adminEditForm.photo_file,
          },
          { currentUser: props.currentUser }
        )
      }

      feedbackSuccess.value = 'Administrador atualizado.'
      actionConfirm.open = false
      closeAdminEditModal()
      await loadEnterprises({ silent: true, page: currentPage.value })
      emit('updated')
    } catch (err) {
      actionConfirm.open = false
      adminEditModal.error = err?.message || 'Não foi possível atualizar o administrador.'
    } finally {
      adminEditModal.saving = false
      actionConfirm.loading = false
    }
    return
  }

  const enterprise = actionConfirm.enterprise
  if (!enterprise || !isSuperAdmin.value) {
    actionConfirm.loading = false
    actionConfirm.open = false
    return
  }

  deletingKey.value = `enterprise-${enterprise.id}`
  try {
    await deleteEnterprise(enterprise.id, { currentUser: props.currentUser })
    feedbackSuccess.value = `Empresa "${enterprise.name}" removida.`
    actionConfirm.open = false
    actionConfirm.enterprise = null
    await loadEnterprises({ silent: true, page: currentPage.value })
    emit('updated')
  } catch (err) {
    actionConfirm.open = false
    actionConfirm.enterprise = null
    feedbackError.value = err?.message || 'Não foi possível remover a empresa.'
  } finally {
    actionConfirm.loading = false
    deletingKey.value = ''
  }
}

watch(
  [
    appliedSearch,
    () => props.currentUser?.id,
    () => props.currentUser?.enterprise_id,
    () => props.currentUser?.enterprise?.id,
    () => props.currentUser?.enterpriseId,
  ],
  () => {
    currentPage.value = 1
    feedbackSuccess.value = ''
    loadEnterprises({ silent: true, page: 1 })
  }
)

watch(searchQuery, (nextVal) => {
  if (searchDebounceTimer) clearTimeout(searchDebounceTimer)
  searchDebounceTimer = setTimeout(() => {
    appliedSearch.value = String(nextVal || '').trim()
  }, 300)
})

onMounted(() => {
  loadEnterprises({ page: 1 })
})

onBeforeUnmount(() => {
  if (searchDebounceTimer) clearTimeout(searchDebounceTimer)
  revokePreviewUrl(enterpriseLogoPreviewUrl)
  revokePreviewUrl(enterpriseAdminPhotoPreviewUrl)
  revokePreviewUrl(adminEditPreviewUrl)
})
</script>