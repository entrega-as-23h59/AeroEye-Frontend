<template>
  <section class="flex w-full flex-col gap-6">
    <header class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <span class="mb-1 block text-[11px] font-bold tracking-[0.08em] text-[#1d4ed8] uppercase dark:text-blue-400">
          A SUA CONTA
        </span>
        <h1 class="m-0 text-[28px] font-bold tracking-[-0.02em] text-[#0f172a] dark:text-slate-100">
          Perfil
        </h1>
        <p class="mt-1 mb-0 text-[13.5px] text-[#475569] dark:text-slate-400">
          Gerir os seus dados pessoais, fotografia e palavra-passe.
        </p>
      </div>
    </header>

    <div class="mx-auto w-full max-w-[680px] rounded-[16px] border border-[#cbd5e1] bg-white px-6 py-6 shadow-[0_1px_3px_rgba(15,23,42,0.05)] dark:border-slate-800 dark:bg-slate-900">
      <div class="border-b border-[#e2e8f0] pb-3.5 dark:border-slate-800">
        <span class="block text-[10.5px] font-bold tracking-[0.08em] text-[#1d4ed8] uppercase dark:text-blue-400">
          DETALHES DA CONTA
        </span>
        <h2 class="mt-0.5 mb-0 text-[16px] font-bold text-[#0f172a] dark:text-slate-100">
          Informação pessoal
        </h2>
      </div>

      <form class="mt-6 flex flex-col gap-4" @submit.prevent="handleSave">
        <div class="flex flex-col items-center gap-2.5 pb-1">
          <img
            v-if="photoPreviewUrl && !photoLoadError"
            :src="photoPreviewUrl"
            :alt="form.name || 'Utilizador'"
            class="h-28 w-28 rounded-full border border-[#cbd5e1] object-cover shadow-xs dark:border-slate-700"
            @error="photoLoadError = true"
          />
          <div
            v-else
            class="inline-flex h-28 w-28 items-center justify-center rounded-full bg-gradient-to-b from-[#1d4ed8] to-[#2563eb] text-[34px] font-bold tracking-wide text-white shadow-xs"
          >
            {{ initials }}
          </div>

          <input
            ref="fileInputRef"
            type="file"
            accept="image/*"
            class="hidden"
            @change="handlePhotoSelected"
          />

          <button
            type="button"
            class="inline-flex h-[30px] cursor-pointer items-center rounded-[8px] border border-[#cbd5e1] bg-white px-3 text-[12px] font-semibold text-[#1e293b] transition hover:border-[#94a3b8] hover:bg-[#f8fafc] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-700"
            @click="triggerPhotoPicker"
          >
            Alterar
          </button>
        </div>

        <div class="flex flex-col gap-1">
          <label for="profile-name" class="text-[12px] font-semibold text-[#1e293b] dark:text-slate-300">
            Nome completo
          </label>
          <input
            id="profile-name"
            v-model="form.name"
            type="text"
            required
            class="h-9 w-full rounded-[10px] border border-[#cbd5e1] bg-white px-3 text-[12.5px] text-[#0f172a] placeholder:text-[#64748b] focus:border-[#1d4ed8] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500"
            @input="infoMessage = ''"
          />
        </div>

        <div class="flex flex-col gap-1">
          <label for="profile-email" class="text-[12px] font-semibold text-[#1e293b] dark:text-slate-300">
            Email
          </label>
          <input
            id="profile-email"
            v-model="form.email"
            type="email"
            required
            class="h-9 w-full rounded-[10px] border border-[#cbd5e1] bg-white px-3 text-[12.5px] text-[#0f172a] placeholder:text-[#64748b] focus:border-[#1d4ed8] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500"
            @input="infoMessage = ''"
          />
        </div>

        <div class="rounded-[12px] border border-[#cbd5e1] bg-[#f8fafc] p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
          <div class="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 class="m-0 text-[13px] font-bold text-[#0f172a] dark:text-slate-100">
                Palavra-passe
              </h3>
              <p class="mt-0.5 mb-0 text-[11.5px] text-[#475569] dark:text-slate-400">
                Enviaremos um email com o link para definir uma nova palavra-passe.
              </p>
            </div>

            <button
              type="button"
              :disabled="isSendingReset || isSaving"
              class="h-8 shrink-0 cursor-pointer rounded-[8px] border border-[#cbd5e1] bg-white px-3 text-[12px] font-semibold text-[#1d4ed8] transition hover:bg-[#eff6ff] disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-blue-400 dark:hover:bg-slate-700"
              @click="handleSendPasswordReset"
            >
              {{ isSendingReset ? 'A enviar...' : 'Enviar email' }}
            </button>
          </div>

          <p
            v-if="passwordResetMessage"
            class="mt-2.5 mb-0 rounded-[8px] border border-[#86efac] bg-[#f0fdf4] px-3 py-2 text-[12px] font-medium text-[#166534] dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:text-emerald-300"
          >
            {{ passwordResetMessage }}
          </p>
        </div>

        <p
          v-if="infoMessage"
          class="m-0 rounded-[10px] border border-[#93c5fd] bg-[#eff6ff] px-3.5 py-2 text-[12px] font-semibold text-[#1e40af] dark:border-blue-800/70 dark:bg-blue-950/50 dark:text-blue-300"
          role="status"
        >
          {{ infoMessage }}
        </p>

        <p
          v-if="errorMessage"
          class="m-0 rounded-[10px] border border-[#fca5a5] bg-[#fef2f2] px-3.5 py-2 text-[12px] font-medium text-[#b91c1c] dark:border-red-800/70 dark:bg-red-950/50 dark:text-red-300"
        >
          {{ errorMessage }}
        </p>

        <p
          v-if="successMessage"
          class="m-0 rounded-[10px] border border-[#86efac] bg-[#f0fdf4] px-3.5 py-2 text-[12px] font-medium text-[#166534] dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:text-emerald-300"
        >
          {{ successMessage }}
        </p>

        <div class="mt-1 flex justify-end gap-2">
          <button
            type="button"
            :disabled="isSaving"
            class="h-9 cursor-pointer rounded-[10px] border border-[#cbd5e1] bg-white px-4 text-[12.5px] font-semibold text-[#334155] transition hover:bg-[#f1f5f9] disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            @click="handleCancel"
          >
            Cancelar
          </button>
          <button
            type="submit"
            :disabled="isSaving || isSendingReset"
            class="h-9 cursor-pointer rounded-[10px] border-0 bg-[#1d4ed8] px-4 text-[12.5px] font-semibold text-white transition hover:bg-[#1e40af] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            {{ isSaving ? 'A guardar...' : 'Guardar perfil' }}
          </button>
        </div>
      </form>
    </div>

    <ConfirmActionModal
      v-model:open="saveConfirmOpen"
      eyebrow="CONFIRMAR ALTERAÇÕES"
      title="Guardar alterações do perfil"
      message="Tem a certeza de que pretende guardar as alterações efetuadas nos seus dados de perfil?"
      confirm-text="Sim, guardar"
      cancel-text="Cancelar"
      loading-text="A guardar..."
      :loading="isSaving"
      variant="warning"
      @confirm="executeSaveProfile"
    />
  </section>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import {
  getOwnProfile,
  requestOwnPasswordReset,
  updateOwnProfile,
} from '../services/profile'
import { useRouter } from 'vue-router'
import { resolveStorageUrl } from '../utils/storage'
import ConfirmActionModal from '../components/ConfirmActionModal.vue'

const router = useRouter()
const fileInputRef = ref(null)
const isSaving = ref(false)
const isSendingReset = ref(false)
const infoMessage = ref('')
const errorMessage = ref('')
const successMessage = ref('')
const passwordResetMessage = ref('')
const photoLoadError = ref(false)
const saveConfirmOpen = ref(false)
const initialProfileSnapshot = ref(null)
const photoPreviewOverride = ref('')

const form = reactive({
  name: '',
  email: '',
  photo_path: null,
  photo_file: null,
})

function revokeObjectPreview(url = photoPreviewOverride.value) {
  if (url && url.startsWith('blob:')) {
    URL.revokeObjectURL(url)
  }
}

const photoPreviewUrl = computed(() => {
  if (photoPreviewOverride.value) return photoPreviewOverride.value
  return resolveStorageUrl(form.photo_path)
})

watch(photoPreviewUrl, () => {
  photoLoadError.value = false
})

const initials = computed(() => {
  const name = String(form.name || 'Utilizador').trim()
  const parts = name.split(/\s+/)
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
})

function triggerPhotoPicker() {
  fileInputRef.value?.click()
}

function handlePhotoSelected(event) {
  const file = event?.target?.files?.[0]
  if (!file) return

  const previousBlob = photoPreviewOverride.value
  form.photo_file = file
  photoPreviewOverride.value = URL.createObjectURL(file)
  revokeObjectPreview(previousBlob)

  infoMessage.value = ''
  errorMessage.value = ''
  photoLoadError.value = false
}

async function loadProfile() {
  errorMessage.value = ''
  infoMessage.value = ''
  try {
    const user = await getOwnProfile()
    const previousBlob = photoPreviewOverride.value
    photoPreviewOverride.value = ''
    form.name = user.name || ''
    form.email = user.email || ''
    form.photo_path = user.photo_path ?? null
    form.photo_file = null
    if (fileInputRef.value) fileInputRef.value.value = ''

    await nextTick()
    revokeObjectPreview(previousBlob)

    initialProfileSnapshot.value = {
      name: String(form.name).trim(),
      email: String(form.email).trim().toLowerCase(),
      photo_path: form.photo_path ?? null,
    }
  } catch (err) {
    errorMessage.value = err?.message || 'Não foi possível carregar o perfil.'
  }
}

async function handleSendPasswordReset() {
  errorMessage.value = ''
  infoMessage.value = ''
  passwordResetMessage.value = ''
  isSendingReset.value = true

  try {
    const result = await requestOwnPasswordReset()
    const targetEmail = result?.email || form.email
    passwordResetMessage.value = targetEmail
      ? `Foi enviado um email para ${targetEmail} com o link para definir uma nova palavra-passe.`
      : result?.message || 'Email de redefinição enviado com sucesso.'
  } catch (err) {
    errorMessage.value =
      err?.message || 'Não foi possível enviar o email de redefinição de palavra-passe.'
  } finally {
    isSendingReset.value = false
  }
}

function handleCancel() {
  if (window.history.state?.back) {
    router.back()
  } else {
    router.push('/')
  }
}

function handleSave() {
  errorMessage.value = ''
  infoMessage.value = ''
  successMessage.value = ''

  if (initialProfileSnapshot.value && !form.photo_file && !photoPreviewOverride.value) {
    const snap = initialProfileSnapshot.value
    const sameName = String(form.name ?? '').trim() === snap.name
    const sameEmail = String(form.email ?? '').trim().toLowerCase() === snap.email
    const samePhoto = (form.photo_path ?? null) === (snap.photo_path ?? null)

    if (sameName && sameEmail && samePhoto) {
      infoMessage.value = 'Não foram detetadas alterações nos dados do perfil.'
      return
    }
  }

  saveConfirmOpen.value = true
}

async function executeSaveProfile() {
  if (isSaving.value) return
  errorMessage.value = ''
  infoMessage.value = ''
  successMessage.value = ''
  isSaving.value = true

  const previousBlobUrl = photoPreviewOverride.value

  try {
    const updated = await updateOwnProfile({
      name: form.name,
      email: form.email,
      current_email: initialProfileSnapshot.value?.email ?? '',
      photo_path: form.photo_path,
      photo_file: form.photo_file,
    })

    form.name = updated.name ?? form.name
    form.email = updated.email ?? form.email
    form.photo_path = updated.photo_path ?? form.photo_path ?? null
    form.photo_file = null
    photoPreviewOverride.value = ''
    if (fileInputRef.value) fileInputRef.value.value = ''

    await nextTick()
    revokeObjectPreview(previousBlobUrl)

    initialProfileSnapshot.value = {
      name: String(form.name).trim(),
      email: String(form.email).trim().toLowerCase(),
      photo_path: form.photo_path ?? null,
    }
    successMessage.value = 'Perfil atualizado com sucesso.'
    saveConfirmOpen.value = false

    window.dispatchEvent(new Event('aeroeye:profile-updated'))
  } catch (err) {
    saveConfirmOpen.value = false
    errorMessage.value = err?.message || 'Não foi possível guardar o perfil.'
  } finally {
    isSaving.value = false
  }
}

onMounted(() => {
  loadProfile()
})

onBeforeUnmount(() => {
  revokeObjectPreview()
  photoPreviewOverride.value = ''
})
</script>