import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/views/HomeView/HomeView.vue'
import LoginPage from '@/views/LoginPage.vue'
import RouteSheetForm from '@/views/RouteSheetForm.vue'
import SheetsList from '@/views/Driver/SheetsList.vue'
import TemplateSettings from '@/views/Driver/TemplateSettings.vue'
import SheetDetails from '@/views/Driver/SheetDetails.vue'
import VehiclesPage from '@/views/Driver/VehiclesPage.vue'
import CabinetView from '@/views/Driver/CabinetView.vue'
import AboutView from '@/views/AboutView.vue'

import { isAuthenticated, isRouteAvailable } from './helpers'
import { useDriverStore } from '@/stores/driver'

export const routes = [
  {
    path: '/',
    name: 'home',
    meta: {
      requireAuth: false,
      useInMenu: true
    },
    component: HomeView
  },
  {
    path: '/about',
    name: 'about',
    meta: { requireAuth: false, guestOnly: true, useInMenu: true },
    component: AboutView
  },
  {
    path: '/cabinet',
    name: 'cabinet',
    meta: { requireAuth: true, useInMenu: true },
    component: CabinetView
  },
   {
    path: '/sheet',
    name: 'sheet',
    meta: {
      requireAuth:  true,
      useInMenu: true
    },
    component:RouteSheetForm
    },
  {
    path: '/sheets',
    name: 'sheets',
    meta: { requireAuth: true, useInMenu: true },
    component: SheetsList
  },
  {
    path: '/sheets/:id',
    name: 'sheet-details',
    meta: { requireAuth: true, useInMenu: false },
    component: SheetDetails
  },
  {
    path: '/settings',
    name: 'settings',
    meta: { requireAuth: true, useInMenu: true },
    component: TemplateSettings
  },
  { path: '/vehicles', name: 'vehicles', meta: { requireAuth: true, useInMenu: false }, component: VehiclesPage },
  {
    path: '/login',
    name: 'login',
    meta: {
      requireAuth: false,
      useInMenu: false
    },
    component: LoginPage
  },
 {
    path: '/:path(.*)*',
    name: 'page-not-found',
    meta: {
      requireAuth: false
    },
    component: () => import('../views/PageNotFound.vue')
  }
 

]

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

router.beforeEach(async (to) => {
  const authenticated = await isAuthenticated()
  if (to.meta?.guestOnly && authenticated) return { name: 'home' }
  if (to.meta?.requireAuth) {
    if (!authenticated)
      return {
        name: 'login'
      }
    if (!isRouteAvailable(to)) {
      return {
        name: 'page-not-found'
      }
    }
  }
  if (authenticated) {
    const driver = useDriverStore()
    await driver.initialize()
    const hasVehicle = driver.vehicles.some((vehicle) => vehicle.plate)
    if (!hasVehicle && to.name !== 'vehicles') return { name: 'vehicles' }
  }
})

export default router
