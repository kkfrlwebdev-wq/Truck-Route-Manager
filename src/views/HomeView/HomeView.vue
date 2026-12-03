<script setup>
import { computed, onMounted, watch } from 'vue'
import MainMasterPage from '@/layout/MainMasterPage.vue'
import { useAuthStore } from '@/stores/auth'
import { useDriverStore } from '@/stores/driver'
import { useI18n } from 'vue-i18n'

const auth = useAuthStore()
const driver = useDriverStore()
const { locale } = useI18n()
function loadDashboard() { if (auth.getUser) driver.initialize() }
onMounted(loadDashboard)
watch(() => auth.getUser, loadDashboard)

const monthSheets = computed(() => {
  const currentDate = new Date()
  return driver.sheets.filter((sheet) => {
    const date = new Date(sheet.date)
    return date.getMonth() === currentDate.getMonth() && date.getFullYear() === currentDate.getFullYear()
  })
})
const recentSheets = computed(() => driver.sheets.slice(0, 5))
const lastSheet = computed(() => driver.sheets[0])
const lastMileage = computed(() => driver.latestVehicleStatus?.latestMileage ?? lastSheet.value?.results?.finalMileage ?? lastSheet.value?.values?.startMileage ?? '—')
const lastFuel = computed(() => driver.latestVehicleStatus?.remainingFuel ?? lastSheet.value?.results?.remainingFuel ?? '—')
const lastDepartureDate = computed(() => {
  const date = driver.latestVehicleStatus?.lastDepartureDate ?? lastSheet.value?.date
  if (!date) return '—'
  return new Date(date).toLocaleDateString(locale.value === 'ua' ? 'uk-UA' : 'en-US', { day: '2-digit', month: 'short', year: 'numeric' })
})
</script>

<template>
  <main-master-page hide-page-title>
    <section class="dashboard">
      <header class="dashboard-head">
        <div><p class="eyebrow">{{ $t('app.dashboard.eyebrow') }}</p><h2>{{ $t('app.dashboard.title') }}</h2><p>{{ $t('app.dashboard.subtitle') }}</p></div>
        <router-link v-if="auth.getUser" :to="{ name: 'sheet' }" class="new-sheet"><font-awesome-icon :icon="['fas', 'plus']" /> {{ $t('app.dashboard.newSheet') }}</router-link>
        <router-link v-else :to="{ name: 'login' }" class="new-sheet">{{ $t('app.dashboard.signIn') }}</router-link>
      </header>

      <div v-if="auth.getUser" class="metrics">
        <article class="metric cyan"><span class="icon"><font-awesome-icon :icon="['fas', 'road']" /></span><p>{{ $t('app.dashboard.odometer') }}</p><strong>{{ lastMileage }} <b>км</b></strong><small>{{ $t('app.dashboard.lastSheet') }}</small></article>
        <article class="metric orange"><span class="icon"><font-awesome-icon :icon="['fas', 'gas-pump']" /></span><p>{{ $t('app.dashboard.fuelRemaining') }}</p><strong>{{ lastFuel }} <b>л</b></strong><small>{{ $t('app.dashboard.lastSheet') }}</small></article>
        <article class="metric cyan"><span class="icon"><font-awesome-icon :icon="['fas', 'calendar-check']" /></span><p>{{ $t('app.dashboard.lastDeparture') }}</p><strong class="date-value">{{ lastDepartureDate }}</strong><small>{{ $t('app.dashboard.lastSheet') }}</small></article>
        <article class="metric orange"><span class="icon"><font-awesome-icon :icon="['fas', 'route']" /></span><p>{{ $t('app.dashboard.sheets') }}</p><strong>{{ monthSheets.length }}</strong><small>{{ $t('app.dashboard.thisMonth') }}</small></article>
      </div>

      <div class="content-grid">
        <section class="panel activity">
          <div class="panel-head"><h3><font-awesome-icon :icon="['fas', 'clock-rotate-left']" /> {{ $t('app.dashboard.recent') }}</h3><router-link v-if="auth.getUser" :to="{ name: 'sheets' }">{{ $t('app.dashboard.allSheets') }}</router-link></div>
          <div v-if="!auth.getUser" class="empty"><font-awesome-icon :icon="['fas', 'lock']" /><p>{{ $t('app.dashboard.signInHistory') }}</p></div>
          <div v-else-if="!recentSheets.length" class="empty"><font-awesome-icon :icon="['fas', 'file-circle-plus']" /><p>{{ $t('app.dashboard.emptySheets') }}</p></div>
          <div v-else class="route-list"><div v-for="sheet in recentSheets" :key="sheet.id" class="route-row"><span class="date">{{ new Date(sheet.date).toLocaleDateString('uk-UA', { day: '2-digit', month: 'short' }) }}</span><div><strong>{{ sheet.templateName }}</strong><small>{{ $t('app.dashboard.mileage') }}: {{ sheet.values?.tripMileage ?? '—' }} км</small></div><span class="fuel">{{ sheet.results?.fuelUsed ?? '—' }} л</span></div></div>
        </section>

        <section class="panel quick"><div class="panel-head"><h3><font-awesome-icon :icon="['fas', 'bolt']" /> {{ $t('app.dashboard.quickActions') }}</h3></div><router-link :to="auth.getUser ? { name: 'sheet' } : { name: 'login' }"><span><font-awesome-icon :icon="['fas', 'calculator']" /></span> {{ $t('app.dashboard.createSheet') }} <b>→</b></router-link><router-link v-if="auth.getUser" :to="{ name: 'settings' }"><span><font-awesome-icon :icon="['fas', 'sliders']" /></span> {{ $t('app.dashboard.templates') }} <b>→</b></router-link><router-link v-if="auth.getUser" :to="{ name: 'sheets' }"><span><font-awesome-icon :icon="['fas', 'calendar-days']" /></span> {{ $t('app.dashboard.archive') }} <b>→</b></router-link></section>
      </div>
    </section>
  </main-master-page>
