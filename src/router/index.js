import { createRouter, createWebHistory} from 'vue-router'
import { getSession} from '../data/mockAuth'
import AppLayout from '../layouts/AppLayout.vue'
import DashboardView from '../views/DashboardView.vue'
import LoginView from '../views/LoginView.vue'
import MachinesView from '../views/MachinesView.vue'
import DronesView from '../views/DronesView.vue'
import AnomaliesView from '../views/AnomaliesView.vue'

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
  {
    path: '/',
    component: AppLayout,
    meta: { requiresAuth: true },
    children: [
      {
        path: 'dashboard',
        name: 'dashboard',
        component: DashboardView,
      },
      {
        path: 'machines',
        name: 'machines',
        component: MachinesView,
      },
      {
        path: 'drones',
        name: 'drones',
        component: DronesView,
      },
      {
        path: 'anomalies',
        name: 'anomalies',
        component: AnomaliesView,
      },
    ],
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