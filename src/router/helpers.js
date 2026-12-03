import { useAuthStore } from '@/stores/auth'

export async function isAuthenticated() {
  const authStore = useAuthStore()
  await authStore.checkSession()
  return !!authStore.getUser
}

export function isRouteAvailable(routeItem){ 
  const authenticated = !!useAuthStore().getUser
  if (routeItem.meta?.guestOnly) return !authenticated
  return !routeItem.meta?.requireAuth || authenticated
}


