import { createRouter, createWebHistory } from 'vue-router'
import { getSession } from '../data/mockAuth'
import AppLayout from '../layouts/AppLayout.vue'
import DashboardView from '../views/DashboardView.vue'
import LoginView from '../views/LoginView.vue'
import MachinesView from '../views/MachinesView.vue'
import DronesView from '../views/DronesView.vue'
import AnomaliesView from '../views/AnomaliesView.vue'
import ProfileView from '../views/ProfileView.vue'
import ManagementView from '../views/Management/ManagementView.vue'
import EnterprisesView from '../views/Management/EnterprisesTab.vue'
import FactoriesView from '../views/Management/FactoriesTab.vue'
import UsersView from '../views/Management/UsersTab.vue'
import SetPasswordView from '../views/SetPasswordView.vue'

function getDefaultHomeRoute(session) {
  if (!session) return { name: 'login' }
  const role = session.user?.role
  if (role === 'technician') return { name: 'anomalies' }
  if (role === 'super_admin') return { name: 'management' }
  return { name: 'dashboard' }
}

const routes = [
  {
    path: '/',
    redirect: () => getDefaultHomeRoute(getSession()),
  },
  {
    path: '/login',
    name: 'login',
    component: LoginView,
    meta: { guestOnly: true },
  },
  {
    path: '/definir-palavra-passe',
    name: 'set-password',
    component: SetPasswordView,
    meta: { public: true },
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
        meta: { roles: ['admin', 'manager', 'operator'] },
      },
      {
        path: 'machines',
        name: 'machines',
        component: MachinesView,
        meta: { roles: ['admin', 'manager', 'operator'] },
      },
      {
        path: 'drones',
        name: 'drones',
        component: DronesView,
        meta: { roles: ['admin', 'manager', 'operator'] },
      },
      {
        path: 'anomalies',
        name: 'anomalies',
        component: AnomaliesView,
        meta: { roles: ['admin', 'manager', 'operator', 'technician'] },
      },
      {
        path: 'management',
        name: 'management',
        component: ManagementView,
        meta: { roles: ['super_admin', 'admin', 'manager'] },
      },
      {
        path: 'profile',
        name: 'profile',
        component: ProfileView,
        meta: { roles: ['super_admin', 'admin', 'manager', 'operator'] },
      },
      {
        path: 'management/enterprises',
        name: 'management-enterprises',
        component: EnterprisesView,
        meta: { roles: ['super_admin', 'admin', 'manager'] },
      },
      {
        path: 'management/factories',
        name: 'management-factories',
        component: FactoriesView,
        meta: { roles: ['admin', 'manager'] },
      },
      {
        path: 'management/users',
        name: 'management-users',
        component: UsersView,
        meta: { roles: ['super_admin', 'admin', 'manager'] },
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

  if (to.meta.requiresAuth && !session) {
    return { name: 'login' }
  }

  if (to.meta.guestOnly && session) {
    return getDefaultHomeRoute(session)
  }

  const allowedRoles = to.matched
    .map((record) => record.meta?.roles)
    .find((roles) => Array.isArray(roles) && roles.length > 0)

  if (allowedRoles) {
    const userRole = session?.user?.role
    if (!userRole || !allowedRoles.includes(userRole)) {
      return getDefaultHomeRoute(session)
    }
  }
})

export default router
