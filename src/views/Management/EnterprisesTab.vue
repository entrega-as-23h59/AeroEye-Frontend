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

    <div v-if="isSuperAdmin">
      <button type="button"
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
      Não existem empresas registadas.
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
                  <div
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

      <div v-if="totalPages > 1"
        class="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-[#cbd5e1] bg-white px-4 py-3 text-[12px] text-[#475569] shadow-[0_1px_3px_rgba(15,23,42,0.05)] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
        <span>
          A mostrar <strong class="text-[#0f172a] dark:text-slate-100">{{ paginationStart }}–{{ paginationEnd }}</strong> de
          <strong class="text-[#0f172a] dark:text-slate-100">{{ visibleEnterprises.length }}</strong> empresas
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
    </template>

    <!-- Modal completo de edição do Administrador da Empresa -->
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
            <img v-if="adminEditForm.photo_path" :src="adminEditForm.photo_path"
              :alt="adminEditForm.name || 'Administrador'"
              class="h-24 w-24 rounded-full border border-[#cbd5e1] object-cover shadow-xs dark:border-slate-700" />
            <div v-else
              class="inline-flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-b from-[#1d4ed8] to-[#2563eb] text-[26px] font-bold text-white shadow-xs">
              {{ getInitials(adminEditForm.name || 'AD') }}
            </div>

            <input ref="adminEditPhotoInputRef" type="file" accept="image/*" class="hidden"
              @change="handleAdminEditPhotoFileChange" />

            <button type="button"
              class="cursor-pointer rounded-[8px] border border-[#e2e8f0] bg-[#f1f5f9] px-4 py-1.5 text-[12px] font-semibold text-[#1e293b] transition hover:bg-[#e2e8f0] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              @click="triggerAdminEditPhotoPicker">
              Alterar
            </button>
          </div>

          <div class="flex flex-col gap-1">
            <label for="enterprise-edit-admin-name" class="text-[12px] font-semibold text-[#1e293b] dark:text-slate-300">
              Nome
            </label>
            <input id="enterprise-edit-admin-name" v-model="adminEditForm.name" type="text" required
              placeholder="Nome do administrador"
              class="h-9 rounded-[10px] border border-[#cbd5e1] bg-white px-3 text-[12.5px] text-[#0f172a] placeholder:text-[#64748b] focus:border-[#1d4ed8] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500"
              @input="adminEditModal.info = ''" />
          </div>

          <div class="flex flex-col gap-1">
            <label for="enterprise-edit-admin-email" class="text-[12px] font-semibold text-[#1e293b] dark:text-slate-300">
              Email
            </label>
            <input id="enterprise-edit-admin-email" v-model="adminEditForm.email" type="email" required
              placeholder="admin@empresa.pt"
              class="h-9 rounded-[10px] border border-[#cbd5e1] bg-white px-3 text-[12.5px] text-[#0f172a] placeholder:text-[#64748b] focus:border-[#1d4ed8] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500"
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
              <button type="button" :disabled="adminEditModal.sendingPasswordEmail || adminEditModal.saving"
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
            <button type="submit" :disabled="adminEditModal.saving || adminEditModal.sendingPasswordEmail"
              class="h-9 cursor-pointer rounded-[10px] border-0 bg-[#1d4ed8] px-4 text-[12.5px] font-semibold text-white hover:bg-[#1e40af] disabled:opacity-60 dark:bg-blue-600 dark:hover:bg-blue-500">
              {{ adminEditModal.saving ? 'A guardar...' : 'Guardar' }}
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
                <img v-if="enterpriseForm.admin_photo_path" :src="enterpriseForm.admin_photo_path"
                  :alt="enterpriseForm.admin_name || 'Administrador'"
                  class="h-16 w-16 rounded-full border border-[#cbd5e1] object-cover shadow-xs dark:border-slate-700" />
                <div v-else
                  class="inline-flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-b from-[#1d4ed8] to-[#2563eb] text-[18px] font-bold text-white shadow-xs">
                  {{ getInitials(enterpriseForm.admin_name || 'AD') }}
                </div>

                <input ref="adminPhotoInputRef" type="file" accept="image/*" class="hidden"
                  @change="handleAdminPhotoFileChange" />

                <button type="button"
                  class="cursor-pointer rounded-[8px] border border-[#e2e8f0] bg-white px-3 py-1 text-[11.5px] font-semibold text-[#1e293b] transition hover:bg-[#f1f5f9] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  @click="triggerAdminPhotoPicker">
                  {{ enterpriseForm.admin_photo_path ? 'Alterar foto' : 'Adicionar foto (opcional)' }}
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
            <button type="button"
              class="h-9 cursor-pointer rounded-[10px] border border-[#cbd5e1] bg-white px-3.5 text-[12.5px] font-semibold text-[#334155] hover:bg-[#f8fafc] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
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
      :irreversible="actionConfirm.mode === 'delete'"
      @confirm="executeConfirmedAction"
    />
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { Briefcase, Pencil, Plus, Shield, Trash2, X } from '@lucide/vue'
import { getSession } from '../../data/mockAuth'
import { useOperationsContext } from '../../composables/useOperationsContext'
import {
  createEnterprise,
  deleteEnterprise,
  getEnterprises,
  updateEnterprise,
} from '../../data/mockManagement/mockEnterprise'
import {
  requestUserPasswordResetEmail,
  updateUser,
} from '../../data/mockManagement/mockUsers'
import ConfirmActionModal from '../../components/ConfirmActionModal.vue'

