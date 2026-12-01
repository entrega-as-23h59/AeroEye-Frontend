<template>
  <main class="login-layout">
    <section class="brand-panel">
      <div class="brand-logo">
        <span class="logo-mark" aria-hidden="true"></span>
        <span class="logo-text">AeroEye</span>
      </div>

      <div class="hero-copy">
        <p class="eyebrow">MONITORIZAÇÃO INDUSTRIAL</p>
        <h1>Uma visão clara de todas as suas fábricas.</h1>
        <p class="description">
          Máquinas, drones e anomalias reunidos numa plataforma segura.
        </p>
      </div>

      <div class="bars-decoration" aria-hidden="true">
        <span class="bar b1"></span>
        <span class="bar b2"></span>
        <span class="bar b3"></span>
        <span class="bar b4"></span>
        <span class="bar b5"></span>
      </div>
    </section>

    <section class="form-panel">
      <div class="form-container">
        <header class="form-header">
          <h2>Bem-vindo de volta</h2>
          <p>Inicie sessão para aceder às suas operações.</p>
        </header>

        <form class="login-form" @submit.prevent="handleSubmit">
          <div class="field">
            <label for="email">Email</label>
            <input
              id="email"
              v-model="email"
              type="email"
              placeholder="example@mail.pt"
              autocomplete="email"
              required
            />
          </div>

          <div class="field">
            <label for="password">Palavra-passe</label>
            <div class="password-wrapper">
              <input
                id="password"
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                placeholder="A sua palavra-passe"
                autocomplete="current-password"
                required
              />
              <button
                type="button"
                class="toggle-password"
                :aria-label="showPassword ? 'Ocultar palavra-passe' : 'Mostrar palavra-passe'"
                @click="showPassword = !showPassword"
              >
                <EyeOff v-if="showPassword" :size="17" />
                <Eye v-else :size="17" />
              </button>
            </div>
          </div>

          <label class="remember-row">
            <input v-model="remember" type="checkbox" />
            <span>Lembrar-me</span>
          </label>

          <p v-if="errorMessage" class="error-message" role="alert">
            {{ errorMessage }}
          </p>

          <button type="submit" class="submit-btn" :disabled="loading">
            {{ loading ? 'A entrar...' : 'Entrar na plataforma' }}
          </button>
        </form>

        <p class="access-note">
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

<style scoped>
.login-layout {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100dvh;
  overflow: hidden;
  display: grid;
  grid-template-columns: 1fr 1fr;
  font-family: 'Inter', system-ui, -apple-system, BlinkMacSystemFont, sans-serif;
}

.login-layout,
.login-layout * {
  box-sizing: border-box;
}

.brand-panel,
.form-panel {
  height: 100%;
  min-height: 0;
}

.brand-panel {
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 3rem 4rem 0;
  background: radial-gradient(circle at 80% 45%, #12365c 0%, #091c34 55%, #061426 100%);
  color: #ffffff;
}

.brand-logo {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.logo-mark {
  width: 30px;
  height: 30px;
  border-radius: 7px;
  background: linear-gradient(135deg, #60a5fa 0%, #2563eb 100%);
  transform: rotate(-10deg);
  box-shadow: 0 6px 16px rgba(37, 99, 235, 0.35);
}

.logo-text {
  font-size: 1.45rem;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.hero-copy {
  max-width: 440px;
  margin-top: -1rem;
}

.eyebrow {
  margin: 0 0 1rem;
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.14em;
  color: #60a5fa;
  text-transform: uppercase;
}

.hero-copy h1 {
  margin: 0 0 1.15rem;
  font-size: clamp(2rem, 3vw, 2.75rem);
  font-weight: 700;
  line-height: 1.15;
  letter-spacing: -0.025em;
  color: #f8fafc;
}

.description {
  margin: 0;
  font-size: 0.98rem;
  line-height: 1.6;
  color: #94a3b8;
}

.bars-decoration {
  display: flex;
  align-items: flex-end;
  gap: 1.1rem;
  height: 155px;
  margin-top: 2.5rem;
}

.bar {
  width: 68px;
  border-radius: 4px 4px 0 0;
  background: linear-gradient(180deg, rgba(56, 118, 179, 0.42) 0%, rgba(15, 42, 74, 0.15) 100%);
}

.b1 { height: 52px; }
.b2 { height: 132px; }
.b3 { height: 84px; }
.b4 { height: 150px; }
.b5 { height: 108px; }

.form-panel {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2.5rem;
  background: #f8fafc;
  color: #0f172a;
}

.form-container {
  width: 100%;
  max-width: 410px;
}

.form-header h2 {
  margin: 0;
  font-size: 1.85rem;
  font-weight: 700;
  letter-spacing: -0.025em;
  color: #0f172a;
}

.form-header p {
  margin: 0.45rem 0 2rem;
  font-size: 0.92rem;
  color: #64748b;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}

.field label {
  font-size: 0.85rem;
  font-weight: 600;
  color: #334155;
}

.password-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

input[type='email'],
input[type='password'],
input[type='text'] {
  width: 100%;
  height: 46px;
  padding: 0 2.6rem 0 0.95rem;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  background: #ffffff;
  color: #0f172a;
  font-size: 0.92rem;
  transition: border-color 0.15s, box-shadow 0.15s;
}

input[type='email'] {
  padding-right: 0.95rem;
}

input::placeholder {
  color: #94a3b8;
}

input:focus {
  outline: none;
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12);
}

.toggle-password {
  position: absolute;
  right: 0.75rem;
  background: transparent;
  border: none;
  color: #94a3b8;
  cursor: pointer;
  display: grid;
  place-items: center;
  padding: 0.25rem;
}

.toggle-password:hover {
  color: #475569;
}

.remember-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.85rem;
  color: #475569;
  cursor: pointer;
  user-select: none;
}

.remember-row input[type='checkbox'] {
  width: 15px;
  height: 15px;
  accent-color: #1d64d8;
  cursor: pointer;
}

.error-message {
  margin: 0;
  padding: 0.65rem 0.85rem;
  border-radius: 8px;
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #b91c1c;
  font-size: 0.85rem;
}

.submit-btn {
  margin-top: 0.25rem;
  height: 46px;
  border: none;
  border-radius: 8px;
  background: #1d64d8;
  color: #ffffff;
  font-size: 0.94rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s;
}

.submit-btn:hover:not(:disabled) {
  background: #1752b4;
}

.submit-btn:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.access-note {
  margin: 1.5rem 0 0;
  text-align: center;
  font-size: 0.78rem;
  color: #94a3b8;
}

@media (max-width: 900px) {
  .login-layout {
    grid-template-columns: 1fr;
  }

  .brand-panel {
    display: none;
  }
}
</style>