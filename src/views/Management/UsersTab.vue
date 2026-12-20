<template>
  <div class="flex w-full flex-col gap-3">
    <p v-if="feedbackError"
      class="m-0 rounded-[12px] border border-[#fca5a5] bg-[#fef2f2] px-[14px] py-[10px] text-[12.5px] font-medium text-[#b91c1c] dark:border-red-800/70 dark:bg-red-950/50 dark:text-red-300">
      {{ feedbackError }}
    </p>

    <p v-if="feedbackSuccess"
      class="m-0 rounded-[12px] border border-[#86efac] bg-[#f0fdf4] px-[14px] py-[10px] text-[12.5px] font-medium text-[#166534] dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:text-emerald-300">
      {{ feedbackSuccess }}
    </p>

    <div class="flex flex-wrap items-center gap-2.5">
      <div class="relative inline-flex items-center">
        <Search :size="15" class="pointer-events-none absolute left-3 text-[#64748b] dark:text-slate-400" />
        <input v-model="userSearchQuery" type="search" placeholder="Pesquisar nome, email ou fábrica..."
          class="h-9 w-full min-w-0 rounded-[10px] border border-[#cbd5e1] bg-white pr-3 pl-9 text-[12.5px] text-[#0f172a] placeholder:text-[#64748b] focus:border-[#1d4ed8] focus:outline-none sm:w-[250px] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500" />
      </div>

      <button v-if="canCreateUsers" type="button"
        class="inline-flex h-9 cursor-pointer items-center gap-2 rounded-[11px] border border-[#cbd5e1] bg-white pr-3 pl-1.5 text-[12px] font-bold text-[#0f172a] shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition hover:border-[#94a3b8] hover:bg-[#f8fafc] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-slate-600 dark:hover:bg-slate-800"
        @click="openUserModal()">
        <span
          class="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#dbeafe] text-[#1d4ed8] dark:bg-blue-500/20 dark:text-blue-400">
          <Plus :size="13" />
        </span>
        <span>Novo Utilizador</span>
      </button>
    </div>

    <div v-if="loading"
      class="rounded-[14px] border border-[#cbd5e1] bg-white px-4 py-5 text-center text-[12.5px] font-medium text-[#475569] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
      A carregar utilizadores...
    </div>

    <section v-else
      class="flex flex-col gap-4 rounded-[16px] border border-[#cbd5e1] bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.05)] dark:border-slate-800 dark:bg-slate-900">
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span
            class="mb-0.5 block text-[11px] font-bold tracking-[0.08em] text-[#1d4ed8] uppercase dark:text-blue-400">
            EQUIPA
          </span>
          <h2 class="m-0 text-[17px] font-bold text-[#0f172a] dark:text-slate-100">
            Utilizadores
          </h2>
        </div>

        <span class="text-[12px] font-medium text-[#475569] dark:text-slate-400">
          {{ totalCount }} {{ totalCount === 1 ? 'conta' : 'contas' }}
        </span>
      </div>

      <div v-if="!isSuperAdmin"
        class="flex flex-wrap items-center gap-1.5 border-b border-[#cbd5e1] pb-2.5 dark:border-slate-800">
        <button type="button" class="cursor-pointer rounded-[8px] px-3 py-1 text-[12px] font-semibold transition"
          :class="activeRoleTab === 'all'
            ? 'bg-[#243247] text-white dark:bg-blue-600'
            : 'bg-[#f1f5f9] text-[#475569] hover:bg-[#e2e8f0] hover:text-[#0f172a] dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-slate-100'
            " @click="activeRoleTab = 'all'">
          Todos ({{ factoryScopedUsers.length }})
        </button>

        <button v-for="roleItem in visibleRoleTabs" :key="roleItem.key" type="button"
          class="cursor-pointer rounded-[8px] px-3 py-1 text-[12px] font-semibold transition" :class="activeRoleTab === roleItem.key
            ? 'bg-[#243247] text-white dark:bg-blue-600'
            : 'bg-[#f1f5f9] text-[#475569] hover:bg-[#e2e8f0] hover:text-[#0f172a] dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-slate-100'
            " @click="activeRoleTab = roleItem.key">
          {{ roleItem.plural }} ({{ countByRole(roleItem.key) }})
        </button>
      </div>

      <div v-if="filteredUsers.length === 0"
        class="rounded-[12px] border border-[#cbd5e1] bg-[#f8fafc] px-4 py-5 text-center text-[12.5px] font-medium text-[#475569] dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
        {{ userSearchQuery.trim() ? 'Sem utilizadores para a pesquisa indicada.' : 'Sem utilizadores neste perfil.' }}
      </div>

      <template v-else>
        <div class="grid grid-cols-1 gap-3.5 md:grid-cols-2">
          <article v-for="user in paginatedUsers" :key="user.id"
            class="flex items-start justify-between gap-3 rounded-[14px] border border-[#cbd5e1] bg-white p-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] dark:border-slate-800 dark:bg-slate-950/50">
            <div class="flex min-w-0 items-start gap-3">
              <img v-if="getUserPhotoUrl(user) && !failedUserPhotoIds[user.id]" :src="getUserPhotoUrl(user)"
                :alt="user.name"
                class="h-10 w-10 shrink-0 rounded-full border border-[#cbd5e1] object-cover dark:border-slate-700"
                @error="handleUserPhotoError(user.id)" />
              <div v-else
                class="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#243247] text-[12.5px] font-bold text-white dark:bg-slate-700">
                {{ getInitials(user.name) }}
              </div>

              <div class="flex min-w-0 flex-col gap-0.5">
                <div class="flex flex-wrap items-center gap-2">
                  <strong class="truncate text-[13.5px] font-bold text-[#0f172a] dark:text-slate-100">
                    {{ user.name }}
                  </strong>
                  <span
                    class="rounded-[6px] bg-[#dbeafe] px-2 py-0.5 text-[10.5px] font-semibold text-[#1d4ed8] dark:bg-blue-500/20 dark:text-blue-300">
                    {{ getRoleLabel(user.role) }}
                  </span>
                </div>

                <span class="truncate text-[12px] text-[#475569] dark:text-slate-400">
                  {{ user.email }}
                </span>

                <span v-if="user.role === 'admin'"
                  class="mt-0.5 text-[11px] font-medium text-[#475569] dark:text-slate-400">
                  {{ user.enterprise_name ? `Empresa: ${user.enterprise_name}` : 'Sem empresa atribuída' }}
                </span>

                <span v-else-if="user.factory_names?.length"
                  class="mt-0.5 text-[11px] font-medium text-[#475569] dark:text-slate-400">
                  {{ user.factory_names.join(', ') }}
                </span>
              </div>
            </div>

            <div v-if="canEditUser(user) || canDeleteUser(user)" class="flex shrink-0 items-center gap-1.5">
              <button v-if="canEditUser(user)" type="button" title="Editar utilizador"
                :disabled="deletingKey === `user-${user.id}`"
                class="inline-flex h-[30px] cursor-pointer items-center gap-[5px] rounded-[8px] border border-[#cbd5e1] bg-white px-[10px] text-[12px] font-semibold text-[#1e293b] transition-[background,border-color] duration-150 hover:border-[#94a3b8] hover:bg-[#f8fafc] disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-700"
                @click="openUserModal(user)">
                <SquarePen :size="13" />
                Editar
              </button>
              <button v-if="canDeleteUser(user)" type="button" title="Remover utilizador"
                :disabled="deletingKey === `user-${user.id}`"
                class="inline-flex h-[30px] cursor-pointer items-center gap-[5px] rounded-[8px] border border-[#fca5a5] bg-white px-[10px] text-[12px] font-semibold text-[#dc2626] transition-[background,border-color] duration-150 hover:bg-[#fef2f2] disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-800/70 dark:bg-slate-800 dark:text-red-400 dark:hover:bg-red-950/50"
                @click="handleDeleteUser(user)">
                <Trash2 :size="13" />
                Remover
              </button>
            </div>
          </article>
        </div>

        <nav v-if="totalPages > 1 || totalCount > 0" aria-label="Paginação de utilizadores"
          class="flex flex-wrap items-center justify-between gap-3 border-t border-[#e2e8f0] pt-3 text-[12px] text-[#475569] dark:border-slate-800 dark:text-slate-400">
          <span>
            A mostrar <strong class="text-[#0f172a] dark:text-slate-100">{{ paginationStart }}–{{ paginationEnd
            }}</strong> de
            <strong class="text-[#0f172a] dark:text-slate-100">{{ totalCount }}</strong> contas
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
      </template>
    </section>

    <div v-if="userModal.open"
      class="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(15,23,42,0.48)] p-4 dark:bg-slate-950/75"
      @click.self="closeUserModal">
      <div
        class="flex max-h-[90vh] w-full max-w-[440px] flex-col overflow-hidden rounded-[16px] border border-[#cbd5e1] bg-white shadow-[0_18px_36px_rgba(15,23,42,0.18)] dark:border-slate-800 dark:bg-slate-900">
        <div
          class="flex shrink-0 items-start justify-between gap-3 border-b border-[#e2e8f0] px-[22px] pt-5 pb-3.5 dark:border-slate-800">
          <div>
            <span
              class="mb-1 block text-[11px] font-bold tracking-[0.08em] text-[#1d4ed8] uppercase dark:text-blue-400">
              EQUIPA E ACESSOS
            </span>
            <h2 class="m-0 text-[17px] font-bold text-[#0f172a] dark:text-slate-100">
              {{ userModal.editingId ? 'Editar utilizador' : 'Novo utilizador' }}
            </h2>
          </div>
          <button type="button"
            class="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] border border-[#cbd5e1] bg-white text-[#475569] hover:bg-[#f8fafc] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white"
            @click="closeUserModal">
            <X :size="16" />
          </button>
        </div>

        <form class="flex flex-col gap-3 overflow-y-auto px-[22px] py-4" @submit.prevent="saveUserModal">
          <div class="flex flex-col items-center gap-2">
            <img v-if="userPhotoPreview" :src="userPhotoPreview" :alt="userForm.name || 'Utilizador'"
              class="h-24 w-24 rounded-full border border-[#cbd5e1] object-cover shadow-xs dark:border-slate-700" />
            <div v-else
              class="inline-flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-b from-[#1d4ed8] to-[#2563eb] text-[26px] font-bold text-white shadow-xs">
              {{ getInitials(userForm.name || 'AD') }}
            </div>

            <input ref="userPhotoInputRef" type="file" accept="image/*" class="hidden"
              @change="handleUserPhotoFileChange" />

            <button type="button"
              class="cursor-pointer rounded-[8px] border border-[#e2e8f0] bg-[#f1f5f9] px-4 py-1.5 text-[12px] font-semibold text-[#1e293b] transition hover:bg-[#e2e8f0] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              @click="triggerUserPhotoPicker">
              Alterar
            </button>
          </div>

          <div class="flex flex-col gap-1">
            <label for="user-name" class="text-[12px] font-semibold text-[#1e293b] dark:text-slate-300">
              Nome
            </label>
            <input id="user-name" v-model="userForm.name" type="text" required placeholder="Ex.: João Marques"
              class="h-9 rounded-[10px] border border-[#cbd5e1] bg-white px-3 text-[12.5px] text-[#0f172a] placeholder:text-[#64748b] focus:border-[#1d4ed8] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500"
              @input="userModal.info = ''" />
          </div>

          <div class="flex flex-col gap-1">
            <label for="user-email" class="text-[12px] font-semibold text-[#1e293b] dark:text-slate-300">
              Email
            </label>
            <input id="user-email" v-model="userForm.email" type="email" required placeholder="Ex.: utilizador@mail.pt"
              class="h-9 rounded-[10px] border border-[#cbd5e1] bg-white px-3 text-[12.5px] text-[#0f172a] placeholder:text-[#64748b] focus:border-[#1d4ed8] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500"
              @input="userModal.info = ''" />
          </div>

          <div ref="roleDropdownRef" class="relative flex flex-col gap-1">
            <span class="text-[12px] font-semibold text-[#1e293b] dark:text-slate-300">
              Cargo
            </span>

            <button type="button" :disabled="isRoleDropdownDisabled" :aria-expanded="roleDropdownOpen"
              class="flex h-10 w-full cursor-pointer items-center justify-between gap-2.5 rounded-[10px] border border-[#cbd5e1] bg-white px-3 text-left transition-[border-color,box-shadow,background] duration-150 hover:border-[#94a3b8] hover:bg-[#f8fafc] focus:border-[#1d4ed8] focus:shadow-[0_0_0_3px_rgba(29,78,216,0.12)] focus:outline-none disabled:cursor-not-allowed disabled:bg-[#f8fafc] disabled:text-[#64748b] dark:border-slate-700 dark:bg-slate-950 dark:hover:border-slate-600 dark:hover:bg-slate-800/70 dark:focus:border-blue-500 dark:disabled:bg-slate-900 dark:disabled:text-slate-500"
              @click="toggleRoleDropdown">
              <span class="flex min-w-0 items-center gap-2.5">
                <span
                  class="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[7px] bg-[#dbeafe] text-[#1d4ed8] dark:bg-blue-500/20 dark:text-blue-400">
                  <Shield :size="13" />
                </span>
                <span class="truncate text-[12.5px] font-semibold text-[#0f172a] dark:text-slate-100">
                  {{ selectedUserRoleLabel }}
                </span>
              </span>

              <ChevronDown v-if="!isRoleDropdownDisabled" :size="15"
                class="shrink-0 text-[#64748b] transition-transform duration-150 dark:text-slate-400"
                :class="{ 'rotate-180': roleDropdownOpen }" />
            </button>

            <div v-if="roleDropdownOpen && !isRoleDropdownDisabled"
              class="absolute top-[calc(100%+4px)] right-0 left-0 z-30 flex flex-col gap-0.5 rounded-[12px] border border-[#cbd5e1] bg-white p-1 shadow-[0_12px_24px_rgba(15,23,42,0.14)] dark:border-slate-700 dark:bg-slate-800">
              <button v-for="roleItem in selectableUserRoles" :key="roleItem.key" type="button"
                class="flex w-full cursor-pointer items-center justify-between gap-2 rounded-[8px] border-0 px-2.5 py-2 text-left text-[12.5px] transition-colors duration-100"
                :class="userForm.role === roleItem.key
                  ? 'bg-[#eff6ff] font-semibold text-[#1d4ed8] dark:bg-blue-500/20 dark:text-blue-300'
                  : 'bg-transparent font-medium text-[#0f172a] hover:bg-[#f8fafc] dark:text-slate-200 dark:hover:bg-slate-700/70'
                  " @click="selectUserRole(roleItem.key)">
                <span>{{ roleItem.label }}</span>
                <Check v-if="userForm.role === roleItem.key" :size="15"
                  class="shrink-0 text-[#1d4ed8] dark:text-blue-400" />
              </button>
            </div>
          </div>

          <div v-if="isFactoryScopedUserRole" ref="factoryDropdownRef" class="relative flex flex-col gap-[5px]">
            <div class="flex items-center justify-between">
              <span class="text-[12px] font-semibold text-[#1e293b] dark:text-slate-300">
                Fábricas associadas
              </span>
              <span v-if="selectedFactoriesForUser.length > 0"
                class="rounded-full bg-[#eff6ff] px-2 py-0.5 text-[10.5px] font-semibold text-[#1d4ed8] dark:bg-blue-500/20 dark:text-blue-300">
                {{ selectedFactoriesForUser.length }} {{ selectedFactoriesForUser.length === 1 ? 'selecionada' :
                  'selecionadas' }}
              </span>
            </div>

            <button type="button" :disabled="selectableFactoriesForUser.length === 0" :aria-expanded="factoryDropdownOpen"
              class="flex h-10 w-full cursor-pointer items-center justify-between gap-2.5 rounded-[10px] border border-[#cbd5e1] bg-white px-3 text-left transition-[border-color,box-shadow,background] duration-150 hover:border-[#94a3b8] hover:bg-[#f8fafc] focus:border-[#1d4ed8] focus:shadow-[0_0_0_3px_rgba(29,78,216,0.12)] focus:outline-none disabled:cursor-not-allowed disabled:bg-[#f8fafc] disabled:text-[#94a3b8] dark:border-slate-700 dark:bg-slate-950 dark:hover:border-slate-600 dark:hover:bg-slate-800/70 dark:focus:border-blue-500 dark:disabled:bg-slate-900 dark:disabled:text-slate-600"
              @click="toggleFactoryDropdown">
              <span class="flex min-w-0 items-center gap-2.5">
                <span
                  class="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[7px] bg-[#dbeafe] text-[#1d4ed8] dark:bg-blue-500/20 dark:text-blue-400">
                  <Factory :size="13" />
                </span>
                <span class="truncate text-[12.5px] font-semibold"
                  :class="selectedFactoriesForUser.length > 0 ? 'text-[#0f172a] dark:text-slate-100' : 'text-[#64748b] dark:text-slate-400'">
                  {{ factoryDropdownButtonLabel }}
                </span>
              </span>
              <ChevronDown :size="15"
                class="shrink-0 text-[#64748b] transition-transform duration-150 dark:text-slate-400"
                :class="{ 'rotate-180': factoryDropdownOpen }" />
            </button>

            <div v-if="factoryDropdownOpen"
              class="absolute right-0 bottom-[calc(100%+4px)] left-0 z-30 flex max-h-[210px] flex-col gap-0.5 overflow-y-auto rounded-[12px] border border-[#cbd5e1] bg-white p-1 shadow-[0_12px_24px_rgba(15,23,42,0.14)] dark:border-slate-700 dark:bg-slate-800">
              <div v-if="selectableFactoriesForUser.length === 0"
                class="px-3 py-2 text-[12px] text-[#64748b] dark:text-slate-400">
                Sem fábricas disponíveis
              </div>

              <button v-for="factory in selectableFactoriesForUser" :key="factory.id" type="button"
                class="flex w-full cursor-pointer items-center justify-between gap-2 rounded-[8px] border-0 px-2.5 py-2 text-left transition-colors duration-100"
                :class="isFactorySelected(factory.id)
                  ? 'bg-[#eff6ff] text-[#1d4ed8] dark:bg-blue-500/20 dark:text-blue-300'
                  : 'bg-transparent text-[#0f172a] hover:bg-[#f8fafc] dark:text-slate-200 dark:hover:bg-slate-700/70'
                  " @click="toggleFactorySelection(factory.id)">
                <span class="flex min-w-0 flex-col">
                  <span class="truncate text-[12.5px] font-semibold">
                    {{ factory.name }}
                  </span>
                  <span v-if="factory.location || factory.code"
                    class="truncate text-[11px] text-[#64748b] dark:text-slate-400">
                    {{ [factory.location, factory.code].filter(Boolean).join(' · ') }}
                  </span>
                </span>
                <Check v-if="isFactorySelected(factory.id)" :size="15"
                  class="shrink-0 text-[#1d4ed8] dark:text-blue-400" />
              </button>
            </div>
          </div>

          <div v-if="userModal.editingId"
            class="flex flex-col gap-1.5 rounded-[10px] border border-[#cbd5e1] bg-[#f8fafc] p-3 dark:border-slate-800 dark:bg-slate-950/60">
            <span class="text-[12px] font-semibold text-[#1e293b] dark:text-slate-300">
              Palavra-passe
            </span>
            <div class="flex flex-wrap items-center justify-between gap-2">
              <span class="text-[11.5px] text-[#475569] dark:text-slate-400">
                Enviar email para o utilizador alterar a palavra-passe.
              </span>
              <button type="button" :disabled="userModal.sendingPasswordEmail || userModal.saving"
                class="h-8 cursor-pointer rounded-[8px] border border-[#cbd5e1] bg-white px-3 text-[11.5px] font-semibold text-[#1d4ed8] transition hover:bg-[#eff6ff] disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-blue-400 dark:hover:bg-slate-700"
                @click="sendPasswordResetEmail">
                {{ userModal.sendingPasswordEmail ? 'A enviar...' : 'Enviar email' }}
              </button>
            </div>
            <span v-if="userModal.passwordEmailNotice"
              class="text-[11px] font-medium text-[#166534] dark:text-emerald-400">
              {{ userModal.passwordEmailNotice }}
            </span>
          </div>

          <p v-else
            class="m-0 rounded-[10px] border border-[#cbd5e1] bg-[#f8fafc] px-3 py-2 text-[11.5px] text-[#475569] dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
            Será enviado um email ao utilizador para definir a sua palavra-passe.
          </p>

          <p v-if="userModal.info"
            class="m-0 rounded-[10px] border border-[#93c5fd] bg-[#eff6ff] px-3 py-2 text-[12px] font-semibold text-[#1e40af] dark:border-blue-800/70 dark:bg-blue-950/50 dark:text-blue-300"
            role="status">
            {{ userModal.info }}
          </p>

          <p v-if="userModal.error"
            class="m-0 rounded-[10px] border border-[#fca5a5] bg-[#fef2f2] px-3 py-2 text-[12px] font-medium text-[#b91c1c] dark:border-red-800/70 dark:bg-red-950/50 dark:text-red-300">
            {{ userModal.error }}
          </p>

          <div class="mt-1 flex justify-end gap-2">
            <button type="button"
              class="h-9 cursor-pointer rounded-[10px] border border-[#cbd5e1] bg-white px-3.5 text-[12.5px] font-semibold text-[#334155] hover:bg-[#f8fafc] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              @click="closeUserModal">
              Cancelar
            </button>
            <button type="submit" :disabled="userModal.saving || userModal.sendingPasswordEmail"
              class="h-9 cursor-pointer rounded-[10px] border-0 bg-[#1d4ed8] px-4 text-[12.5px] font-semibold text-white hover:bg-[#1e40af] disabled:opacity-60 dark:bg-blue-600 dark:hover:bg-blue-500">
              {{ userModal.saving ? 'A guardar...' : 'Guardar' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <div v-if="replaceAdminModal.open"
      class="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(15,23,42,0.48)] p-3 dark:bg-slate-950/75"
      @click.self="closeReplaceAdminModal">
      <div
        class="w-full max-w-[440px] rounded-[16px] border border-[#cbd5e1] bg-white px-[20px] py-4 shadow-[0_18px_36px_rgba(15,23,42,0.18)] dark:border-slate-800 dark:bg-slate-900">
        <div class="mb-2.5 flex items-start justify-between gap-3">
          <div>
            <span
              class="mb-0.5 block text-[10.5px] font-bold tracking-[0.08em] text-[#dc2626] uppercase dark:text-red-400">
              SUBSTITUIÇÃO OBRIGATÓRIA
            </span>
            <h2 class="m-0 text-[16.5px] font-bold text-[#0f172a] dark:text-slate-100">
              Remover administrador
            </h2>
          </div>
          <button type="button"
            class="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] border border-[#cbd5e1] bg-white text-[#475569] hover:bg-[#f8fafc] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white"
            @click="closeReplaceAdminModal">
            <X :size="16" />
          </button>
        </div>

        <p
          class="mt-0 mb-2.5 rounded-[10px] border border-[#fde68a] bg-[#fffbeb] px-3 py-2 text-[11.5px] text-[#92400e] dark:border-amber-800/70 dark:bg-amber-950/50 dark:text-amber-200">
          O administrador <strong class="dark:text-amber-100">{{ replaceAdminModal.targetUser?.name }}</strong> está
          associado à empresa
          <strong class="dark:text-amber-100">{{ replaceAdminModal.enterprise?.name }}</strong>. Crie um novo
          administrador para assumir a empresa antes de concluir a remoção.
        </p>

        <form class="flex flex-col gap-2.5" @submit.prevent="confirmReplaceAndDeleteAdmin">
          <div class="flex flex-col items-center gap-1.5">
            <img v-if="replaceAdminPhotoPreview" :src="replaceAdminPhotoPreview"
              :alt="replaceAdminForm.name || 'Administrador'"
              class="h-20 w-20 rounded-full border border-[#cbd5e1] object-cover shadow-xs dark:border-slate-700" />
            <div v-else
              class="inline-flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-b from-[#1d4ed8] to-[#2563eb] text-[22px] font-bold text-white shadow-xs">
              {{ getInitials(replaceAdminForm.name || 'AD') }}
            </div>

            <input ref="replaceAdminPhotoInputRef" type="file" accept="image/*" class="hidden"
              @change="handleReplaceAdminPhotoFileChange" />

            <button type="button"
              class="cursor-pointer rounded-[8px] border border-[#e2e8f0] bg-[#f1f5f9] px-4 py-1.5 text-[12px] font-semibold text-[#1e293b] transition hover:bg-[#e2e8f0] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              @click="triggerReplaceAdminPhotoPicker">
              Alterar
            </button>
          </div>

          <div class="flex flex-col gap-1">
            <label for="replace-admin-name" class="text-[11.5px] font-semibold text-[#1e293b] dark:text-slate-300">
              Nome
            </label>
            <input id="replace-admin-name" v-model="replaceAdminForm.name" type="text" required
              placeholder="Ex.: João Marques"
              class="h-8 rounded-[10px] border border-[#cbd5e1] bg-white px-3 text-[12px] text-[#0f172a] placeholder:text-[#64748b] focus:border-[#1d4ed8] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500" />
          </div>

          <div class="flex flex-col gap-1">
            <label for="replace-admin-email" class="text-[11.5px] font-semibold text-[#1e293b] dark:text-slate-300">
              Email
            </label>
            <input id="replace-admin-email" v-model="replaceAdminForm.email" type="email" required
              placeholder="utilizador@aeroeye.pt"
              class="h-8 rounded-[10px] border border-[#cbd5e1] bg-white px-3 text-[12px] text-[#0f172a] placeholder:text-[#64748b] focus:border-[#1d4ed8] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500" />
          </div>

          <div class="flex flex-col gap-1">
            <span class="text-[11.5px] font-semibold text-[#1e293b] dark:text-slate-300">
              Cargo
            </span>
            <div
              class="flex h-8 items-center gap-2 rounded-[10px] border border-[#cbd5e1] bg-[#f8fafc] px-3 text-[12px] font-semibold text-[#475569] dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
              <Shield :size="13" class="text-[#1d4ed8] dark:text-blue-400" />
              <span>Administrador</span>
            </div>
          </div>

          <p
            class="m-0 rounded-[10px] border border-[#cbd5e1] bg-[#f8fafc] px-3 py-1.5 text-[11px] text-[#475569] dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
            Será enviado um email ao utilizador para definir a sua palavra-passe.
          </p>

          <p v-if="replaceAdminModal.error"
            class="m-0 rounded-[10px] border border-[#fca5a5] bg-[#fef2f2] px-3 py-1.5 text-[11.5px] font-medium text-[#b91c1c] dark:border-red-800/70 dark:bg-red-950/50 dark:text-red-300">
            {{ replaceAdminModal.error }}
          </p>

          <div class="mt-0.5 flex justify-end gap-2">
            <button type="button"
              class="h-8 cursor-pointer rounded-[10px] border border-[#cbd5e1] bg-white px-3 text-[12px] font-semibold text-[#334155] hover:bg-[#f8fafc] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              @click="closeReplaceAdminModal">
              Cancelar
            </button>
            <button type="submit" :disabled="replaceAdminModal.saving"
              class="h-8 cursor-pointer rounded-[10px] border-0 bg-[#dc2626] px-3.5 text-[12px] font-semibold text-white hover:bg-[#b91c1c] disabled:opacity-60 dark:bg-red-600 dark:hover:bg-red-500">
              {{ replaceAdminModal.saving ? 'A substituir...' : 'Guardar e remover anterior' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <ConfirmActionModal v-model:open="actionConfirm.open"
      :eyebrow="actionConfirm.mode === 'edit' ? 'CONFIRMAR ALTERAÇÕES' : 'AÇÃO IRREVERSÍVEL'"
      :title="actionConfirm.mode === 'edit' ? 'Guardar alterações do utilizador' : 'Remover utilizador'"
      :message="actionConfirm.mode === 'replace_admin'
        ? `Tem a certeza de que pretende remover o administrador &quot;${replaceAdminModal.targetUser?.name || ''}&quot; da empresa &quot;${replaceAdminModal.enterprise?.name || ''}&quot; e atribuir ao novo administrador &quot;${replaceAdminForm.name}&quot;?`
        : actionConfirm.mode === 'delete'
          ? `Tem a certeza de que pretende remover o utilizador &quot;${actionConfirm.user?.name || ''}&quot; (${actionConfirm.user?.email || ''})?`
          : `Tem a certeza de que pretende guardar as alterações efetuadas no utilizador &quot;${userModal.initialSnapshot?.name || userForm.name}&quot;?`"
      :confirm-text="actionConfirm.mode === 'edit' ? 'Sim, guardar' : 'Sim, remover'" cancel-text="Cancelar"
      :loading-text="actionConfirm.mode === 'edit' ? 'A guardar...' : 'A remover...'" :loading="actionConfirm.loading"
      :variant="actionConfirm.mode === 'edit' ? 'warning' : 'danger'" :irreversible="actionConfirm.mode !== 'edit'"
      @confirm="executeConfirmedAction" />
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import {
  Check,
  ChevronDown,
  Factory,
  Plus,
  Search,
  Shield,
  SquarePen,
  Trash2,
  X,
} from '@lucide/vue'
import { getSession } from '../../services/auth'
import { useOperationsContext } from '../../composables/useOperationsContext'
import { fetchProtectedImageUrl } from '../../services/api'
import { getEnterprises } from '../../services/Management/enterprises'
import { getFactories } from '../../services/Management/factories'
import {
  USER_ROLES,
  createUser,
  deleteUser,
  getUsers,
  replaceAndDeleteAdminUser,
  requestUserPasswordResetEmail,
  updateUser,
} from '../../services/Management/users'
import ConfirmActionModal from '../../components/ConfirmActionModal.vue'

const {
  selectedEnterpriseId,
  selectedFactoryId,
  refreshSummary,
} = useOperationsContext()

const currentSessionUser = computed(() => getSession()?.user || null)
const isSuperAdmin = computed(() => currentSessionUser.value?.role === 'super_admin')
const isAdmin = computed(() => currentSessionUser.value?.role === 'admin')
const isManager = computed(() => currentSessionUser.value?.role === 'manager')

const canManageUsers = computed(() =>
  ['super_admin', 'admin', 'manager'].includes(currentSessionUser.value?.role)
)

const canCreateUsers = computed(() =>
  ['admin', 'manager'].includes(currentSessionUser.value?.role)
)

const enterprises = ref([])
const factories = ref([])
const users = ref([])
const activeRoleTab = ref('all')
const userSearchQuery = ref('')

const currentPage = ref(1)
const serverLastPage = ref(1)
const serverTotal = ref(0)
const serverFrom = ref(null)
const serverTo = ref(null)

const resolvedUserPhotoUrls = reactive({})
const failedUserPhotoIds = reactive({})
const roleDropdownOpen = ref(false)
const roleDropdownRef = ref(null)
const factoryDropdownOpen = ref(false)
const factoryDropdownRef = ref(null)
const userPhotoInputRef = ref(null)
const replaceAdminPhotoInputRef = ref(null)
const userPhotoPreview = ref('')
const replaceAdminPhotoPreview = ref('')

const loading = ref(false)
const deletingKey = ref(null)
const feedbackError = ref('')
const feedbackSuccess = ref('')

let latestLoadId = 0
let latestPhotoLoadId = 0

const userModal = reactive({
  open: false,
  editingId: null,
  initialSnapshot: null,
  saving: false,
  sendingPasswordEmail: false,
  passwordEmailNotice: '',
  info: '',
  error: '',
})

const actionConfirm = reactive({
  open: false,
  mode: 'edit',
  loading: false,
  user: null,
})

const userForm = reactive({
  name: '',
  email: '',
  role: 'operator',
  photo_path: '',
  photo_file: null,
  factory_ids: [],
})

const replaceAdminModal = reactive({
  open: false,
  targetUser: null,
  enterprise: null,
  saving: false,
  error: '',
})

const replaceAdminForm = reactive({
  name: '',
  email: '',
  photo_path: '',
  photo_file: null,
})

function normalizeSearchText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase()
}

const visibleFactories = computed(() => {
  if (selectedFactoryId.value === 'all' || !selectedFactoryId.value) {
    return factories.value
  }
  return factories.value.filter(
    (f) => Number(f.id) === Number(selectedFactoryId.value)
  )
})

const loggedManagerFactoryIds = computed(() => {
  if (!isManager.value) return new Set()
  return new Set(factories.value.map((f) => Number(f.id)))
})

const selectableFactoriesForUser = computed(() => {
  if (isSuperAdmin.value) {
    const editingAdminEnterprise = enterprises.value.find(
      (e) => Number(e.user_id) === Number(userModal.editingId)
    )
    if (editingAdminEnterprise) {
      return factories.value.filter(
        (f) => Number(f.enterprise_id) === Number(editingAdminEnterprise.id)
      )
    }
    return factories.value
  }
  if (!isManager.value) return visibleFactories.value
  return visibleFactories.value.filter((f) =>
    loggedManagerFactoryIds.value.has(Number(f.id))
  )
})

const selectedFactoryIdSet = computed(
  () => new Set((userForm.factory_ids || []).map(Number))
)

const selectedFactoriesForUser = computed(() =>
  selectableFactoriesForUser.value.filter((f) =>
    selectedFactoryIdSet.value.has(Number(f.id))
  )
)

const factoryDropdownButtonLabel = computed(() => {
  if (selectableFactoriesForUser.value.length === 0) {
    return 'Sem fábricas disponíveis'
  }
  if (selectedFactoriesForUser.value.length === 0) {
    return 'Escolher fábricas...'
  }
  if (selectedFactoriesForUser.value.length === 1) {
    return selectedFactoriesForUser.value[0].name
  }
  return `${selectedFactoriesForUser.value.length} fábricas associadas`
})

const selectableUserRoles = computed(() => {
  if (isSuperAdmin.value) {
    return USER_ROLES.filter((r) => r.key === 'admin')
  }
  if (isAdmin.value) {
    return USER_ROLES.filter((r) => ['manager', 'operator'].includes(r.key))
  }
  return USER_ROLES.filter((r) => r.key === 'operator')
})

const isRoleDropdownDisabled = computed(
  () => isSuperAdmin.value || selectableUserRoles.value.length <= 1
)

const selectedUserRoleLabel = computed(() => getRoleLabel(userForm.role))

const visibleRoleTabs = computed(() => {
  if (isSuperAdmin.value) {
    return USER_ROLES.filter((r) => r.key === 'admin')
  }
  return USER_ROLES.filter((r) => r.key !== 'super_admin')
})

const isFactoryScopedUserRole = computed(() =>
  ['manager', 'operator', 'technician'].includes(userForm.role)
)

const factoryScopedUsers = computed(() => {
  const list = Array.isArray(users.value) ? users.value : []
  if (isSuperAdmin.value) {
    return list.filter((u) => u.role === 'admin')
  }

  return list.filter((u) => {
    if (u.role === 'super_admin') return false

    if (isManager.value && u.role !== 'admin') {
      const sharesManagedFactory = (u.factory_ids || []).some((fid) =>
        loggedManagerFactoryIds.value.has(Number(fid))
      )
      if (!sharesManagedFactory) return false
    }

    if (selectedFactoryId.value === 'all' || !selectedFactoryId.value) {
      return true
    }
    if (u.role === 'admin') return true
    return (u.factory_ids || []).some(
      (fid) => Number(fid) === Number(selectedFactoryId.value)
    )
  })
})

const filteredUsers = computed(() => {
  let list = factoryScopedUsers.value

  if (!isSuperAdmin.value && activeRoleTab.value !== 'all') {
    list = list.filter((u) => u.role === activeRoleTab.value)
  }

  const term = normalizeSearchText(userSearchQuery.value)
  if (!term) return list

  return list.filter((u) => {
    const roleLabel = normalizeSearchText(getRoleLabel(u.role))
    const factoryNames = normalizeSearchText((u.factory_names || []).join(' '))
    const enterpriseName = normalizeSearchText(u.enterprise_name)

    return (
      normalizeSearchText(u.name).includes(term) ||
      normalizeSearchText(u.email).includes(term) ||
      roleLabel.includes(term) ||
      factoryNames.includes(term) ||
      enterpriseName.includes(term)
    )
  })
})

const hasClientFilter = computed(
  () =>
    Boolean(userSearchQuery.value.trim()) ||
    (!isSuperAdmin.value && activeRoleTab.value !== 'all') ||
    (selectedFactoryId.value !== 'all' && Boolean(selectedFactoryId.value))
)

const totalPages = computed(() => Math.max(1, Number(serverLastPage.value) || 1))
const totalCount = computed(() =>
  hasClientFilter.value
    ? filteredUsers.value.length
    : Number(serverTotal.value) || filteredUsers.value.length
)
const paginatedUsers = computed(() => filteredUsers.value)

const paginationStart = computed(() => {
  if (filteredUsers.value.length === 0) return 0
  if (!hasClientFilter.value && serverFrom.value != null) return Number(serverFrom.value)
  return 1
})

const paginationEnd = computed(() => {
  if (filteredUsers.value.length === 0) return 0
  if (!hasClientFilter.value && serverTo.value != null) return Number(serverTo.value)
  return filteredUsers.value.length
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

async function goToPage(page) {
  const clamped = Math.min(Math.max(1, Number(page) || 1), totalPages.value)
  if (clamped === currentPage.value) return
  currentPage.value = clamped
  await loadData({ silent: true, page: clamped })
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function isFactorySelected(factoryId) {
  return selectedFactoryIdSet.value.has(Number(factoryId))
}

function toggleRoleDropdown() {
  if (isRoleDropdownDisabled.value) return
  factoryDropdownOpen.value = false
  roleDropdownOpen.value = !roleDropdownOpen.value
}

function selectUserRole(roleKey) {
  userForm.role = roleKey
  userModal.info = ''
  roleDropdownOpen.value = false
}

function toggleFactoryDropdown() {
  if (selectableFactoriesForUser.value.length === 0) return
  roleDropdownOpen.value = false
  factoryDropdownOpen.value = !factoryDropdownOpen.value
}

function toggleFactorySelection(rawId) {
  const id = Number(rawId)
  if (!id) return
  if (selectedFactoryIdSet.value.has(id)) {
    userForm.factory_ids = userForm.factory_ids.filter((fid) => Number(fid) !== id)
  } else {
    userForm.factory_ids = [...userForm.factory_ids, id]
  }
  userModal.info = ''
}

function handleOutsideDropdownClick(event) {
  const target = event?.target
  if (!target) return

  if (roleDropdownOpen.value && roleDropdownRef.value && !roleDropdownRef.value.contains(target)) {
    roleDropdownOpen.value = false
  }
  if (factoryDropdownOpen.value && factoryDropdownRef.value && !factoryDropdownRef.value.contains(target)) {
    factoryDropdownOpen.value = false
  }
}

function countByRole(roleKey) {
  return factoryScopedUsers.value.filter((u) => u.role === roleKey).length
}

function getRoleLabel(roleKey) {
  return USER_ROLES.find((r) => r.key === roleKey)?.label || roleKey
}

function getInitials(name) {
  const parts = String(name || 'Utilizador').trim().split(/\s+/)
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase() || 'U'
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

function getUserPhotoUrl(user) {
  if (!user) return ''
  return resolvedUserPhotoUrls[user.id] || ''
}

function revokeResolvedPhotoUrls() {
  for (const [id, url] of Object.entries(resolvedUserPhotoUrls)) {
    if (typeof url === 'string' && url.startsWith('blob:')) {
      URL.revokeObjectURL(url)
    }
    delete resolvedUserPhotoUrls[id]
  }
}

async function resolveUserPhotos(list) {
  const photoReqId = ++latestPhotoLoadId
  const candidates = (list || []).filter((u) => Boolean(u?.photo_path || u?.photo_url))

  await Promise.all(
    candidates.map(async (u) => {
      const raw = u.photo_path || u.photo_url
      try {
        const url = await fetchProtectedImageUrl(raw)
        if (photoReqId !== latestPhotoLoadId) return
        if (url) {
          resolvedUserPhotoUrls[u.id] = url
          delete failedUserPhotoIds[u.id]
          if (userModal.open && Number(userModal.editingId) === Number(u.id) && !userForm.photo_file) {
            userPhotoPreview.value = url
          }
        }
      } catch {
        if (photoReqId !== latestPhotoLoadId) return
        failedUserPhotoIds[u.id] = true
      }
    })
  )
}

function handleUserPhotoError(userId) {
  failedUserPhotoIds[userId] = true
}

function canEditUser(user) {
  if (!canManageUsers.value || !user) return false
  if (Number(user.id) === Number(currentSessionUser.value?.id)) return false
  if (isSuperAdmin.value) return user.role === 'admin'
  if (isAdmin.value) return ['manager', 'operator', 'technician'].includes(user.role)
  if (isManager.value) return ['operator', 'technician'].includes(user.role)
  return false
}

function canDeleteUser(user) {
  if (!canManageUsers.value || !user) return false
  if (Number(user.id) === Number(currentSessionUser.value?.id)) return false
  if (isSuperAdmin.value) return user.role === 'admin'
  if (isAdmin.value) return ['manager', 'operator', 'technician'].includes(user.role)
  if (isManager.value) return ['operator', 'technician'].includes(user.role)
  return false
}

function triggerUserPhotoPicker() {
  userPhotoInputRef.value?.click()
}

function handleUserPhotoFileChange(event) {
  const file = event?.target?.files?.[0]
  if (!file) return
  userModal.info = ''
  userForm.photo_file = file
  userForm.photo_path = ''
  const reader = new FileReader()
  reader.onload = () => {
    userPhotoPreview.value = String(reader.result || '')
  }
  reader.readAsDataURL(file)
}

function triggerReplaceAdminPhotoPicker() {
  replaceAdminPhotoInputRef.value?.click()
}

function handleReplaceAdminPhotoFileChange(event) {
  const file = event?.target?.files?.[0]
  if (!file) return
  replaceAdminForm.photo_file = file
  replaceAdminForm.photo_path = ''
  const reader = new FileReader()
  reader.onload = () => {
    replaceAdminPhotoPreview.value = String(reader.result || '')
  }
  reader.readAsDataURL(file)
}

function normalizeFactoryIds(ids) {
  return [...new Set((ids || []).map(Number).filter(Boolean))].sort((a, b) => a - b)
}

async function loadData({ silent = false, page = currentPage.value } = {}) {
  const requestId = ++latestLoadId
  if (!silent || users.value.length === 0) {
    loading.value = true
  }
  feedbackError.value = ''

  try {
    const enterpriseId = isSuperAdmin.value
      ? selectedEnterpriseId.value
      : currentSessionUser.value?.enterprise_id ?? selectedEnterpriseId.value

    const [usersResult, factoriesResult, enterprisesResult] = await Promise.all([
      getUsers({
        enterpriseId,
        page,
        currentUser: currentSessionUser.value,
      }),
      getFactories({ enterpriseId, currentUser: currentSessionUser.value }),
      isSuperAdmin.value
        ? getEnterprises({ currentUser: currentSessionUser.value })
        : Promise.resolve([]),
    ])

    if (requestId !== latestLoadId) return

    users.value = Array.isArray(usersResult)
      ? usersResult
      : Array.isArray(usersResult?.users)
        ? usersResult.users
        : []

    factories.value = Array.isArray(factoriesResult)
      ? factoriesResult
      : Array.isArray(factoriesResult?.factories)
        ? factoriesResult.factories
        : []

    enterprises.value = Array.isArray(enterprisesResult)
      ? enterprisesResult
      : Array.isArray(enterprisesResult?.enterprises)
        ? enterprisesResult.enterprises
        : []

    const meta = usersResult?.meta || {}
    currentPage.value = Number(meta.current_page) || Number(page) || 1
    serverLastPage.value = Math.max(1, Number(meta.last_page) || 1)
    serverTotal.value = Number(meta.total ?? users.value.length) || 0
    serverFrom.value = meta.from ?? (users.value.length ? 1 : null)
    serverTo.value = meta.to ?? (users.value.length ? users.value.length : null)

    Object.keys(failedUserPhotoIds).forEach((k) => delete failedUserPhotoIds[k])
    await resolveUserPhotos(users.value)
  } catch (err) {
    if (requestId !== latestLoadId) return
    feedbackError.value = err?.message || 'Não foi possível carregar os utilizadores.'
  } finally {
    if (requestId === latestLoadId) {
      loading.value = false
    }
  }
}

function openUserModal(user = null) {
  if (user && Number(user.id) === Number(currentSessionUser.value?.id)) return
  if (!user && !canCreateUsers.value) return

  feedbackError.value = ''
  feedbackSuccess.value = ''
  roleDropdownOpen.value = false
  factoryDropdownOpen.value = false

  userModal.editingId = user?.id ?? null
  userModal.saving = false
  userModal.sendingPasswordEmail = false
  userModal.passwordEmailNotice = ''
  userModal.info = ''
  userModal.error = ''
  userPhotoPreview.value = ''
  if (userPhotoInputRef.value) userPhotoInputRef.value.value = ''

  if (user) {
    userForm.name = user.name ?? ''
    userForm.email = user.email ?? ''
    userForm.role = user.role ?? 'operator'
    userForm.photo_path = typeof user.photo_path === 'string' ? user.photo_path : ''
    userPhotoPreview.value = resolvedUserPhotoUrls[user.id] || ''
    userForm.photo_file = null
    userForm.factory_ids = [...(user.factory_ids || []).map(Number)]
    userModal.initialSnapshot = {
      name: String(userForm.name).trim(),
      email: String(userForm.email).trim(),
      role: String(userForm.role),
      photo_path: String(userForm.photo_path),
      factory_ids: normalizeFactoryIds(userForm.factory_ids),
    }
  } else {
    userModal.initialSnapshot = null
    userForm.name = ''
    userForm.email = ''
    userForm.role = 'operator'
    userForm.photo_path = ''
    userForm.photo_file = null

    if (selectedFactoryId.value !== 'all' && selectedFactoryId.value) {
      userForm.factory_ids = [Number(selectedFactoryId.value)]
    } else if (selectableFactoriesForUser.value.length === 1) {
      userForm.factory_ids = [Number(selectableFactoriesForUser.value[0].id)]
    } else {
      userForm.factory_ids = []
    }
  }

  userModal.open = true
}

function closeUserModal() {
  userModal.open = false
  userModal.editingId = null
  userModal.initialSnapshot = null
  userModal.info = ''
  userModal.error = ''
  userModal.passwordEmailNotice = ''
  userPhotoPreview.value = ''
  userForm.photo_file = null
  if (userPhotoInputRef.value) userPhotoInputRef.value.value = ''
  roleDropdownOpen.value = false
  factoryDropdownOpen.value = false
}

async function sendPasswordResetEmail() {
  if (!userModal.editingId || userModal.sendingPasswordEmail) return
  userModal.error = ''
  userModal.passwordEmailNotice = ''
  userModal.sendingPasswordEmail = true

  try {
    await requestUserPasswordResetEmail(userModal.editingId)
    userModal.passwordEmailNotice = `Email de alteração de palavra-passe enviado para ${userForm.email}.`
  } catch (err) {
    userModal.error = err?.message || 'Não foi possível enviar o email de palavra-passe.'
  } finally {
    userModal.sendingPasswordEmail = false
  }
}

async function saveUserModal() {
  userModal.info = ''
  userModal.error = ''

  if (!userModal.editingId && !canCreateUsers.value) {
    userModal.error = 'Os administradores são criados diretamente ao criar uma empresa.'
    return
  }

  if (isFactoryScopedUserRole.value && userForm.factory_ids.length === 0) {
    userModal.error = 'Selecione pelo menos uma fábrica associada.'
    return
  }

  if (userModal.editingId) {
    const snap = userModal.initialSnapshot
    const nextFactories = isFactoryScopedUserRole.value
      ? normalizeFactoryIds(userForm.factory_ids)
      : []
    const sameName = String(userForm.name ?? '').trim() === (snap?.name ?? '')
    const sameEmail = String(userForm.email ?? '').trim() === (snap?.email ?? '')
    const sameRole = String(userForm.role) === (snap?.role ?? '')
    const samePhoto =
      !userForm.photo_file &&
      String(userForm.photo_path ?? '') === (snap?.photo_path ?? '')
    const sameFactories =
      JSON.stringify(nextFactories) === JSON.stringify(snap?.factory_ids ?? [])

    if (snap && sameName && sameEmail && sameRole && samePhoto && sameFactories) {
      userModal.info = 'Não foram detetadas alterações nos dados do utilizador.'
      return
    }

    actionConfirm.mode = 'edit'
    actionConfirm.user = null
    actionConfirm.open = true
    return
  }

  userModal.saving = true

  const payload = {
    name: userForm.name,
    email: userForm.email,
    role: userForm.role,
    ...(userForm.photo_file ? { photo_file: userForm.photo_file } : {}),
    factory_ids: isFactoryScopedUserRole.value ? userForm.factory_ids : [],
    enterprise_id: currentSessionUser.value?.enterprise_id ?? selectedEnterpriseId.value,
  }

  try {
    await createUser(payload, {
      currentUser: currentSessionUser.value,
    })
    feedbackSuccess.value = `Utilizador "${userForm.name}" criado.`
    closeUserModal()
    await Promise.all([
      loadData({ silent: true, page: currentPage.value }),
      refreshSummary(),
    ])
  } catch (err) {
    userModal.error = err?.message || 'Não foi possível guardar o utilizador.'
  } finally {
    userModal.saving = false
  }
}

function closeReplaceAdminModal() {
  replaceAdminModal.open = false
  replaceAdminModal.targetUser = null
  replaceAdminModal.enterprise = null
  replaceAdminModal.error = ''
  replaceAdminPhotoPreview.value = ''
  replaceAdminForm.photo_file = null
  replaceAdminForm.photo_path = ''
  if (replaceAdminPhotoInputRef.value) replaceAdminPhotoInputRef.value.value = ''
}

async function handleDeleteUser(user) {
  if (!canDeleteUser(user)) return
  feedbackError.value = ''
  feedbackSuccess.value = ''

  if (isSuperAdmin.value && user.role === 'admin') {
    const associatedEnterprise = enterprises.value.find(
      (e) => Number(e.user_id) === Number(user.id) || Number(e.id) === Number(user.enterprise_id)
    )
    if (associatedEnterprise) {
      replaceAdminModal.targetUser = user
      replaceAdminModal.enterprise = associatedEnterprise
      replaceAdminModal.saving = false
      replaceAdminModal.error = ''
      replaceAdminForm.name = ''
      replaceAdminForm.email = ''
      replaceAdminForm.photo_path = ''
      replaceAdminForm.photo_file = null
      replaceAdminPhotoPreview.value = ''
      if (replaceAdminPhotoInputRef.value) replaceAdminPhotoInputRef.value.value = ''
      replaceAdminModal.open = true
      return
    }
  }

  actionConfirm.mode = 'delete'
  actionConfirm.user = user
  actionConfirm.open = true
}

function confirmReplaceAndDeleteAdmin() {
  if (!replaceAdminModal.targetUser || !replaceAdminModal.enterprise) return
  replaceAdminModal.error = ''

  const trimmedName = String(replaceAdminForm.name || '').trim()
  const trimmedEmail = String(replaceAdminForm.email || '').trim()

  if (!trimmedName || !trimmedEmail) {
    replaceAdminModal.error = 'Preencha o nome e o email do novo administrador.'
    return
  }

  actionConfirm.mode = 'replace_admin'
  actionConfirm.user = replaceAdminModal.targetUser
  actionConfirm.open = true
}

async function executeConfirmedAction() {
  actionConfirm.loading = true

  if (actionConfirm.mode === 'replace_admin') {
    if (!replaceAdminModal.targetUser || !replaceAdminModal.enterprise) {
      actionConfirm.loading = false
      actionConfirm.open = false
      return
    }

    replaceAdminModal.saving = true
    try {
      await replaceAndDeleteAdminUser(
        replaceAdminModal.targetUser.id,
        {
          name: String(replaceAdminForm.name || '').trim(),
          email: String(replaceAdminForm.email || '').trim(),
          ...(replaceAdminForm.photo_file ? { photo_file: replaceAdminForm.photo_file } : {}),
        },
        {
          currentUser: currentSessionUser.value,
          enterpriseId: replaceAdminModal.enterprise.id,
        }
      )
      const oldName = replaceAdminModal.targetUser.name
      const newName = String(replaceAdminForm.name || '').trim()
      actionConfirm.open = false
      closeReplaceAdminModal()
      feedbackSuccess.value = `Administrador "${oldName}" substituído por "${newName}".`
      await Promise.all([
        loadData({ silent: true, page: currentPage.value }),
        refreshSummary(),
      ])
    } catch (err) {
      actionConfirm.open = false
      replaceAdminModal.error = err?.message || 'Não foi possível substituir o administrador.'
    } finally {
      replaceAdminModal.saving = false
      actionConfirm.loading = false
    }
    return
  }

  if (actionConfirm.mode === 'edit') {
    userModal.saving = true
    const payload = {
      name: userForm.name,
      email: userForm.email,
      role: userForm.role,
      ...(userForm.photo_file ? { photo_file: userForm.photo_file } : {}),
      factory_ids: isFactoryScopedUserRole.value ? userForm.factory_ids : [],
      enterprise_id: currentSessionUser.value?.enterprise_id ?? selectedEnterpriseId.value,
    }

    try {
      await updateUser(userModal.editingId, payload, {
        currentUser: currentSessionUser.value,
      })
      feedbackSuccess.value = `Utilizador "${userForm.name}" atualizado.`
      actionConfirm.open = false
      closeUserModal()
      await Promise.all([
        loadData({ silent: true, page: currentPage.value }),
        refreshSummary(),
      ])
    } catch (err) {
      actionConfirm.open = false
      userModal.error = err?.message || 'Não foi possível guardar o utilizador.'
    } finally {
      userModal.saving = false
      actionConfirm.loading = false
    }
    return
  }

  const user = actionConfirm.user
  if (!canDeleteUser(user)) {
    actionConfirm.loading = false
    actionConfirm.open = false
    return
  }

  const key = `user-${user.id}`
  deletingKey.value = key
  try {
    await deleteUser(user.id, { currentUser: currentSessionUser.value })
    feedbackSuccess.value = `Utilizador "${user.name}" removido.`
    actionConfirm.open = false
    actionConfirm.user = null
    await Promise.all([
      loadData({ silent: true, page: currentPage.value }),
      refreshSummary(),
    ])
  } catch (err) {
    actionConfirm.open = false
    actionConfirm.user = null
    feedbackError.value = err?.message || 'Não foi possível remover o utilizador.'
  } finally {
    actionConfirm.loading = false
    deletingKey.value = null
  }
}

watch(
  [selectedEnterpriseId, selectedFactoryId],
  () => {
    currentPage.value = 1
    feedbackSuccess.value = ''
    loadData({ silent: true, page: 1 })
  }
)

watch([activeRoleTab, userSearchQuery], () => {
  currentPage.value = 1
})

onMounted(() => {
  document.addEventListener('click', handleOutsideDropdownClick)
  loadData({ page: 1 })
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleOutsideDropdownClick)
  revokeResolvedPhotoUrls()
})
</script>