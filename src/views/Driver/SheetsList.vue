<script setup>
import { computed, onMounted, ref } from 'vue'
import { useDriverStore } from '@/stores/driver'
const driver = useDriverStore()
const from = ref('')
const to = ref('')
onMounted(() => driver.initialize())
const sheets = computed(() => driver.sheets.filter((sheet) => (!from.value || sheet.date >= from.value) && (!to.value || sheet.date <= to.value)))
const totalDistance = computed(() => sheets.value.reduce((total, sheet) => total + Number(sheet.values?.tripMileage || 0), 0))
const totalFuel = computed(() => sheets.value.reduce((total, sheet) => total + Number(sheet.results?.fuelUsed || 0), 0))
</script>

<template>
  <main-master-page>
    <section class="page">
      <div class="filters"><label>{{ $t('app.list.from') }}<input v-model="from" type="date"></label><label>{{ $t('app.list.to') }}<input v-model="to" type="date"></label></div>
      <p class="summary">{{ sheets.length }} {{ $t('app.list.sheets') }} · {{ totalDistance }} км · {{ totalFuel.toFixed(2) }} л</p>
      <p v-if="!sheets.length">{{ $t('app.list.empty') }}</p>
      <router-link v-for="sheet in sheets" :key="sheet.id" :to="{ name: 'sheet-details', params: { id: sheet.id } }" class="sheet">
        <strong>{{ new Date(sheet.date).toLocaleDateString('uk-UA') }}</strong><span>{{ sheet.templateName }}</span>
        <span>{{ $t('app.list.mileage') }}: {{ sheet.values?.tripMileage ?? '—' }} км</span><span>{{ $t('app.list.fuel') }}: {{ sheet.results?.fuelUsed ?? '—' }} л</span><b>{{ $t('app.list.details') }}</b>
      </router-link>
    </section>
  </main-master-page>
</template>

<style scoped lang="scss">.page { width: min(100%, 900px); }.filters { display:flex; gap:16px; margin-bottom:16px; } label { flex:1; }.summary { margin-bottom:16px; color:var(--secondary-text-color); }.sheet { display:grid; grid-template-columns: 140px 1fr auto auto auto; gap:12px; padding:16px; margin-bottom:8px; background:var(--card-background); border:1px solid var(--border-color); color:var(--text-color); text-decoration:none; transition:border-color .2s, transform .2s; }.sheet:hover { border-color:var(--primary-color); transform:translateX(3px); }.sheet b { color:var(--primary-color); font-size:.82rem; } @media(max-width:600px){.sheet{grid-template-columns:1fr}.filters{flex-direction:column;}}</style>