const PAGE_SIZE = 50

const {
  selectedEnterpriseId,
  currentEnterprise,
  setEnterprise,
  refreshSummary,
} = useOperationsContext()

const currentSessionUser = computed(() => getSession()?.user || null)
const isSuperAdmin = computed(() => currentSessionUser.value?.role === 'super_admin')
const isAdmin = computed(() => currentSessionUser.value?.role === 'admin')
const hasEnterpriseActionColumn = computed(() => isSuperAdmin.value || isAdmin.value)

const enterprises = ref([])
const currentPage = ref(1)
const loading = ref(false)
const deletingKey = ref(null)
const feedbackError = ref('')
const feedbackSuccess = ref('')
const adminPhotoInputRef = ref(null)
const adminEditPhotoInputRef = ref(null)

let latestLoadId = 0

const enterpriseModal = reactive({
  open: false,
  editingId: null,
  initialSnapshot: null,
  saving: false,
  info: '',
  error: '',
})

const adminEditModal = reactive({
  open: false,
  enterprise: null,
  adminId: null,
  initialSnapshot: null,
  saving: false,
  sendingPasswordEmail: false,
  passwordEmailNotice: '',
  info: '',
  error: '',
})

const adminEditForm = reactive({
  name: '',
  email: '',
  photo_path: '',
  photo_file: null,
})

const actionConfirm = reactive({
  open: false,
  mode: 'edit', // 'edit' | 'delete' | 'edit_admin'
  loading: false,
  enterprise: null,
  adminId: null,
  adminPayload: null,
})

const enterpriseForm = reactive({
  name: '',
  code: '',
  description: '',
  admin_name: '',
  admin_email: '',
  admin_photo_path: '',
  admin_photo_file: null,
})

const visibleEnterprises = computed(() => {
  if (isSuperAdmin.value || selectedEnterpriseId?.value === 'all' || !currentEnterprise.value?.id) {
    return enterprises.value
  }
  return enterprises.value.filter(
    (e) => Number(e.id) === Number(currentEnterprise.value.id)
  )
})

const totalPages = computed(() =>
  Math.max(1, Math.ceil(visibleEnterprises.value.length / PAGE_SIZE))
)

const paginatedEnterprises = computed(() => {
  const start = (currentPage.value - 1) * PAGE_SIZE
  return visibleEnterprises.value.slice(start, start + PAGE_SIZE)
})

const paginationStart = computed(() => {
  if (visibleEnterprises.value.length === 0) return 0
  return (currentPage.value - 1) * PAGE_SIZE + 1
})

const paginationEnd = computed(() =>
  Math.min(visibleEnterprises.value.length, currentPage.value * PAGE_SIZE)
)

const confirmEyebrow = computed(() => {
  if (actionConfirm.mode === 'delete') return 'AÇÃO IRREVERSÍVEL'
  return 'CONFIRMAR ALTERAÇÕES'
})

const confirmTitle = computed(() => {
  if (actionConfirm.mode === 'delete') return 'Remover empresa'
  if (actionConfirm.mode === 'edit_admin') return 'Guardar alterações do administrador'
  return 'Guardar alterações da empresa'
})

const confirmMessage = computed(() => {
  if (actionConfirm.mode === 'delete') {
    return `Tem a certeza de que pretende remover a empresa "${actionConfirm.enterprise?.name || ''}"? Esta ação pode afetar fábricas, máquinas, drones e utilizadores associados.`
  }
  if (actionConfirm.mode === 'edit_admin') {
    const oldAdminName = adminEditModal.initialSnapshot?.name || actionConfirm.adminPayload?.name || adminEditForm.name
    return `Tem a certeza de que pretende guardar as alterações nos dados do administrador "${oldAdminName}"?`
  }
  const oldEnterpriseName = enterpriseModal.initialSnapshot?.name || enterpriseForm.name
  return `Tem a certeza de que pretende guardar as alterações efetuadas na empresa "${oldEnterpriseName}"?`
})

