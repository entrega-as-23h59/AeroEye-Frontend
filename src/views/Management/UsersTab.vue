<template>
  <div class="flex w-full flex-col gap-3">
    <p
      v-if="feedbackError"
      class="m-0 rounded-[12px] border border-[#fca5a5] bg-[#fef2f2] px-[14px] py-[10px] text-[12.5px] font-medium text-[#b91c1c]"
    >
      {{ feedbackError }}
    </p>

    <p
      v-if="feedbackSuccess"
      class="m-0 rounded-[12px] border border-[#86efac] bg-[#f0fdf4] px-[14px] py-[10px] text-[12.5px] font-medium text-[#166534]"
    >
      {{ feedbackSuccess }}
    </p>

    <div v-if="canManageUsers">
      <button
        type="button"
        class="inline-flex h-9 cursor-pointer items-center gap-2 rounded-[11px] border border-[#cbd5e1] bg-white pr-3 pl-1.5 text-[12px] font-bold text-[#0f172a] shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition hover:border-[#94a3b8] hover:bg-[#f8fafc]"
        @click="openUserModal()"
      >
        <span class="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#dbeafe] text-[#1d4ed8]">
          <Plus :size="13" />
        </span>
        <span>{{ isSuperAdmin ? 'Novo Administrador' : 'Novo Utilizador' }}</span>
      </button>
    </div>

    <div
      v-if="loading"
      class="rounded-[14px] border border-[#cbd5e1] bg-white px-4 py-5 text-center text-[12.5px] font-medium text-[#475569]"
    >
      A carregar utilizadores...
    </div>

    <section
      v-else
      class="flex flex-col gap-4 rounded-[16px] border border-[#cbd5e1] bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.05)]"
    >
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span class="mb-0.5 block text-[11px] font-bold tracking-[0.08em] text-[#1d4ed8] uppercase">
            EQUIPA
          </span>
          <h2 class="m-0 text-[17px] font-bold text-[#0f172a]">
            Utilizadores
          </h2>
        </div>

        <span class="text-[12px] font-medium text-[#475569]">
          {{ filteredUsers.length }} {{ filteredUsers.length === 1 ? 'conta' : 'contas' }}
        </span>
      </div>

      <div
        v-if="!isSuperAdmin"
        class="flex flex-wrap items-center gap-1.5 border-b border-[#cbd5e1] pb-2.5"
      >
        <button
          type="button"
          class="cursor-pointer rounded-[8px] px-3 py-1 text-[12px] font-semibold transition"
          :class="
            activeRoleTab === 'all'
              ? 'bg-[#243247] text-white'
              : 'bg-[#f1f5f9] text-[#475569] hover:bg-[#e2e8f0] hover:text-[#0f172a]'
          "
          @click="activeRoleTab = 'all'"
        >
          Todos ({{ factoryScopedUsers.length }})
        </button>

        <button
          v-for="roleItem in visibleRoleTabs"
          :key="roleItem.key"
          type="button"
          class="cursor-pointer rounded-[8px] px-3 py-1 text-[12px] font-semibold transition"
          :class="
            activeRoleTab === roleItem.key
              ? 'bg-[#243247] text-white'
              : 'bg-[#f1f5f9] text-[#475569] hover:bg-[#e2e8f0] hover:text-[#0f172a]'
          "
          @click="activeRoleTab = roleItem.key"
        >
          {{ roleItem.plural }} ({{ countByRole(roleItem.key) }})
        </button>
      </div>

      <div
        v-if="filteredUsers.length === 0"
        class="rounded-[12px] border border-[#cbd5e1] bg-[#f8fafc] px-4 py-5 text-center text-[12.5px] font-medium text-[#475569]"
      >
        Sem utilizadores neste perfil.
      </div>

      <div v-else class="grid grid-cols-1 gap-3.5 md:grid-cols-2">
        <article
          v-for="user in filteredUsers"
          :key="user.id"
          class="flex items-start justify-between gap-3 rounded-[14px] border border-[#cbd5e1] bg-white p-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
        >
          <div class="flex min-w-0 items-start gap-3">
            <img
              v-if="getUserPhotoUrl(user) && !failedUserPhotoIds[user.id]"
              :src="getUserPhotoUrl(user)"
              :alt="user.name"
              class="h-10 w-10 shrink-0 rounded-full border border-[#cbd5e1] object-cover"
              @error="handleUserPhotoError(user.id)"
            />
            <div
              v-else
              class="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#243247] text-[12.5px] font-bold text-white"
            >
              {{ getInitials(user.name) }}
            </div>

            <div class="flex min-w-0 flex-col gap-0.5">
              <div class="flex flex-wrap items-center gap-2">
                <strong class="truncate text-[13.5px] font-bold text-[#0f172a]">
                  {{ user.name }}
                </strong>
                <span class="rounded-[6px] bg-[#dbeafe] px-2 py-0.5 text-[10.5px] font-semibold text-[#1d4ed8]">
                  {{ getRoleLabel(user.role) }}
                </span>
              </div>

              <span class="truncate text-[12px] text-[#475569]">
                {{ user.email }}
              </span>

              <span
                v-if="user.role === 'admin'"
                class="mt-0.5 text-[11px] font-medium text-[#475569]"
              >
                {{ user.enterprise_name ? `Empresa: ${user.enterprise_name}` : 'Sem empresa atribuída' }}
              </span>

              <span
                v-else-if="user.factory_names?.length"
                class="mt-0.5 text-[11px] font-medium text-[#475569]"
              >
                {{ user.factory_names.join(', ') }}
              </span>
            </div>
          </div>

          <div
            v-if="canEditUser(user) || canDeleteUser(user)"
            class="flex shrink-0 items-center gap-1.5"
          >
            <button
              v-if="canEditUser(user)"
              type="button"
              title="Editar utilizador"
              :disabled="deletingKey === `user-${user.id}`"
              class="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[7px] border border-[#cbd5e1] bg-white text-[#1d4ed8] transition hover:bg-[#eff6ff] disabled:cursor-not-allowed disabled:opacity-50"
              @click="openUserModal(user)"
            >
              <SquarePen :size="14" />
            </button>
            <button
              v-if="canDeleteUser(user)"
              type="button"
              title="Remover utilizador"
              :disabled="deletingKey === `user-${user.id}`"
              class="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[7px] border border-[#fca5a5] bg-white text-[#dc2626] transition hover:bg-[#fef2f2] disabled:cursor-not-allowed disabled:opacity-50"
              @click="handleDeleteUser(user)"
            >
              <Trash2 :size="14" />
            </button>
          </div>
        </article>
      </div>
    </section>

    <div
      v-if="userModal.open"
      class="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(15,23,42,0.48)] p-4"
      @click.self="closeUserModal"
    >
      <div class="flex max-h-[90vh] w-full max-w-[440px] flex-col overflow-hidden rounded-[16px] border border-[#cbd5e1] bg-white shadow-[0_18px_36px_rgba(15,23,42,0.18)]">
        <div class="flex shrink-0 items-start justify-between gap-3 border-b border-[#e2e8f0] px-[22px] pt-5 pb-3.5">
          <div>
            <span class="mb-1 block text-[11px] font-bold tracking-[0.08em] text-[#1d4ed8] uppercase">
              EQUIPA E ACESSOS
            </span>
            <h2 class="m-0 text-[17px] font-bold text-[#0f172a]">
              {{ userModal.editingId ? 'Editar utilizador' : 'Novo utilizador' }}
            </h2>
          </div>
          <button
            type="button"
            class="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] border border-[#cbd5e1] bg-white text-[#475569] hover:bg-[#f8fafc]"
            @click="closeUserModal"
          >
            <X :size="16" />
          </button>
        </div>

        <form class="flex flex-col gap-3 overflow-y-auto px-[22px] py-4" @submit.prevent="saveUserModal">
          <div class="flex flex-col gap-1.5">
            <label for="user-photo-file" class="text-[12px] font-semibold text-[#1e293b]">
              Fotografia (opcional)
            </label>

            <div class="flex flex-col gap-3 rounded-[12px] border border-[#cbd5e1] bg-[#f8fafc] p-3">
              <div class="flex items-center justify-between gap-3">
                <div class="flex items-center gap-3">
                  <img
                    v-if="userForm.photo_path"
                    :src="userForm.photo_path"
                    alt="Pré-visualização"
                    class="h-24 w-24 shrink-0 rounded-full border border-[#cbd5e1] object-cover shadow-xs"
                  />
                  <div
                    v-else
                    class="inline-flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-[#243247] text-[20px] font-bold text-white"
                  >
                    {{ getInitials(userForm.name || 'AD') }}
                  </div>

                  <div class="flex flex-col gap-0.5">
                    <span class="text-[12.5px] font-semibold text-[#0f172a]">
                      {{ userForm.photo_path ? 'Fotografia selecionada' : 'Sem fotografia' }}
                    </span>
                    <span class="text-[11px] text-[#475569]">
                      PNG, JPG ou WEBP
                    </span>
                  </div>
                </div>

                <button
                  v-if="userForm.photo_path"
                  type="button"
                  class="cursor-pointer rounded-[7px] border border-[#cbd5e1] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#475569] hover:bg-[#f1f5f9]"
                  @click="clearUserPhoto"
                >
                  Limpar
                </button>
              </div>

              <input
                id="user-photo-file"
                type="file"
                accept="image/*"
                class="block w-full text-[11.5px] text-[#334155] file:mr-2.5 file:cursor-pointer file:rounded-[7px] file:border file:border-[#cbd5e1] file:bg-white file:px-3 file:py-1.5 file:text-[11.5px] file:font-semibold file:text-[#0f172a] hover:file:bg-[#f1f5f9]"
                @change="handleUserPhotoFileChange"
              />
            </div>
          </div>

          <div class="flex flex-col gap-1">
            <label for="user-name" class="text-[12px] font-semibold text-[#1e293b]">
              Nome
            </label>
            <input
              id="user-name"
              v-model="userForm.name"
              type="text"
              required
              placeholder="Ex.: Daniel Santana"
              class="h-9 rounded-[10px] border border-[#cbd5e1] px-3 text-[12.5px] text-[#0f172a] focus:border-[#1d4ed8] focus:outline-none"
            />
          </div>

          <div class="flex flex-col gap-1">
            <label for="user-email" class="text-[12px] font-semibold text-[#1e293b]">
              Email
            </label>
            <input
              id="user-email"
              v-model="userForm.email"
              type="email"
              required
              placeholder="utilizador@aeroeye.pt"
              class="h-9 rounded-[10px] border border-[#cbd5e1] px-3 text-[12.5px] text-[#0f172a] focus:border-[#1d4ed8] focus:outline-none"
            />
          </div>

          <div class="flex flex-col gap-1">
            <label for="user-role" class="text-[12px] font-semibold text-[#1e293b]">
              Perfil
            </label>
            <select
              id="user-role"
              v-model="userForm.role"
              :disabled="isSuperAdmin && !userModal.editingId"
              required
              class="h-9 rounded-[10px] border border-[#cbd5e1] bg-white px-3 text-[12.5px] text-[#0f172a] focus:border-[#1d4ed8] focus:outline-none disabled:bg-[#f8fafc] disabled:text-[#475569]"
            >
              <option
                v-for="roleItem in selectableUserRoles"
                :key="roleItem.key"
                :value="roleItem.key"
              >
                {{ roleItem.label }}
              </option>
            </select>
            <span
              v-if="isSuperAdmin && userModal.editingId && userForm.role !== 'admin'"
              class="text-[11px] font-medium text-[#b45309]"
            >
              Ao guardar com perfil "{{ getRoleLabel(userForm.role) }}", este utilizador deixa de ser Administrador.
            </span>
          </div>

          <div
            v-if="userModal.editingId"
            class="flex flex-col gap-1.5 rounded-[10px] border border-[#cbd5e1] bg-[#f8fafc] p-3"
          >
            <span class="text-[12px] font-semibold text-[#1e293b]">
              Palavra-passe
            </span>
            <div class="flex flex-wrap items-center justify-between gap-2">
              <span class="text-[11.5px] text-[#475569]">
                Enviar email para o utilizador alterar a palavra-passe.
              </span>
              <button
                type="button"
                :disabled="userModal.sendingPasswordEmail || userModal.saving"
                class="h-8 cursor-pointer rounded-[8px] border border-[#cbd5e1] bg-white px-3 text-[11.5px] font-semibold text-[#1d4ed8] transition hover:bg-[#eff6ff] disabled:cursor-not-allowed disabled:opacity-60"
                @click="sendPasswordResetEmail"
              >
                {{ userModal.sendingPasswordEmail ? 'A enviar...' : 'Enviar email' }}
              </button>
            </div>
            <span
              v-if="userModal.passwordEmailNotice"
              class="text-[11px] font-medium text-[#166534]"
            >
              {{ userModal.passwordEmailNotice }}
            </span>
          </div>

          <p
            v-else
            class="m-0 rounded-[10px] border border-[#cbd5e1] bg-[#f8fafc] px-3 py-2 text-[11.5px] text-[#475569]"
          >
            Será enviado um email ao utilizador para definir a sua palavra-passe.
          </p>

          <div v-if="isFactoryScopedUserRole" ref="factoryDropdownRef" class="relative flex flex-col gap-1.5">
            <div class="flex items-center justify-between">
              <span class="text-[12px] font-semibold text-[#1e293b]">
                Fábricas associadas
              </span>
              <span
                v-if="selectedFactoriesForUser.length > 0"
                class="rounded-full bg-[#eff6ff] px-2 py-0.5 text-[10.5px] font-semibold text-[#1d4ed8]"
              >
                {{ selectedFactoriesForUser.length }} {{ selectedFactoriesForUser.length === 1 ? 'selecionada' : 'selecionadas' }}
              </span>
            </div>

            <button
              type="button"
              :disabled="selectableFactoriesForUser.length === 0"
              class="flex min-h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-[11px] border bg-white px-3 py-1.5 text-left text-[12.5px] transition disabled:cursor-not-allowed disabled:bg-[#f8fafc] disabled:text-[#94a3b8]"
              :class="
                factoryDropdownOpen
                  ? 'border-[#1d4ed8] ring-3 ring-[#dbeafe]'
                  : 'border-[#cbd5e1] hover:border-[#94a3b8]'
              "
              @click="toggleFactoryDropdown"
            >
              <span class="flex items-center gap-2 truncate">
                <Factory :size="15" class="shrink-0 text-[#1d4ed8]" />
                <span
                  class="truncate font-medium"
                  :class="selectedFactoriesForUser.length > 0 ? 'text-[#0f172a]' : 'text-[#64748b]'"
                >
                  {{ factoryDropdownButtonLabel }}
                </span>
              </span>

              <ChevronDown
                :size="16"
                class="shrink-0 text-[#64748b] transition-transform duration-150"
                :class="factoryDropdownOpen ? 'rotate-180 text-[#1d4ed8]' : ''"
              />
            </button>

            <div
              v-if="factoryDropdownOpen"
              class="z-20 mt-0.5 max-h-48 overflow-y-auto rounded-[12px] border border-[#cbd5e1] bg-white p-1.5 shadow-[0_12px_24px_rgba(15,23,42,0.12)]"
            >
              <div
                v-if="selectableFactoriesForUser.length === 0"
                class="px-3 py-2.5 text-center text-[12px] text-[#64748b]"
              >
                Sem fábricas disponíveis para associar.
              </div>

              <button
                v-for="factory in selectableFactoriesForUser"
                :key="factory.id"
                type="button"
                class="flex w-full cursor-pointer items-center justify-between gap-2 rounded-[8px] px-2.5 py-2 text-left text-[12.5px] transition"
                :class="
                  isFactorySelected(factory.id)
                    ? 'bg-[#eff6ff] font-semibold text-[#1e40af]'
                    : 'font-medium text-[#1e293b] hover:bg-[#f8fafc]'
                "
                @click="toggleFactorySelection(factory.id)"
              >
                <span class="flex min-w-0 items-center gap-2">
                  <span
                    class="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[5px] border transition"
                    :class="
                      isFactorySelected(factory.id)
                        ? 'border-[#1d4ed8] bg-[#1d4ed8] text-white'
                        : 'border-[#cbd5e1] bg-white text-transparent'
                    "
                  >
                    <Check :size="11" />
                  </span>
                  <span class="truncate">{{ factory.name }}</span>
                </span>
              </button>
            </div>
          </div>

          <p
            v-if="userModal.error"
            class="m-0 rounded-[10px] border border-[#fca5a5] bg-[#fef2f2] px-3 py-2 text-[12px] font-medium text-[#b91c1c]"
          >
            {{ userModal.error }}
          </p>

          <div class="mt-1 flex justify-end gap-2">
            <button
              type="button"
              class="h-9 cursor-pointer rounded-[10px] border border-[#cbd5e1] bg-white px-3.5 text-[12.5px] font-semibold text-[#334155] hover:bg-[#f8fafc]"
              @click="closeUserModal"
            >
              Cancelar
            </button>
            <button
              type="submit"
              :disabled="userModal.saving || userModal.sendingPasswordEmail"
              class="h-9 cursor-pointer rounded-[10px] border-0 bg-[#1d4ed8] px-4 text-[12.5px] font-semibold text-white hover:bg-[#1e40af] disabled:opacity-60"
            >
              {{ userModal.saving ? 'A guardar...' : 'Guardar' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <div
      v-if="replaceAdminModal.open"
      class="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(15,23,42,0.48)] p-3"
      @click.self="closeReplaceAdminModal"
    >
      <div class="w-full max-w-[440px] rounded-[16px] border border-[#cbd5e1] bg-white px-[20px] py-4 shadow-[0_18px_36px_rgba(15,23,42,0.18)]">
        <div class="mb-2.5 flex items-start justify-between gap-3">
          <div>
            <span class="mb-0.5 block text-[10.5px] font-bold tracking-[0.08em] text-[#dc2626] uppercase">
              SUBSTITUIÇÃO OBRIGATÓRIA
            </span>
            <h2 class="m-0 text-[16.5px] font-bold text-[#0f172a]">
              Remover administrador
            </h2>
          </div>
          <button
            type="button"
            class="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] border border-[#cbd5e1] bg-white text-[#475569] hover:bg-[#f8fafc]"
            @click="closeReplaceAdminModal"
          >
            <X :size="16" />
          </button>
        </div>

        <p class="mt-0 mb-2.5 rounded-[10px] border border-[#fde68a] bg-[#fffbeb] px-3 py-2 text-[11.5px] text-[#92400e]">
          O administrador <strong>{{ replaceAdminModal.targetUser?.name }}</strong> está associado à empresa
          <strong>{{ replaceAdminModal.enterprise?.name }}</strong>. Crie um novo administrador para assumir a empresa antes de concluir a remoção.
        </p>

        <form class="flex flex-col gap-2.5" @submit.prevent="confirmReplaceAndDeleteAdmin">
          <div class="flex flex-col gap-1">
            <label for="replace-admin-photo-file" class="text-[11.5px] font-semibold text-[#1e293b]">
              Fotografia (opcional)
            </label>

            <div class="flex flex-col gap-2 rounded-[12px] border border-[#cbd5e1] bg-[#f8fafc] p-2.5">
              <div class="flex items-center justify-between gap-3">
                <div class="flex items-center gap-2.5">
                  <img
                    v-if="replaceAdminForm.photo_path"
                    :src="replaceAdminForm.photo_path"
                    alt="Pré-visualização"
                    class="h-14 w-14 shrink-0 rounded-full border border-[#cbd5e1] object-cover shadow-xs"
                  />
                  <div
                    v-else
                    class="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#243247] text-[15px] font-bold text-white"
                  >
                    {{ getInitials(replaceAdminForm.name || 'AD') }}
                  </div>

                  <div class="flex flex-col gap-0.5">
                    <span class="text-[12px] font-semibold text-[#0f172a]">
                      {{ replaceAdminForm.photo_path ? 'Fotografia selecionada' : 'Sem fotografia' }}
                    </span>
                    <span class="text-[10.5px] text-[#475569]">
                      PNG, JPG ou WEBP
                    </span>
                  </div>
                </div>

                <button
                  v-if="replaceAdminForm.photo_path"
                  type="button"
                  class="cursor-pointer rounded-[7px] border border-[#cbd5e1] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#475569] hover:bg-[#f1f5f9]"
                  @click="clearReplaceAdminPhoto"
                >
                  Limpar
                </button>
              </div>

              <input
                id="replace-admin-photo-file"
                type="file"
                accept="image/*"
                class="block w-full text-[11px] text-[#334155] file:mr-2.5 file:cursor-pointer file:rounded-[7px] file:border file:border-[#cbd5e1] file:bg-white file:px-2.5 file:py-1 file:text-[11px] file:font-semibold file:text-[#0f172a] hover:file:bg-[#f1f5f9]"
                @change="handleReplaceAdminPhotoFileChange"
              />
            </div>
          </div>

          <div class="flex flex-col gap-1">
            <label for="replace-admin-name" class="text-[11.5px] font-semibold text-[#1e293b]">
              Nome
            </label>
            <input
              id="replace-admin-name"
              v-model="replaceAdminForm.name"
              type="text"
              required
              placeholder="Ex.: Daniel Santana"
              class="h-8 rounded-[10px] border border-[#cbd5e1] px-3 text-[12px] text-[#0f172a] focus:border-[#1d4ed8] focus:outline-none"
            />
          </div>

          <div class="flex flex-col gap-1">
            <label for="replace-admin-email" class="text-[11.5px] font-semibold text-[#1e293b]">
              Email
            </label>
            <input
              id="replace-admin-email"
              v-model="replaceAdminForm.email"
              type="email"
              required
              placeholder="utilizador@aeroeye.pt"
              class="h-8 rounded-[10px] border border-[#cbd5e1] px-3 text-[12px] text-[#0f172a] focus:border-[#1d4ed8] focus:outline-none"
            />
          </div>

          <div class="flex flex-col gap-1">
            <label for="replace-admin-role" class="text-[11.5px] font-semibold text-[#1e293b]">
              Perfil
            </label>
            <select
              id="replace-admin-role"
              value="admin"
              disabled
              class="h-8 rounded-[10px] border border-[#cbd5e1] bg-[#f8fafc] px-3 text-[12px] text-[#475569] focus:outline-none"
            >
              <option value="admin">Administrador</option>
            </select>
          </div>

          <p class="m-0 rounded-[10px] border border-[#cbd5e1] bg-[#f8fafc] px-3 py-1.5 text-[11px] text-[#475569]">
            Será enviado um email ao utilizador para definir a sua palavra-passe.
          </p>

          <p
            v-if="replaceAdminModal.error"
            class="m-0 rounded-[10px] border border-[#fca5a5] bg-[#fef2f2] px-3 py-1.5 text-[11.5px] font-medium text-[#b91c1c]"
          >
            {{ replaceAdminModal.error }}
          </p>

          <div class="mt-0.5 flex justify-end gap-2">
            <button
              type="button"
              class="h-8 cursor-pointer rounded-[10px] border border-[#cbd5e1] bg-white px-3 text-[12px] font-semibold text-[#334155] hover:bg-[#f8fafc]"
              @click="closeReplaceAdminModal"
            >
              Cancelar
            </button>
            <button
              type="submit"
              :disabled="replaceAdminModal.saving"
              class="h-8 cursor-pointer rounded-[10px] border-0 bg-[#dc2626] px-3.5 text-[12px] font-semibold text-white hover:bg-[#b91c1c] disabled:opacity-60"
            >
              {{ replaceAdminModal.saving ? 'A substituir...' : 'Guardar e remover anterior' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { Check, ChevronDown, Factory, Plus, SquarePen, Trash2, X } from '@lucide/vue'
import { getSession } from '../../data/mockAuth'
import { useOperationsContext } from '../../composables/useOperationsContext'
import { getEnterprises } from '../../data/mockManagement/mockEnterprise'
import { getFactories } from '../../data/mockManagement/mockFactory'
import {
  USER_ROLES,
  createUser,
  deleteUser,
  getUsers,
  replaceAndDeleteAdminUser,
  requestUserPasswordResetEmail,
  updateUser,
} from '../../data/mockManagement/mockUsers'

const {
  selectedEnterpriseId,
  selectedFactoryId,
  currentEnterprise,
  refreshSummary,
} = useOperationsContext()

const currentSessionUser = computed(() => getSession()?.user || null)
const isSuperAdmin = computed(() => currentSessionUser.value?.role === 'super_admin')
const isAdmin = computed(() => currentSessionUser.value?.role === 'admin')
const isManager = computed(() => currentSessionUser.value?.role === 'manager')

const canManageUsers = computed(() =>
  ['super_admin', 'admin', 'manager'].includes(currentSessionUser.value?.role)
)

const enterprises = ref([])
const factories = ref([])
const users = ref([])
const activeRoleTab = ref('all')
const failedUserPhotoIds = reactive({})
const factoryDropdownOpen = ref(false)
const factoryDropdownRef = ref(null)

const loading = ref(false)
const deletingKey = ref(null)
const feedbackError = ref('')
const feedbackSuccess = ref('')

let latestLoadId = 0

const userModal = reactive({
  open: false,
  editingId: null,
  saving: false,
  sendingPasswordEmail: false,
  passwordEmailNotice: '',
  error: '',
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

function isFactorySelected(factoryId) {
  return selectedFactoryIdSet.value.has(Number(factoryId))
}

function toggleFactoryDropdown() {
  if (selectableFactoriesForUser.value.length === 0) return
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
}

function handleOutsideFactoryDropdownClick(event) {
  if (!factoryDropdownOpen.value) return
  const target = event?.target
  if (factoryDropdownRef.value && target && !factoryDropdownRef.value.contains(target)) {
    factoryDropdownOpen.value = false
  }
}

const selectableUserRoles = computed(() => {
  if (isSuperAdmin.value) {
    if (userModal.editingId) {
      return USER_ROLES.filter((r) =>
        ['admin', 'manager', 'operator', 'technician'].includes(r.key)
      )
    }
    return USER_ROLES.filter((r) => r.key === 'admin')
  }
  if (isAdmin.value) {
    return USER_ROLES.filter((r) => ['manager', 'operator', 'technician'].includes(r.key))
  }
  return USER_ROLES.filter((r) => ['operator', 'technician'].includes(r.key))
})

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
  if (isSuperAdmin.value) {
    return users.value.filter((u) => u.role === 'admin')
  }

  return users.value.filter((u) => {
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
  if (isSuperAdmin.value || activeRoleTab.value === 'all') {
    return factoryScopedUsers.value
  }
  return factoryScopedUsers.value.filter((u) => u.role === activeRoleTab.value)
})

function canEditUser(user) {
  if (!canManageUsers.value) return false
  if (isSuperAdmin.value) return user.role === 'admin'
  if (isAdmin.value) {
    return ['manager', 'operator', 'technician'].includes(user.role)
  }
  if (isManager.value) {
    if (!['operator', 'technician'].includes(user.role)) return false
    return (user.factory_ids || []).some((fid) =>
      loggedManagerFactoryIds.value.has(Number(fid))
    )
  }
  return false
}

function canDeleteUser(user) {
  if (!canManageUsers.value || !user) return false
  if (Number(user.id) === Number(currentSessionUser.value?.id)) return false
  if (isSuperAdmin.value) return user.role === 'admin'
  return canEditUser(user)
}

function countByRole(roleKey) {
  return factoryScopedUsers.value.filter((u) => u.role === roleKey).length
}

function getRoleLabel(roleKey) {
  return USER_ROLES.find((r) => r.key === roleKey)?.label || roleKey
}

function getUserPhotoUrl(user) {
  const rawPath = user?.photo_path || user?.photo_url || user?.avatar || ''
  const path = String(rawPath).trim()
  if (!path) return ''
  if (
    path.startsWith('http://') ||
    path.startsWith('https://') ||
    path.startsWith('data:') ||
    path.startsWith('blob:') ||
    path.startsWith('/')
  ) {
    return path
  }
  return `/${path.replace(/^\.?\//, '')}`
}

function handleUserPhotoError(userId) {
  if (userId != null) {
    failedUserPhotoIds[userId] = true
  }
}

function handleUserPhotoFileChange(event) {
  const file = event?.target?.files?.[0] || null
  userForm.photo_file = file
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => {
    userForm.photo_path = typeof reader.result === 'string' ? reader.result : ''
  }
  reader.readAsDataURL(file)
}

function clearUserPhoto() {
  userForm.photo_path = ''
  userForm.photo_file = null
  const fileInput = document.getElementById('user-photo-file')
  if (fileInput) fileInput.value = ''
}

function handleReplaceAdminPhotoFileChange(event) {
  const file = event?.target?.files?.[0] || null
  replaceAdminForm.photo_file = file
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => {
    replaceAdminForm.photo_path = typeof reader.result === 'string' ? reader.result : ''
  }
  reader.readAsDataURL(file)
}

function clearReplaceAdminPhoto() {
  replaceAdminForm.photo_path = ''
  replaceAdminForm.photo_file = null
  const fileInput = document.getElementById('replace-admin-photo-file')
  if (fileInput) fileInput.value = ''
}

function getInitials(name) {
  const parts = String(name || '').trim().split(/\s+/)
  if (!parts[0]) return 'U'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

async function loadData() {
  const requestId = ++latestLoadId
  loading.value = true
  feedbackError.value = ''

  try {
    const isAllEnterprises = selectedEnterpriseId?.value === 'all'
    const enterpriseId = isAllEnterprises ? null : (currentEnterprise.value?.id ?? null)

    if (isSuperAdmin.value) {
      const [enterpriseList, factoryList, globalUserList] = await Promise.all([
        getEnterprises({ currentUser: currentSessionUser.value }),
        getFactories({ enterpriseId: null }),
        getUsers(),
      ])
      if (requestId !== latestLoadId) return

      enterprises.value = enterpriseList
      factories.value = factoryList
      users.value = globalUserList
      return
    }

    const [enterpriseList, factoryList, scopedUserList] = await Promise.all([
      getEnterprises({ currentUser: currentSessionUser.value }),
      getFactories({ enterpriseId }),
      getUsers({ enterpriseId }),
    ])
    if (requestId !== latestLoadId) return

    enterprises.value = enterpriseList
    factories.value = factoryList
    users.value = scopedUserList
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
  if (!canManageUsers.value) return
  if (user && !canEditUser(user)) return
  feedbackError.value = ''
  feedbackSuccess.value = ''
  factoryDropdownOpen.value = false
  userModal.error = ''
  userModal.passwordEmailNotice = ''
  userModal.sendingPasswordEmail = false
  userModal.editingId = user ? user.id : null
  userForm.name = user ? user.name : ''
  userForm.email = user ? user.email : ''
  userForm.role = user
    ? user.role
    : isSuperAdmin.value
      ? 'admin'
      : selectableUserRoles.value[0]?.key || 'operator'
  userForm.photo_path = user?.photo_path || ''
  userForm.photo_file = null
  userForm.factory_ids = user
    ? [...(user.factory_ids || [])]
    : selectedFactoryId.value !== 'all' && selectedFactoryId.value
      ? [Number(selectedFactoryId.value)]
      : []
  userModal.open = true
}

function closeUserModal() {
  factoryDropdownOpen.value = false
  userModal.open = false
  userModal.editingId = null
  userModal.passwordEmailNotice = ''
  userModal.sendingPasswordEmail = false
  userModal.error = ''
}

async function sendPasswordResetEmail() {
  if (!userModal.editingId || userModal.sendingPasswordEmail) return
  userModal.error = ''
  userModal.passwordEmailNotice = ''
  userModal.sendingPasswordEmail = true

  try {
    const res = await requestUserPasswordResetEmail(userModal.editingId)
    const targetEmail = res?.email || userForm.email
    userModal.passwordEmailNotice = `Email enviado para ${targetEmail} para alterar a palavra-passe.`
  } catch (err) {
    userModal.error = err?.message || 'Não foi possível enviar o email.'
  } finally {
    userModal.sendingPasswordEmail = false
  }
}

async function saveUserModal() {
  userModal.error = ''
  userModal.saving = true

  try {
    const roleToSave =
      isSuperAdmin.value && !userModal.editingId ? 'admin' : userForm.role

    if (isSuperAdmin.value && userModal.editingId && roleToSave !== 'admin') {
      const assignedEnterprise = enterprises.value.find(
        (e) => Number(e.user_id) === Number(userModal.editingId)
      )
      if (assignedEnterprise) {
        userModal.error = `Este utilizador é administrador responsável pela empresa "${assignedEnterprise.name}". Atribua primeiro outro administrador à empresa antes de alterar o perfil.`
        userModal.saving = false
        return
      }
    }

    const requiresFactory = ['manager', 'operator', 'technician'].includes(roleToSave)
    if (requiresFactory && userForm.factory_ids.length === 0) {
      userModal.error = 'Selecione pelo menos uma fábrica associada.'
      userModal.saving = false
      return
    }

    const allowedFactorySet = new Set(
      selectableFactoriesForUser.value.map((f) => Number(f.id))
    )
    const sanitizedFactoryIds =
      roleToSave !== 'admin' && roleToSave !== 'super_admin'
        ? userForm.factory_ids.map(Number).filter((fid) => allowedFactorySet.has(fid))
        : []

    const photoPathToSave = String(userForm.photo_path || '').trim() || null

    if (userModal.editingId) {
      await updateUser(userModal.editingId, {
        name: userForm.name,
        email: userForm.email,
        role: roleToSave,
        photo_path: photoPathToSave,
        photo_file: userForm.photo_file,
        factory_ids: sanitizedFactoryIds,
      })
      feedbackSuccess.value = `Utilizador "${userForm.name}" atualizado.`
    } else {
      await createUser({
        name: userForm.name,
        email: userForm.email,
        role: roleToSave,
        photo_path: photoPathToSave,
        photo_file: userForm.photo_file,
        factory_ids: sanitizedFactoryIds,
      })
      feedbackSuccess.value = `Utilizador "${userForm.name}" criado. Foi enviado um email para definir a palavra-passe.`
    }
    closeUserModal()
    await loadData()
  } catch (err) {
    userModal.error = err?.message || 'Erro ao guardar utilizador.'
  } finally {
    userModal.saving = false
  }
}

function openReplaceAdminModal(user, enterprise) {
  replaceAdminModal.targetUser = user
  replaceAdminModal.enterprise = enterprise
  replaceAdminModal.error = ''
  replaceAdminModal.saving = false
  replaceAdminForm.name = ''
  replaceAdminForm.email = ''
  replaceAdminForm.photo_path = ''
  replaceAdminForm.photo_file = null
  replaceAdminModal.open = true
}

function closeReplaceAdminModal() {
  replaceAdminModal.open = false
  replaceAdminModal.targetUser = null
  replaceAdminModal.enterprise = null
  replaceAdminForm.photo_path = ''
  replaceAdminForm.photo_file = null
  replaceAdminModal.error = ''
}

async function confirmReplaceAndDeleteAdmin() {
  if (!replaceAdminModal.targetUser || replaceAdminModal.saving) return
  replaceAdminModal.error = ''
  replaceAdminModal.saving = true

  const targetUser = replaceAdminModal.targetUser
  const enterprise = replaceAdminModal.enterprise
  const photoPathToSave = String(replaceAdminForm.photo_path || '').trim() || null

  try {
    const res = await replaceAndDeleteAdminUser(
      targetUser.id,
      {
        name: replaceAdminForm.name,
        email: replaceAdminForm.email,
        photo_path: photoPathToSave,
        photo_file: replaceAdminForm.photo_file,
      },
      { currentUser: currentSessionUser.value }
    )
    closeReplaceAdminModal()
    feedbackSuccess.value = `Administrador "${targetUser.name}" removido. "${res.replacementUser.name}" assumiu a empresa "${enterprise?.name || ''}" e foi enviado email para definir a palavra-passe.`
    await Promise.all([loadData(), refreshSummary()])
  } catch (err) {
    replaceAdminModal.error =
      err?.message || 'Não foi possível substituir e remover o administrador.'
  } finally {
    replaceAdminModal.saving = false
  }
}

async function handleDeleteUser(user) {
  if (!canDeleteUser(user)) return
  feedbackError.value = ''
  feedbackSuccess.value = ''

  if (isSuperAdmin.value && user.role === 'admin') {
    const linkedEnterprise = enterprises.value.find(
      (e) => Number(e.user_id) === Number(user.id)
    )
    if (linkedEnterprise) {
      openReplaceAdminModal(user, linkedEnterprise)
      return
    }
  }

  if (!window.confirm(`Remover o utilizador "${user.name}"?`)) return

  const key = `user-${user.id}`
  deletingKey.value = key
  const currentUserId = currentSessionUser.value?.id ?? null

  try {
    await deleteUser(user.id, currentUserId)
    feedbackSuccess.value = `Utilizador "${user.name}" removido.`
    await loadData()
  } catch (err) {
    feedbackError.value = err?.message || 'Não foi possível remover o utilizador.'
  } finally {
    deletingKey.value = null
  }
}

watch(
  [selectedEnterpriseId, selectedFactoryId, () => currentEnterprise.value?.id],
  () => {
    feedbackSuccess.value = ''
    loadData()
  }
)

onMounted(() => {
  document.addEventListener('click', handleOutsideFactoryDropdownClick)
  loadData()
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleOutsideFactoryDropdownClick)
})
</script>