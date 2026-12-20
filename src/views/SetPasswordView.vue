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
          <span class="mb-1.5 block text-[0.7rem] font-bold tracking-[0.12em] text-[#93c5fd] uppercase">
            SEGURANÇA DA CONTA
          </span>
          <h2 class="m-0 text-[1.75rem] font-bold tracking-[-0.025em] text-[#f8fafc]">
            Definir palavra-passe
          </h2>
          <p class="mt-[0.4rem] mr-0 mb-7 ml-0 text-[0.9rem] text-[#cbd5e1]">
            Escolha uma nova palavra-passe para aceder à plataforma.
          </p>
        </header>

        <div v-if="!hasValidQueryParams" class="flex flex-col gap-4">
          <p
            class="m-0 rounded-[8px] border border-[rgba(248,113,113,0.45)] bg-[rgba(127,29,29,0.45)] px-[0.85rem] py-[0.75rem] text-[0.85rem] leading-[1.5] font-medium text-[#fecaca]"
            role="alert"
          >
            Link inválido ou incompleto. Verifique o endereço no email recebido ou peça um novo envio ao administrador.
          </p>

          <router-link
            :to="{ name: 'login' }"
            class="mt-1 flex h-[46px] items-center justify-center rounded-[8px] border-0 bg-gradient-to-r from-[#1d4ed8] to-[#2563eb] text-[0.94rem] font-semibold text-white no-underline shadow-[0_6px_16px_rgba(37,99,235,0.35)] transition-[background,box-shadow] duration-150 hover:from-[#1e40af] hover:to-[#1d4ed8]"
          >
            Voltar ao início de sessão
          </router-link>
        </div>

        <div v-else-if="submittedSuccess" class="flex flex-col gap-4">
          <div
            class="rounded-[8px] border border-[rgba(74,222,128,0.4)] bg-[rgba(20,83,45,0.45)] px-[0.95rem] py-[0.85rem] text-[#bbf7d0]"
            role="status"
          >
            <p class="m-0 text-[0.92rem] font-bold text-[#dcfce7]">
              Palavra-passe definida com sucesso!
            </p>
            <p class="mt-1 mb-0 text-[0.83rem] leading-[1.45]">
              A palavra-passe da conta (<strong class="font-semibold text-white">{{ email }}</strong>) foi definida com sucesso.
              <template v-if="isTechnician">
                Esta conta não tem acesso ao painel web.
              </template>
              <template v-else>
                A sua conta já está pronta para iniciar sessão.
              </template>
            </p>
          </div>

          <router-link
            v-if="!isTechnician"
            :to="{ name: 'login' }"
            class="mt-1 flex h-[46px] items-center justify-center rounded-[8px] border-0 bg-gradient-to-r from-[#1d4ed8] to-[#2563eb] text-[0.94rem] font-semibold text-white no-underline shadow-[0_6px_16px_rgba(37,99,235,0.35)] transition-[background,box-shadow] duration-150 hover:from-[#1e40af] hover:to-[#1d4ed8]"
          >
            Ir para o início de sessão
          </router-link>
        </div>

        <form v-else class="flex flex-col gap-[1.15rem]" @submit.prevent="handleSubmit">
          <div class="flex flex-col gap-[0.45rem]">
            <label for="reset-email" class="text-[0.85rem] font-semibold text-[#e2e8f0]">
              Email
            </label>
            <input
              id="reset-email"
              :value="email"
              type="email"
              disabled
              class="h-[46px] w-full cursor-not-allowed rounded-[8px] border border-[rgba(226,232,240,0.16)] bg-[#243247]/70 pr-[0.95rem] pl-[0.95rem] text-[0.92rem] text-[#94a3b8]"
            />
          </div>

          <div class="flex flex-col gap-[0.45rem]">
            <label for="new-password" class="text-[0.85rem] font-semibold text-[#e2e8f0]">
              Nova palavra-passe
            </label>
            <div class="relative flex items-center">
              <input
                id="new-password"
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                placeholder="Mínimo 8 caracteres"
                autocomplete="new-password"
                minlength="8"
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

          <div class="flex flex-col gap-[0.45rem]">
            <label for="confirm-password" class="text-[0.85rem] font-semibold text-[#e2e8f0]">
              Confirmar palavra-passe
            </label>
            <div class="relative flex items-center">
              <input
                id="confirm-password"
                v-model="passwordConfirmation"
                :type="showConfirmPassword ? 'text' : 'password'"
                placeholder="Repita a nova palavra-passe"
                autocomplete="new-password"
                minlength="8"
                required
                class="h-[46px] w-full rounded-[8px] border border-[rgba(226,232,240,0.22)] bg-[#243247] pr-[2.6rem] pl-[0.95rem] text-[0.92rem] text-white transition-[border-color,box-shadow] duration-150 placeholder:text-[#94a3b8] focus:border-[#60a5fa] focus:shadow-[0_0_0_3px_rgba(96,165,250,0.22)] focus:outline-none"
              />
              <button
                type="button"
                class="absolute right-3 grid cursor-pointer place-items-center border-0 bg-transparent p-1 text-[#94a3b8] hover:text-white"
                :aria-label="showConfirmPassword ? 'Ocultar palavra-passe' : 'Mostrar palavra-passe'"
                @click="showConfirmPassword = !showConfirmPassword"
              >
                <EyeOff v-if="showConfirmPassword" :size="17" />
                <Eye v-else :size="17" />
              </button>
            </div>
          </div>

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
            {{ loading ? 'A guardar...' : 'Guardar palavra-passe' }}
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
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { Eye, EyeOff } from '@lucide/vue'
import logoAeroEye from '../assets/aeroeye_logo.png'
import { setPasswordWithToken } from '../services/auth'

const route = useRoute()

const token = computed(() => String(route.query.token || '').trim())
const email = computed(() => String(route.query.email || '').trim())
const hasValidQueryParams = computed(() => Boolean(token.value && email.value))

const password = ref('')
const passwordConfirmation = ref('')
const showPassword = ref(false)
const showConfirmPassword = ref(false)
const loading = ref(false)
const submittedSuccess = ref(false)
const errorMessage = ref('')
const resetUserRole = ref(null)

const isTechnician = computed(() => resetUserRole.value === 'technician')

async function handleSubmit() {
  errorMessage.value = ''

  if (password.value.length < 8) {
    errorMessage.value = 'A palavra-passe deve ter pelo menos 8 caracteres.'
    return
  }

  if (password.value !== passwordConfirmation.value) {
    errorMessage.value = 'A confirmação da palavra-passe não coincide.'
    return
  }

  loading.value = true

  try {
    const result = await setPasswordWithToken({
      token: token.value,
      email: email.value,
      password: password.value,
      password_confirmation: passwordConfirmation.value,
    })
    resetUserRole.value = result?.role ?? result?.user?.role ?? null
    submittedSuccess.value = true
  } catch (err) {
    errorMessage.value = err?.message || 'Não foi possível definir a palavra-passe.'
  } finally {
    loading.value = false
  }
}
</script>