<template>
  <div class="min-h-screen bg-[#f8fafc] px-8 py-6 text-[#0f172a]">
    <header class="mb-6">
      <h1 class="m-0 text-[22px] font-bold tracking-[-0.02em] text-[#0f172a]">
        Perfil
      </h1>
    </header>

    <div class="mx-auto w-full max-w-[560px] rounded-[18px] border-2 border-[#cbd5e1] bg-white px-8 py-7 shadow-[0_10px_28px_rgba(15,23,42,0.08)]">
      <div class="border-b border-[#cbd5e1] pb-4">
        <span class="block text-[10.5px] font-bold tracking-[0.08em] text-[#2563eb] uppercase">
          A SUA CONTA
        </span>
        <h2 class="mt-1 mb-0 text-[16px] font-bold text-[#0f172a]">
          Informação pessoal
        </h2>
      </div>

      <form class="mt-7 flex flex-col gap-5" @submit.prevent="handleSave">
        <div class="flex flex-col items-center gap-3">
          <img
            v-if="photoPreviewUrl && !photoLoadError"
            :src="photoPreviewUrl"
            :alt="form.name || 'Utilizador'"
            class="h-[136px] w-[136px] rounded-full border border-[#cbd5e1] object-cover shadow-sm"
            @error="photoLoadError = true"
          />
          <div
            v-else
            class="inline-flex h-[136px] w-[136px] items-center justify-center rounded-full bg-gradient-to-b from-[#1d4ed8] to-[#2563eb] text-[40px] font-bold tracking-wide text-white shadow-sm"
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
            class="cursor-pointer rounded-[8px] border border-[#e2e8f0] bg-[#f1f5f9] px-4 py-1.5 text-[12.5px] font-semibold text-[#1e293b] transition hover:bg-[#e2e8f0]"
            @click="triggerPhotoPicker"
          >
            Alterar
          </button>
        </div>

        <div class="flex flex-col gap-1.5">
          <label for="profile-name" class="text-[12px] font-medium text-[#475569]">
            Nome completo
          </label>
          <input
            id="profile-name"
            v-model="form.name"
            type="text"
            required
            class="h-[42px] w-full rounded-[10px] border border-[#cbd5e1] bg-white px-3.5 text-[13.5px] font-medium text-[#0f172a] outline-none transition focus:border-[#2563eb] focus:ring-2 focus:ring-[#2563eb]/15"
          />
        </div>

        <div class="flex flex-col gap-1.5">
          <label for="profile-email" class="text-[12px] font-medium text-[#475569]">
            Email
          </label>
          <input
            id="profile-email"
            v-model="form.email"
            type="email"
            required
            class="h-[42px] w-full rounded-[10px] border border-[#cbd5e1] bg-white px-3.5 text-[13.5px] font-medium text-[#0f172a] outline-none transition focus:border-[#2563eb] focus:ring-2 focus:ring-[#2563eb]/15"
          />
        </div>

        <div v-if="isSuperAdmin" class="mt-2 flex flex-col gap-4">
          <h3 class="m-0 text-[15px] font-bold text-[#0f172a]">
            Alterar password
          </h3>

          <div class="flex flex-col gap-1.5">
            <label for="profile-current-password" class="text-[12px] font-medium text-[#475569]">
              Password atual
            </label>
            <input
              id="profile-current-password"
              v-model="form.current_password"
              type="password"
              autocomplete="current-password"
              placeholder="••••••••••"
              class="h-[42px] w-full rounded-[10px] border border-[#cbd5e1] bg-white px-3.5 text-[13.5px] text-[#0f172a] outline-none transition focus:border-[#2563eb] focus:ring-2 focus:ring-[#2563eb]/15"
            />
          </div>

          <div class="flex flex-col gap-1.5">
            <label for="profile-new-password" class="text-[12px] font-medium text-[#475569]">
              Nova password
            </label>
            <input
              id="profile-new-password"
              v-model="form.new_password"
              type="password"
              autocomplete="new-password"
              placeholder="••••••••••"
              class="h-[42px] w-full rounded-[10px] border border-[#cbd5e1] bg-white px-3.5 text-[13.5px] text-[#0f172a] outline-none transition focus:border-[#2563eb] focus:ring-2 focus:ring-[#2563eb]/15"
            />
          </div>
        </div>

        <p
          v-if="errorMessage"
          class="m-0 rounded-[10px] border border-[#fecaca] bg-[#fef2f2] px-3.5 py-2.5 text-[12.5px] font-medium text-[#dc2626]"
        >
          {{ errorMessage }}
        </p>

        <p
          v-if="successMessage"
          class="m-0 rounded-[10px] border border-[#bbf7d0] bg-[#f0fdf4] px-3.5 py-2.5 text-[12.5px] font-medium text-[#15803d]"
        >
          {{ successMessage }}
        </p>

        <button
          type="submit"
          :disabled="isSaving"
          class="mt-2 h-[44px] w-full cursor-pointer rounded-[10px] border-0 bg-[#1d63dc] text-[13.5px] font-semibold text-white shadow-[0_6px_16px_rgba(29,99,220,0.28)] transition hover:bg-[#1d4ed8] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {{ isSaving ? 'A guardar...' : 'Guardar perfil' }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { getOwnProfile, updateOwnProfile } from '../data/mockProfile'

const fileInputRef = ref(null)
const isSaving = ref(false)
const errorMessage = ref('')
const successMessage = ref('')
const photoLoadError = ref(false)
const userRole = ref('')

const form = reactive({
  name: '',
  email: '',
  photo_path: null,
  current_password: '',
  new_password: '',
})

const isSuperAdmin = computed(() => userRole.value === 'super_admin')

const photoPreviewUrl = computed(() => {
  const path = String(form.photo_path || '').trim()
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
  const file = event.target.files?.[0]
  if (!file) return

  const reader = new FileReader()
  reader.onload = () => {
    form.photo_path = String(reader.result || '')
  }
  reader.readAsDataURL(file)
}

async function loadProfile() {
  errorMessage.value = ''
  try {
    const user = await getOwnProfile()
    userRole.value = user.role || ''
    form.name = user.name || ''
    form.email = user.email || ''
    form.photo_path = user.photo_path ?? null
  } catch (err) {
    errorMessage.value = err?.message || 'Não foi possível carregar o perfil.'
  }
}

async function handleSave() {
  errorMessage.value = ''
  successMessage.value = ''
  isSaving.value = true

  try {
    const updated = await updateOwnProfile({
      name: form.name,
      email: form.email,
      photo_path: form.photo_path,
      current_password: isSuperAdmin.value ? form.current_password : '',
      new_password: isSuperAdmin.value ? form.new_password : '',
    })

    userRole.value = updated.role || userRole.value
    form.name = updated.name
    form.email = updated.email
    form.photo_path = updated.photo_path ?? null
    form.current_password = ''
    form.new_password = ''
    successMessage.value = 'Perfil atualizado com sucesso.'

    window.dispatchEvent(new Event('aeroeye:profile-updated'))
  } catch (err) {
    errorMessage.value = err?.message || 'Não foi possível guardar o perfil.'
  } finally {
    isSaving.value = false
  }
}

onMounted(() => {
  loadProfile()
})
</script>