const confirmButtonText = computed(() => {
  if (actionConfirm.mode === 'delete') return 'Sim, remover'
  return 'Sim, guardar'
})

const confirmLoadingText = computed(() => {
  if (actionConfirm.mode === 'delete') return 'A remover...'
  return 'A guardar...'
})

const confirmVariant = computed(() => {
  if (actionConfirm.mode === 'delete') return 'danger'
  return 'warning'
})

function goToPage(page) {
  currentPage.value = Math.min(Math.max(1, page), totalPages.value)
}

function getInitials(name) {
  const parts = String(name || 'Administrador').trim().split(/\s+/)
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase() || 'AD'
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

function triggerAdminPhotoPicker() {
  adminPhotoInputRef.value?.click()
}

function handleAdminPhotoFileChange(event) {
  const file = event?.target?.files?.[0]
  if (!file) return
  enterpriseForm.admin_photo_file = file
  const reader = new FileReader()
  reader.onload = () => {
    enterpriseForm.admin_photo_path = String(reader.result || '')
  }
  reader.readAsDataURL(file)
}

function triggerAdminEditPhotoPicker() {
  adminEditPhotoInputRef.value?.click()
}

function handleAdminEditPhotoFileChange(event) {
  const file = event?.target?.files?.[0]
  if (!file) return
  adminEditModal.info = ''
  adminEditForm.photo_file = file
  const reader = new FileReader()
  reader.onload = () => {
    adminEditForm.photo_path = String(reader.result || '')
  }
  reader.readAsDataURL(file)
}

function canEditEnterprise(enterprise) {
  if (!isAdmin.value || !enterprise) return false

  const userId = Number(currentSessionUser.value?.id)
  if (userId && Number(enterprise.user_id) === userId) {
    return true
  }

  return (
    currentEnterprise.value?.id != null &&
    Number(enterprise.id) === Number(currentEnterprise.value.id)
  )
}

function getEnterpriseAdminId(enterprise) {
  const id = enterprise?.user_id ?? enterprise?.admin_id ?? null
  return id != null && Number(id) > 0 ? Number(id) : null
}

function canEditEnterpriseAdmin(enterprise) {
  if (!isSuperAdmin.value || !enterprise) return false
  return Boolean(enterprise.admin_name && getEnterpriseAdminId(enterprise))
}

function openAdminEditModal(enterprise) {
  if (!canEditEnterpriseAdmin(enterprise)) return
  feedbackError.value = ''
  feedbackSuccess.value = ''
  adminEditModal.info = ''
  adminEditModal.error = ''
  adminEditModal.passwordEmailNotice = ''
  adminEditModal.sendingPasswordEmail = false
  adminEditModal.enterprise = enterprise
  adminEditModal.adminId = getEnterpriseAdminId(enterprise)
  adminEditForm.name = enterprise.admin_name || ''
  adminEditForm.email = enterprise.admin_email || ''
  adminEditForm.photo_path = enterprise.admin_photo_path || enterprise.admin_photo_url || ''
  adminEditForm.photo_file = null
  adminEditModal.initialSnapshot = {
    name: String(adminEditForm.name).trim(),
    email: String(adminEditForm.email).trim().toLowerCase(),
    photo_path: String(adminEditForm.photo_path),
  }
  adminEditModal.open = true
}

function closeAdminEditModal() {
  adminEditModal.open = false
  adminEditModal.enterprise = null
  adminEditModal.adminId = null
  adminEditModal.initialSnapshot = null
  adminEditModal.info = ''
  adminEditModal.error = ''
  adminEditModal.passwordEmailNotice = ''
}

async function sendAdminPasswordResetEmail() {
  if (!adminEditModal.adminId || adminEditModal.sendingPasswordEmail) return
  adminEditModal.error = ''
  adminEditModal.passwordEmailNotice = ''
  adminEditModal.sendingPasswordEmail = true

  try {
    await requestUserPasswordResetEmail(adminEditModal.adminId)
    adminEditModal.passwordEmailNotice = `Email de alteração de palavra-passe enviado para ${adminEditForm.email}.`
  } catch (err) {
    adminEditModal.error = err?.message || 'Não foi possível enviar o email de palavra-passe.'
  } finally {
    adminEditModal.sendingPasswordEmail = false
  }
}

function submitAdminEditModal() {
  if (!isSuperAdmin.value || !adminEditModal.adminId || adminEditModal.saving) return
  adminEditModal.info = ''
  adminEditModal.error = ''

  const nextName = String(adminEditForm.name || '').trim()
  const nextEmail = String(adminEditForm.email || '').trim().toLowerCase()

  if (!nextName || !nextEmail) {
    adminEditModal.error = 'Preencha o nome e o email do administrador.'
    return
  }

  const snap = adminEditModal.initialSnapshot
  const samePhoto =
    !adminEditForm.photo_file &&
    String(adminEditForm.photo_path || '') === (snap?.photo_path ?? '')

  if (snap && nextName === snap.name && nextEmail === snap.email && samePhoto) {
    adminEditModal.info = 'Não foram detetadas alterações nos dados do administrador.'
    return
  }

  actionConfirm.mode = 'edit_admin'
  actionConfirm.enterprise = adminEditModal.enterprise
  actionConfirm.adminId = adminEditModal.adminId
  actionConfirm.adminPayload = {
    name: nextName,
    email: nextEmail,
    photo_path: adminEditForm.photo_path,
    photo_file: adminEditForm.photo_file,
  }
  actionConfirm.open = true
}

async function loadData({ silent = false } = {}) {
  const requestId = ++latestLoadId
  if (!silent || enterprises.value.length === 0) {
    loading.value = true
  }
  feedbackError.value = ''

  try {
    const enterpriseList = await getEnterprises({
      currentUser: currentSessionUser.value,
    })
    if (requestId !== latestLoadId) return

    enterprises.value = enterpriseList

    if (currentPage.value > totalPages.value) {
      currentPage.value = totalPages.value
    }
  } catch (err) {
    if (requestId !== latestLoadId) return
    feedbackError.value = err?.message || 'Não foi possível carregar as empresas.'
  } finally {
    if (requestId === latestLoadId) {
      loading.value = false
    }
  }
}

function openEnterpriseModal(enterprise = null) {
  if (enterprise && !isAdmin.value) return
  feedbackError.value = ''
  feedbackSuccess.value = ''
  enterpriseModal.info = ''
  enterpriseModal.error = ''
  enterpriseModal.editingId = enterprise ? enterprise.id : null
  enterpriseForm.name = enterprise ? enterprise.name : ''
  enterpriseForm.code = enterprise ? enterprise.code : ''
  enterpriseForm.description = enterprise?.description || ''
  enterpriseForm.admin_name = ''
  enterpriseForm.admin_email = ''
  enterpriseForm.admin_photo_path = ''
  enterpriseForm.admin_photo_file = null
  enterpriseModal.initialSnapshot = enterprise
    ? {
        name: String(enterpriseForm.name).trim(),
        code: String(enterpriseForm.code).trim(),
        description: String(enterpriseForm.description).trim(),
      }
    : null
  enterpriseModal.open = true
}

function closeEnterpriseModal() {
  enterpriseModal.open = false
  enterpriseModal.editingId = null
  enterpriseModal.initialSnapshot = null
  enterpriseModal.info = ''
  enterpriseModal.error = ''
}

async function saveEnterpriseModal() {
  enterpriseModal.info = ''
  enterpriseModal.error = ''

  if (enterpriseModal.editingId) {
    const snap = enterpriseModal.initialSnapshot
    const sameName = String(enterpriseForm.name ?? '').trim() === (snap?.name ?? '')
    const sameCode = String(enterpriseForm.code ?? '').trim() === (snap?.code ?? '')
    const sameDescription =
      String(enterpriseForm.description ?? '').trim() === (snap?.description ?? '')

    if (snap && sameName && sameCode && sameDescription) {
      enterpriseModal.info = 'Não foram detetadas alterações nos dados da empresa.'
      return
    }

    actionConfirm.mode = 'edit'
    actionConfirm.enterprise = null
    actionConfirm.adminId = null
    actionConfirm.adminPayload = null
    actionConfirm.open = true
    return
  }

  if (isSuperAdmin.value) {
    if (!enterpriseForm.admin_name.trim() || !enterpriseForm.admin_email.trim()) {
      enterpriseModal.error = 'Preencha o nome e o email do administrador da empresa.'
      return
    }
  }

  enterpriseModal.saving = true

  try {
    const created = await createEnterprise(
      {
        name: enterpriseForm.name,
        code: enterpriseForm.code,
        description: enterpriseForm.description,
        admin_name: enterpriseForm.admin_name,
        admin_email: enterpriseForm.admin_email,
        admin_photo_path: enterpriseForm.admin_photo_path || null,
        admin_photo_file: enterpriseForm.admin_photo_file,
      },
      { currentUser: currentSessionUser.value }
    )
    enterprises.value = [...enterprises.value, created]
    if (!isSuperAdmin.value) {
      setEnterprise?.(created.id)
    }
    feedbackSuccess.value = `Empresa "${enterpriseForm.name}" e administrador criados.`
    closeEnterpriseModal()
    await Promise.all([loadData({ silent: true }), refreshSummary()])
  } catch (err) {
    enterpriseModal.error = err?.message || 'Erro ao guardar empresa.'
  } finally {
    enterpriseModal.saving = false
  }
}

function handleDeleteEnterprise(enterprise) {
  if (!isSuperAdmin.value) return
  feedbackError.value = ''
  feedbackSuccess.value = ''
  actionConfirm.mode = 'delete'
  actionConfirm.enterprise = enterprise
  actionConfirm.adminId = null
  actionConfirm.adminPayload = null
  actionConfirm.open = true
}

async function executeConfirmedAction() {
  actionConfirm.loading = true

  if (actionConfirm.mode === 'edit_admin') {
    adminEditModal.saving = true
    try {
      const targetId = actionConfirm.adminId
      const payload = actionConfirm.adminPayload || {
        name: adminEditForm.name.trim(),
        email: adminEditForm.email.trim().toLowerCase(),
        photo_path: adminEditForm.photo_path,
        photo_file: adminEditForm.photo_file,
      }
      const updatedAdmin = await updateUser(targetId, payload, {
        currentUser: currentSessionUser.value,
      })

      enterprises.value = enterprises.value.map((e) =>
        Number(getEnterpriseAdminId(e)) === Number(targetId)
          ? {
              ...e,
              admin_name: updatedAdmin?.name ?? payload.name,
              admin_email: updatedAdmin?.email ?? payload.email,
              admin_photo_path: updatedAdmin?.photo_path ?? payload.photo_path,
            }
          : e
      )

      actionConfirm.open = false
      closeAdminEditModal()
      feedbackSuccess.value = updatedAdmin?.email_changed
        ? `Dados do administrador "${updatedAdmin.name}" atualizados. Foi enviada notificação e link de definição de palavra-passe para ${updatedAdmin.email}.`
        : `Dados do administrador "${updatedAdmin?.name ?? payload.name}" atualizados.`
      await loadData({ silent: true })
    } catch (err) {
      actionConfirm.open = false
      adminEditModal.error = err?.message || 'Não foi possível guardar os dados do administrador.'
    } finally {
      adminEditModal.saving = false
      actionConfirm.loading = false
    }
    return
  }

  if (actionConfirm.mode === 'edit') {
    enterpriseModal.saving = true
    try {
      const updated = await updateEnterprise(
        enterpriseModal.editingId,
        {
          name: enterpriseForm.name,
          code: enterpriseForm.code,
          description: enterpriseForm.description,
        },
        { currentUser: currentSessionUser.value }
      )
      enterprises.value = enterprises.value.map((e) =>
        Number(e.id) === Number(enterpriseModal.editingId) ? { ...e, ...updated } : e
      )
      feedbackSuccess.value = `Empresa "${enterpriseForm.name}" atualizada.`
      actionConfirm.open = false
      closeEnterpriseModal()
      await Promise.all([loadData({ silent: true }), refreshSummary()])
    } catch (err) {
      actionConfirm.open = false
      enterpriseModal.error = err?.message || 'Erro ao guardar empresa.'
    } finally {
      enterpriseModal.saving = false
      actionConfirm.loading = false
    }
    return
  }

  const enterprise = actionConfirm.enterprise
  if (!isSuperAdmin.value || !enterprise) {
    actionConfirm.loading = false
    actionConfirm.open = false
    return
  }

  const key = `enterprise-${enterprise.id}`
  deletingKey.value = key
  try {
    await deleteEnterprise(enterprise.id, { currentUser: currentSessionUser.value })
    enterprises.value = enterprises.value.filter(
      (e) => Number(e.id) !== Number(enterprise.id)
    )
    feedbackSuccess.value = `Empresa "${enterprise.name}" removida.`
    actionConfirm.open = false
    actionConfirm.enterprise = null
    await Promise.all([loadData({ silent: true }), refreshSummary()])
  } catch (err) {
    actionConfirm.open = false
    actionConfirm.enterprise = null
    feedbackError.value = err?.message || 'Não foi possível remover a empresa.'
  } finally {
    actionConfirm.loading = false
    deletingKey.value = null
  }
}

watch(
  [selectedEnterpriseId, () => currentEnterprise.value?.id],
  () => {
    currentPage.value = 1
    feedbackSuccess.value = ''
    loadData({ silent: true })
  }
)

onMounted(() => {
  loadData()
})
</script>