</template>

<style lang="scss" scoped>
:deep(.main) { display:block; width:100%; padding:34px 0 58px; }
.dashboard { width:100%; max-width:1180px; margin:0 auto; }.dashboard-head { display:flex; justify-content:space-between; align-items:end; gap:20px; margin-bottom:26px; }.eyebrow { color:var(--primary-color); font-size:.72rem; letter-spacing:.14em; font-weight:700; } h2 { margin:5px 0; font-size:2rem; } .dashboard-head > div > p:last-child { color:var(--secondary-text-color); }.new-sheet { display:inline-flex; align-items:center; gap:9px; padding:12px 16px; border-radius:6px; background:var(--primary-color); color:#061618; font-weight:700; text-decoration:none; white-space:nowrap; }
.metrics { display:grid; grid-template-columns:repeat(4, 1fr); gap:18px; margin-bottom:22px; }.metric, .panel { border:1px solid var(--border-color); border-radius:10px; background:var(--card-background); }.metric { position:relative; min-height:165px; padding:19px 20px; overflow:hidden; }.metric::after { position:absolute; content:''; right:-16px; bottom:-28px; width:92px; height:92px; border-radius:50%; opacity:.2; }.cyan::after { background:var(--primary-color); }.orange::after { background:var(--attention-color); }.icon { display:grid; place-items:center; width:40px; height:40px; border-radius:7px; }.cyan .icon { background:rgba(0,198,215,.16); color:var(--primary-color); }.orange .icon { background:rgba(255,184,0,.16); color:var(--attention-color); }.metric p { margin:16px 0 6px; color:var(--secondary-text-color); font-size:.84rem; }.metric strong { display:block; font-size:1.65rem; line-height:1.2; }.metric strong.date-value { font-size:1.13rem; }.metric b { font-size:.82rem; font-weight:400; color:var(--secondary-text-color); }.metric small { color:var(--secondary-text-color); font-size:.72rem; }
.content-grid { display:grid; grid-template-columns:1.45fr .8fr; gap:22px; }.panel { padding:22px; }.panel-head { display:flex; justify-content:space-between; align-items:center; margin-bottom:18px; }.panel h3 { margin:0; font-size:1.05rem; }.panel h3 svg { margin-right:8px; color:var(--primary-color); }.panel-head a { color:var(--primary-color); font-size:.82rem; text-decoration:none; }.route-list { display:grid; }.route-row { display:grid; grid-template-columns:75px 1fr auto; align-items:center; gap:15px; padding:13px 0; border-top:1px solid var(--border-color); }.date { color:var(--primary-color); font-size:.82rem; }.route-row strong, .route-row small { display:block; }.route-row small { color:var(--secondary-text-color); font-size:.78rem; margin-top:3px; }.fuel { padding:5px 8px; border-radius:4px; background:rgba(0,198,215,.12); color:var(--primary-color); font-size:.82rem; }.empty { min-height:155px; display:grid; place-content:center; justify-items:center; gap:12px; color:var(--secondary-text-color); text-align:center; }.empty svg { color:var(--primary-color); font-size:1.8rem; }.empty p { max-width:260px; line-height:1.5; }.quick { display:grid; align-content:start; padding-bottom:13px; }.quick a { display:grid; grid-template-columns:38px 1fr auto; align-items:center; gap:9px; padding:13px 0; border-top:1px solid var(--border-color); color:var(--text-color); font-size:.88rem; text-decoration:none; }.quick a:hover { color:var(--primary-color); }.quick a span { display:grid; place-items:center; width:31px; height:31px; border-radius:5px; background:rgba(0,198,215,.13); color:var(--primary-color); }.quick b { color:var(--primary-color); }
@media(max-width:900px) { .metrics { grid-template-columns:repeat(2, 1fr); }.content-grid { grid-template-columns:1fr; } }.dashboard-head { align-items:start; } @media(max-width:550px) { .dashboard-head { flex-direction:column; }.metrics { grid-template-columns:1fr; }.new-sheet { width:100%; justify-content:center; }.route-row { grid-template-columns:60px 1fr; }.fuel { grid-column:2; justify-self:start; } }
</style>
