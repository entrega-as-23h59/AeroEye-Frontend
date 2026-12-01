import { createRouter, createWebHistory, useRouter } from 'vue-router'
import { getSession, logout } from '../data/mockAuth'
import LoginView from '../views/LoginView.vue'

// Vista temporária simples para testar o pós-login e o logout antes do Dashboard real
const PlaceholderDashboard = {
  setup() {
    const router = useRouter()
    const session = getSession()

    function handleLogout() {
      logout()
      router.push({ name: 'login' })
    }

    return {
      session,
      handleLogout,
    }
  },
}

const routes = [
  {
    path: '/',
    redirect: () => (getSession() ? { name: 'dashboard' } : { name: 'login' }),
  },
  {
    path: '/login',
    name: 'login',
    component: LoginView,
    meta: { guestOnly: true },
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach((to) => {
  const session = getSession()

  // Se entrar numa rota que precise de autenticação e não tiver sessão, redireciona para login.
  if (to.meta.requiresAuth && !session) {
    return { name: 'login' }
  }

  // Se tentar ir ao login mas já tiver sessão, redireciona para a dashboard.
  if (to.meta.guestOnly && session) {
    return { name: 'dashboard' }
  }
})

export default router