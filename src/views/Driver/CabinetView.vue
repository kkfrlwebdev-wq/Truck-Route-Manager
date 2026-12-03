<script setup>
import { computed, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useDriverStore } from '@/stores/driver'

const auth = useAuthStore()
const driver = useDriverStore()

onMounted(() => driver.initialize())

const profileName = computed(() => auth.getUser?.displayName || auth.getUser?.email || '')
const monthSheets = computed(() => {
  const now = new Date()
  return driver.sheets.filter((sheet) => {
    const date = new Date(sheet.date)
    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear()
  })
})
const totalMileage = computed(() => monthSheets.value.reduce((total, sheet) => total + Number(sheet.values?.tripMileage || 0), 0))
</script>

<template>
  <main-master-page>
    <section class="cabinet">
      <article class="profile-card">
        <img v-if="auth.getUser?.photoURL" :src="auth.getUser.photoURL" :alt="profileName" class="avatar">
        <span v-else class="avatar fallback"><font-awesome-icon :icon="['fas', 'user']" /></span>
        <div><h2>{{ profileName }}</h2><p>{{ auth.getUser?.email }}</p><small>{{ $t('app.cabinet.privateProfile') }}</small></div>
      </article>

      <section class="stats">
        <article><font-awesome-icon :icon="['fas', 'truck']" /><strong>{{ driver.vehicles.length }}</strong><span>{{ $t('app.cabinet.vehicles') }}</span></article>
        <article><font-awesome-icon :icon="['fas', 'file-lines']" /><strong>{{ monthSheets.length }}</strong><span>{{ $t('app.cabinet.sheetsThisMonth') }}</span></article>
        <article><font-awesome-icon :icon="['fas', 'road']" /><strong>{{ totalMileage }} {{ $t('app.dashboard.mileage') }}</strong><span>{{ $t('app.cabinet.distanceThisMonth') }}</span></article>
      </section>

      <section class="actions">
        <router-link :to="{ name: 'vehicles' }"><font-awesome-icon :icon="['fas', 'truck']" /><span><strong>{{ $t('app.cabinet.myVehicles') }}</strong><small>{{ $t('app.cabinet.manageVehicles') }}</small></span><font-awesome-icon :icon="['fas', 'chevron-right']" /></router-link>
        <router-link :to="{ name: 'sheets' }"><font-awesome-icon :icon="['fas', 'clock-rotate-left']" /><span><strong>{{ $t('app.cabinet.myHistory') }}</strong><small>{{ $t('app.cabinet.privateHistory') }}</small></span><font-awesome-icon :icon="['fas', 'chevron-right']" /></router-link>
        <router-link :to="{ name: 'settings' }"><font-awesome-icon :icon="['fas', 'gear']" /><span><strong>{{ $t('app.cabinet.templates') }}</strong><small>{{ $t('app.cabinet.templateHint') }}</small></span><font-awesome-icon :icon="['fas', 'chevron-right']" /></router-link>
      </section>
    </section>
  </main-master-page>
</template>

<style scoped lang="scss">
.cabinet{width:min(100%,800px);display:grid;gap:20px}.profile-card{display:flex;align-items:center;gap:18px;padding:24px;background:var(--card-background);border:1px solid var(--border-color)}.avatar{width:72px;height:72px;border-radius:50%;object-fit:cover;border:2px solid var(--primary-color)}.fallback{display:grid;place-items:center;background:rgba(0,198,215,.14);color:var(--primary-color);font-size:1.8rem}.profile-card h2{margin:0}.profile-card p,.profile-card small{margin:0;color:var(--secondary-text-color)}.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}.stats article{display:grid;gap:5px;padding:18px;background:var(--card-background);border:1px solid var(--border-color)}.stats svg{color:var(--primary-color);font-size:1.25rem}.stats strong{font-size:1.5rem}.stats span{font-size:.85rem;color:var(--secondary-text-color)}.actions{display:grid;gap:10px}.actions a{display:flex;align-items:center;gap:15px;padding:17px;text-decoration:none;color:var(--text-color);background:var(--card-background);border:1px solid var(--border-color)}.actions a>svg:first-child{width:22px;color:var(--primary-color)}.actions a>svg:last-child{margin-left:auto;color:var(--secondary-text-color)}.actions span{display:grid}.actions small{color:var(--secondary-text-color)}@media(max-width:600px){.stats{grid-template-columns:1fr}.profile-card{padding:18px}}
</style>
