<template>
  <main
    class="fixed inset-0 grid h-dvh w-full grid-cols-1 overflow-hidden bg-[radial-gradient(circle_at_75%_45%,#354863_0%,#29384f_55%,#243247_100%)] font-['Inter',system-ui,-apple-system,BlinkMacSystemFont,sans-serif] text-white max-[900px]:grid-cols-1 min-[901px]:grid-cols-2"
    :style="{ backgroundColor: 'var(--sidebar-bg, #243247)' }"
  >
    <section
      class="relative flex h-full min-h-0 flex-col justify-between overflow-hidden px-12 pt-8 pb-0 text-white max-[900px]:hidden xl:px-16"
    >
      <div class="my-auto ml-auto flex w-full max-w-[540px] flex-col items-start gap-7 pb-6 xl:mr-8">
        <div class="flex items-center">
          <img :src="logoAeroEye" alt="AeroEye" class="h-44 w-auto xl:h-52" />
        </div>

        <div class="max-w-[500px]">
          <p class="m-0 mb-3 text-[0.75rem] font-semibold tracking-[0.14em] text-[#93c5fd] uppercase">
            MONITORIZAÇÃO INDUSTRIAL
          </p>
          <h1 class="m-0 mb-4 text-[clamp(2.1rem,3.1vw,3rem)] leading-[1.12] font-bold tracking-[-0.025em] text-[#f8fafc]">
            Uma visão clara de todas as suas fábricas.
          </h1>
          <p class="m-0 max-w-[440px] text-[1rem] leading-[1.6] text-[#e2e8f0]">
            Máquinas, drones e anomalias reunidos numa plataforma segura.
          </p>
        </div>
      </div>

      <div class="flex h-[175px] w-full shrink-0 items-end gap-4" aria-hidden="true">
        <span class="h-[68px] flex-1 rounded-t-[6px] bg-gradient-to-b from-[rgba(56,189,248,0.36)] to-[rgba(36,50,71,0.12)]"></span>
        <span class="h-[145px] flex-1 rounded-t-[6px] bg-gradient-to-b from-[rgba(96,165,250,0.42)] to-[rgba(36,50,71,0.12)]"></span>
        <span class="h-[98px] flex-1 rounded-t-[6px] bg-gradient-to-b from-[rgba(56,189,248,0.36)] to-[rgba(36,50,71,0.12)]"></span>
        <span class="h-[168px] flex-1 rounded-t-[6px] bg-gradient-to-b from-[rgba(96,165,250,0.46)] to-[rgba(36,50,71,0.12)]"></span>
        <span class="h-[122px] flex-1 rounded-t-[6px] bg-gradient-to-b from-[rgba(59,130,246,0.38)] to-[rgba(36,50,71,0.12)]"></span>
      </div>
    </section>

    <section class="flex h-full min-h-0 items-center justify-center overflow-y-auto p-6 text-white sm:p-10">
      <div class="w-full max-w-[430px] rounded-[18px] border border-[rgba(226,232,240,0.18)] bg-[#2f4059]/90 p-7 shadow-[0_18px_40px_rgba(15,23,42,0.28)] backdrop-blur-xs sm:p-8">
        <div class="mb-5 flex items-center min-[901px]:hidden">
          <img :src="logoAeroEye" alt="AeroEye" class="h-28 w-auto" />
        </div>

        <header>
          <h2 class="m-0 text-[1.75rem] font-bold tracking-[-0.025em] text-[#f8fafc]">
            Bem-vindo de volta
          </h2>
          <p class="mt-[0.4rem] mr-0 mb-7 ml-0 text-[0.9rem] text-[#cbd5e1]">
            Inicie sessão para aceder às suas operações.
          </p>
        </header>

        <form class="flex flex-col gap-[1.15rem]" @submit.prevent="handleSubmit">
          <div class="flex flex-col gap-[0.45rem]">
            <label for="email" class="text-[0.85rem] font-semibold text-[#e2e8f0]">
              Email
            </label>
            <input
              id="email"
              v-model="email"
              type="email"
              placeholder="example@mail.pt"
              autocomplete="email"
              required
              class="h-[46px] w-full rounded-[8px] border border-[rgba(226,232,240,0.22)] bg-[#243247] pr-[0.95rem] pl-[0.95rem] text-[0.92rem] text-white transition-[border-color,box-shadow] duration-150 placeholder:text-[#94a3b8] focus:border-[#60a5fa] focus:shadow-[0_0_0_3px_rgba(96,165,250,0.22)] focus:outline-none"
            />
          </div>

          <div class="flex flex-col gap-[0.45rem]">
            <label for="password" class="text-[0.85rem] font-semibold text-[#e2e8f0]">
              Palavra-passe
            </label>
            <div class="relative flex items-center">
              <input
                id="password"
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                placeholder="A sua palavra-passe"
                autocomplete="current-password"
                required
                class="h-[46px] w-full rounded-[8px] border border-[rgba(226,232,240,0.22)] bg-[#243247] pr-[2.6rem] pl-[0.95rem] text-[0.92rem] text-white transition-[border-color,box-shadow] duration-150 placeholder:text-[#94a3b8] focus:border-[#60a5fa] focus:shadow-[0_0_0_3px_rgba(96,165,250,0.22)] focus:outline-none"
              />
              <button
                type="button"
                class="absolute right-3 grid cursor-pointer place-items-center border-0 bg-transparent p-1 text-[#94a3b8] hover:text-white"
                :aria-label="showPassword ? 'Ocultar palavra-passe' : 'Mostrar palavra-passe'"
                @click="showPassword = !showPassword"
              >
                <EyeOff v-if="showPassword" :size="17" />
                <Eye v-else :size="17" />
              </button>
            </div>
          </div>

          <label class="flex cursor-pointer items-center gap-2 text-[0.85rem] font-medium text-[#cbd5e1] select-none">
            <input
              v-model="remember"
              type="checkbox"
              class="h-[15px] w-[15px] cursor-pointer accent-[#3b82f6]"
            />
            <span>Lembrar-me</span>
          </label>

          <p
            v-if="errorMessage"
            class="m-0 rounded-[8px] border border-[rgba(248,113,113,0.45)] bg-[rgba(127,29,29,0.45)] px-[0.85rem] py-[0.65rem] text-[0.85rem] font-medium text-[#fecaca]"
            role="alert"
          >
            {{ errorMessage }}
          </p>

          <button
            type="submit"
            class="mt-1 h-[46px] cursor-pointer rounded-[8px] border-0 bg-gradient-to-r from-[#1d4ed8] to-[#2563eb] text-[0.94rem] font-semibold text-white shadow-[0_6px_16px_rgba(37,99,235,0.35)] transition-[background,box-shadow] duration-150 hover:from-[#1e40af] hover:to-[#1d4ed8] disabled:cursor-not-allowed disabled:opacity-65"
            :disabled="loading"
          >
            {{ loading ? 'A entrar...' : 'Entrar na plataforma' }}
          </button>
        </form>

        <p class="mt-6 mr-0 mb-0 ml-0 text-center text-[0.78rem] font-medium text-[#94a3b8]">
          O acesso é exclusivo a utilizadores autorizados.
        </p>
      </div>
    </section>
  </main>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { Eye, EyeOff } from '@lucide/vue'
import logoAeroEye from '../assets/aeroeye_logo.png'
import { mockLogin } from '../data/mockAuth'
import { resetOperationsContext } from '../composables/useOperationsContext'
import { resetNotificationsState } from '../composables/useNotifications'

const router = useRouter()

const email = ref('')
const password = ref('')
const remember = ref(false)
const showPassword = ref(false)
const loading = ref(false)
const errorMessage = ref('')

async function handleSubmit() {
  errorMessage.value = ''
  loading.value = true

  try {
    const session = await mockLogin(email.value, password.value, remember.value)
    resetOperationsContext()
    resetNotificationsState()
    const role = session?.user?.role
    const targetRoute = role === 'super_admin' ? 'management' : 'dashboard'
    await router.push({ name: targetRoute })
  } catch (err) {
    errorMessage.value = err?.message || 'Não foi possível iniciar sessão.'
  } finally {
    loading.value = false
  }
}
</script>