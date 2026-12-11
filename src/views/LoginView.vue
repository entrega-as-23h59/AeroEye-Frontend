<template>
  <main class="fixed inset-0 grid h-dvh w-full grid-cols-1 overflow-hidden bg-[#eef2f7] font-['Inter',system-ui,-apple-system,BlinkMacSystemFont,sans-serif] text-[#0f172a] max-[900px]:grid-cols-1 min-[901px]:grid-cols-2">
    <section class="relative flex h-full min-h-0 flex-col justify-between overflow-hidden bg-[radial-gradient(circle_at_80%_45%,#354863_0%,#29384f_55%,#243247_100%)] px-16 pt-12 pb-0 text-white max-[900px]:hidden">
      <div class="flex items-center gap-3">
        <span class="h-[30px] w-[30px] -rotate-10 rounded-[7px] bg-gradient-to-br from-[#60a5fa] to-[#1d4ed8] shadow-[0_6px_16px_rgba(29,78,216,0.4)]" aria-hidden="true"></span>
        <span class="text-[1.45rem] font-bold tracking-[-0.02em]">AeroEye</span>
      </div>

      <div class="-mt-4 max-w-[440px]">
        <p class="m-0 mb-4 text-[0.72rem] font-semibold tracking-[0.14em] text-[#93c5fd] uppercase">
          MONITORIZAÇÃO INDUSTRIAL
        </p>
        <h1 class="m-0 mb-[1.15rem] text-[clamp(2rem,3vw,2.75rem)] leading-[1.15] font-bold tracking-[-0.025em] text-[#f8fafc]">
          Uma visão clara de todas as suas fábricas.
        </h1>
        <p class="m-0 text-[0.98rem] leading-[1.6] text-[#e2e8f0]">
          Máquinas, drones e anomalias reunidos numa plataforma segura.
        </p>
      </div>

      <div class="mt-10 flex h-[155px] items-end gap-[1.1rem]" aria-hidden="true">
        <span class="h-[52px] w-[68px] rounded-t-[4px] bg-gradient-to-b from-[rgba(148,163,184,0.34)] to-[rgba(36,50,71,0.12)]"></span>
        <span class="h-[132px] w-[68px] rounded-t-[4px] bg-gradient-to-b from-[rgba(148,163,184,0.34)] to-[rgba(36,50,71,0.12)]"></span>
        <span class="h-[84px] w-[68px] rounded-t-[4px] bg-gradient-to-b from-[rgba(148,163,184,0.34)] to-[rgba(36,50,71,0.12)]"></span>
        <span class="h-[150px] w-[68px] rounded-t-[4px] bg-gradient-to-b from-[rgba(148,163,184,0.34)] to-[rgba(36,50,71,0.12)]"></span>
        <span class="h-[108px] w-[68px] rounded-t-[4px] bg-gradient-to-b from-[rgba(148,163,184,0.34)] to-[rgba(36,50,71,0.12)]"></span>
      </div>
    </section>

    <section class="flex h-full min-h-0 items-center justify-center bg-[#eef2f7] p-10 text-[#0f172a]">
      <div class="w-full max-w-[410px]">
        <header>
          <h2 class="m-0 text-[1.85rem] font-bold tracking-[-0.025em] text-[#0f172a]">
            Bem-vindo de volta
          </h2>
          <p class="mt-[0.45rem] mr-0 mb-8 ml-0 text-[0.92rem] text-[#475569]">
            Inicie sessão para aceder às suas operações.
          </p>
        </header>

        <form class="flex flex-col gap-[1.2rem]" @submit.prevent="handleSubmit">
          <div class="flex flex-col gap-[0.45rem]">
            <label for="email" class="text-[0.85rem] font-semibold text-[#1e293b]">
              Email
            </label>
            <input
              id="email"
              v-model="email"
              type="email"
              placeholder="example@mail.pt"
              autocomplete="email"
              required
              class="h-[46px] w-full rounded-[8px] border border-[#cbd5e1] bg-white pr-[0.95rem] pl-[0.95rem] text-[0.92rem] text-[#0f172a] transition-[border-color,box-shadow] duration-150 placeholder:text-[#64748b] focus:border-[#1d4ed8] focus:shadow-[0_0_0_3px_rgba(29,78,216,0.14)] focus:outline-none"
            />
          </div>

          <div class="flex flex-col gap-[0.45rem]">
            <label for="password" class="text-[0.85rem] font-semibold text-[#1e293b]">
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
                class="h-[46px] w-full rounded-[8px] border border-[#cbd5e1] bg-white pr-[2.6rem] pl-[0.95rem] text-[0.92rem] text-[#0f172a] transition-[border-color,box-shadow] duration-150 placeholder:text-[#64748b] focus:border-[#1d4ed8] focus:shadow-[0_0_0_3px_rgba(29,78,216,0.14)] focus:outline-none"
              />
              <button
                type="button"
                class="absolute right-3 grid cursor-pointer place-items-center border-0 bg-transparent p-1 text-[#64748b] hover:text-[#1e293b]"
                :aria-label="showPassword ? 'Ocultar palavra-passe' : 'Mostrar palavra-passe'"
                @click="showPassword = !showPassword"
              >
                <EyeOff v-if="showPassword" :size="17" />
                <Eye v-else :size="17" />
              </button>
            </div>
          </div>

          <label class="flex cursor-pointer items-center gap-2 text-[0.85rem] font-medium text-[#334155] select-none">
            <input
              v-model="remember"
              type="checkbox"
              class="h-[15px] w-[15px] cursor-pointer accent-[#1d4ed8]"
            />
            <span>Lembrar-me</span>
          </label>

          <p
            v-if="errorMessage"
            class="m-0 rounded-[8px] border border-[#fca5a5] bg-[#fef2f2] px-[0.85rem] py-[0.65rem] text-[0.85rem] font-medium text-[#b91c1c]"
            role="alert"
          >
            {{ errorMessage }}
          </p>

          <button
            type="submit"
            class="mt-1 h-[46px] cursor-pointer rounded-[8px] border-0 bg-[#1d4ed8] text-[0.94rem] font-semibold text-white transition-[background] duration-150 hover:bg-[#1e40af] disabled:cursor-not-allowed disabled:opacity-65"
            :disabled="loading"
          >
            {{ loading ? 'A entrar...' : 'Entrar na plataforma' }}
          </button>
        </form>

        <p class="mt-6 mr-0 mb-0 ml-0 text-center text-[0.78rem] font-medium text-[#475569]">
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