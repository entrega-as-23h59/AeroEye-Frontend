<template>
  <main class="fixed inset-0 grid h-dvh w-full grid-cols-1 overflow-hidden bg-[#f8fafc] font-['Inter',system-ui,-apple-system,BlinkMacSystemFont,sans-serif] text-[#0f172a] max-[900px]:grid-cols-1 min-[901px]:grid-cols-2">
    <section class="relative flex h-full min-h-0 flex-col justify-between overflow-hidden bg-[radial-gradient(circle_at_80%_45%,#12365c_0%,#091c34_55%,#061426_100%)] px-16 pt-12 pb-0 text-white max-[900px]:hidden">
      <div class="flex items-center gap-3">
        <span class="h-[30px] w-[30px] -rotate-10 rounded-[7px] bg-gradient-to-br from-[#60a5fa] to-[#2563eb] shadow-[0_6px_16px_rgba(37,99,235,0.35)]" aria-hidden="true"></span>
        <span class="text-[1.45rem] font-bold tracking-[-0.02em]">AeroEye</span>
      </div>

      <div class="-mt-4 max-w-[440px]">
        <p class="m-0 mb-4 text-[0.72rem] font-semibold tracking-[0.14em] text-[#60a5fa] uppercase">
          MONITORIZAÇÃO INDUSTRIAL
        </p>
        <h1 class="m-0 mb-[1.15rem] text-[clamp(2rem,3vw,2.75rem)] leading-[1.15] font-bold tracking-[-0.025em] text-[#f8fafc]">
          Uma visão clara de todas as suas fábricas.
        </h1>
        <p class="m-0 text-[0.98rem] leading-[1.6] text-[#94a3b8]">
          Máquinas, drones e anomalias reunidos numa plataforma segura.
        </p>
      </div>

      <div class="mt-10 flex h-[155px] items-end gap-[1.1rem]" aria-hidden="true">
        <span class="h-[52px] w-[68px] rounded-t-[4px] bg-gradient-to-b from-[rgba(56,118,179,0.42)] to-[rgba(15,42,74,0.15)]"></span>
        <span class="h-[132px] w-[68px] rounded-t-[4px] bg-gradient-to-b from-[rgba(56,118,179,0.42)] to-[rgba(15,42,74,0.15)]"></span>
        <span class="h-[84px] w-[68px] rounded-t-[4px] bg-gradient-to-b from-[rgba(56,118,179,0.42)] to-[rgba(15,42,74,0.15)]"></span>
        <span class="h-[150px] w-[68px] rounded-t-[4px] bg-gradient-to-b from-[rgba(56,118,179,0.42)] to-[rgba(15,42,74,0.15)]"></span>
        <span class="h-[108px] w-[68px] rounded-t-[4px] bg-gradient-to-b from-[rgba(56,118,179,0.42)] to-[rgba(15,42,74,0.15)]"></span>
      </div>
    </section>

    <section class="flex h-full min-h-0 items-center justify-center bg-[#f8fafc] p-10 text-[#0f172a]">
      <div class="w-full max-w-[410px]">
        <header>
          <h2 class="m-0 text-[1.85rem] font-bold tracking-[-0.025em] text-[#0f172a]">
            Bem-vindo de volta
          </h2>
          <p class="mt-[0.45rem] mr-0 mb-8 ml-0 text-[0.92rem] text-[#64748b]">
            Inicie sessão para aceder às suas operações.
          </p>
        </header>

        <form class="flex flex-col gap-[1.2rem]" @submit.prevent="handleSubmit">
          <div class="flex flex-col gap-[0.45rem]">
            <label for="email" class="text-[0.85rem] font-semibold text-[#334155]">
              Email
            </label>
            <input
              id="email"
              v-model="email"
              type="email"
              placeholder="example@mail.pt"
              autocomplete="email"
              required
              class="h-[46px] w-full rounded-[8px] border border-[#e2e8f0] bg-white pr-[0.95rem] pl-[0.95rem] text-[0.92rem] text-[#0f172a] transition-[border-color,box-shadow] duration-150 placeholder:text-[#94a3b8] focus:border-[#2563eb] focus:shadow-[0_0_0_3px_rgba(37,99,235,0.12)] focus:outline-none"
            />
          </div>

          <div class="flex flex-col gap-[0.45rem]">
            <label for="password" class="text-[0.85rem] font-semibold text-[#334155]">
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
                class="h-[46px] w-full rounded-[8px] border border-[#e2e8f0] bg-white pr-[2.6rem] pl-[0.95rem] text-[0.92rem] text-[#0f172a] transition-[border-color,box-shadow] duration-150 placeholder:text-[#94a3b8] focus:border-[#2563eb] focus:shadow-[0_0_0_3px_rgba(37,99,235,0.12)] focus:outline-none"
              />
              <button
                type="button"
                class="absolute right-3 grid cursor-pointer place-items-center border-0 bg-transparent p-1 text-[#94a3b8] hover:text-[#475569]"
                :aria-label="showPassword ? 'Ocultar palavra-passe' : 'Mostrar palavra-passe'"
                @click="showPassword = !showPassword"
              >
                <EyeOff v-if="showPassword" :size="17" />
                <Eye v-else :size="17" />
              </button>
            </div>
          </div>

          <label class="flex cursor-pointer items-center gap-2 text-[0.85rem] text-[#475569] select-none">
            <input
              v-model="remember"
              type="checkbox"
              class="h-[15px] w-[15px] cursor-pointer accent-[#1d64d8]"
            />
            <span>Lembrar-me</span>
          </label>

          <p
            v-if="errorMessage"
            class="m-0 rounded-[8px] border border-[#fecaca] bg-[#fef2f2] px-[0.85rem] py-[0.65rem] text-[0.85rem] text-[#b91c1c]"
            role="alert"
          >
            {{ errorMessage }}
          </p>

          <button
            type="submit"
            class="mt-1 h-[46px] cursor-pointer rounded-[8px] border-0 bg-[#1d64d8] text-[0.94rem] font-semibold text-white transition-[background] duration-150 hover:bg-[#1752b4] disabled:cursor-not-allowed disabled:opacity-65"
            :disabled="loading"
          >
            {{ loading ? 'A entrar...' : 'Entrar na plataforma' }}
          </button>
        </form>

        <p class="mt-6 mr-0 mb-0 ml-0 text-center text-[0.78rem] text-[#94a3b8]">
          O acesso é exclusivo a gestores e operadores autorizados.
        </p>
      </div>
    </section>
  </main>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { Eye, EyeOff } from '@lucide/vue'
import { mockLogin } from '../data/mockAuth'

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
    await mockLogin(email.value, password.value, remember.value)
    await router.push({ name: 'dashboard' })
  } catch (err) {
    errorMessage.value = err?.message || 'Não foi possível iniciar sessão.'
  } finally {
    loading.value = false
  }
}
</script>