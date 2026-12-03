<script setup>
import { computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useDriverStore } from '@/stores/driver'

const route = useRoute()
const router = useRouter()
const driver = useDriverStore()
onMounted(() => driver.initialize())
const sheet = computed(() => driver.sheets.find((item) => item.id === route.params.id))
const canDelete = computed(() => driver.canDeleteSheet(sheet.value))
const inputFields = computed(() => sheet.value?.templateSnapshot?.fields?.filter((field) => field.kind === 'input') || [])
const resultFields = computed(() => sheet.value?.templateSnapshot?.fields?.filter((field) => field.kind === 'calculated') || [])
function value(field, source) { return source?.[field.key] ?? '—' }
async function remove() {
  if (!sheet.value || !canDelete.value || !window.confirm('Видалити маршрутний лист? Цю дію неможливо скасувати.')) return
  await driver.deleteSheet(sheet.value.id)
  router.push({ name: 'sheets' })
}
</script>

<template>
  <main-master-page hide-page-title>
    <section class="details">
      <router-link class="back" :to="{ name: 'sheets' }">{{ $t('app.details.back') }}</router-link>
      <p v-if="!sheet">{{ $t('app.details.missing') }}</p>
      <template v-else>
        <header>
          <div><p class="eyebrow">{{ $t('app.details.eyebrow') }}</p><h2>{{ sheet.templateName }}</h2><p>{{ new Date(sheet.date).toLocaleDateString($i18n.locale === 'ua' ? 'uk-UA' : 'en-US', { day: '2-digit', month: 'long', year: 'numeric' }) }}</p></div>
          <div class="header-actions">
            <button type="button" class="delete" @click="remove"><font-awesome-icon :icon="['fas', 'trash']" /> {{ $t('app.details.delete') }}</button>
            <span class="sheet-id">№ {{ sheet.id.slice(0, 7) }}</span>
          </div>
        </header>
        <section class="card"><h3><font-awesome-icon :icon="['fas', 'pen-to-square']" /> {{ $t('app.details.input') }}</h3><dl><div v-for="field in inputFields" :key="field.key"><dt>{{ field.label }}</dt><dd>{{ value(field, sheet.values) }} <small>{{ field.unit }}</small></dd></div></dl></section>
        <section v-if="sheet.values?.hasRefueling" class="card refueling"><h3><font-awesome-icon :icon="['fas', 'gas-pump']" /> {{ $t('app.details.refueling') }}</h3><strong>{{ sheet.values.refueledFuel }} <small>л</small></strong></section>
        <section class="card results"><h3><font-awesome-icon :icon="['fas', 'calculator']" /> {{ $t('app.details.result') }}</h3><dl><div v-for="field in resultFields" :key="field.key"><dt>{{ field.label }}</dt><dd>{{ value(field, sheet.results) }} <small>{{ field.unit }}</small></dd></div></dl></section>
      </template>
    </section>
  </main-master-page>
</template>

<style scoped lang="scss">
.details{width:min(100%,850px)}.back{display:inline-block;margin-bottom:24px;color:var(--primary-color);text-decoration:none}.details header{display:flex;justify-content:space-between;gap:20px;align-items:start;margin-bottom:20px}.header-actions{display:flex;align-items:center;gap:8px}.delete{padding:7px 10px;background:transparent;border:1px solid var(--error-color);color:var(--error-color);font-size:.82rem}.eyebrow{color:var(--primary-color);font-size:.72rem;font-weight:700;letter-spacing:.13em}.details h2{margin:6px 0;font-size:2rem}.details header p:last-child{color:var(--secondary-text-color)}.sheet-id{padding:6px 9px;border-radius:4px;background:var(--secondary-color);color:var(--secondary-text-color);font-size:.78rem}.card{margin-top:16px;padding:22px;border:1px solid var(--border-color);border-radius:9px;background:var(--card-background)}.card h3{margin:0 0 18px;font-size:1.05rem}.card h3 svg{margin-right:8px;color:var(--primary-color)}dl{display:grid;grid-template-columns:repeat(2,1fr);gap:1px;background:var(--border-color);border:1px solid var(--border-color)}dl div{padding:14px;background:var(--card-background)}dt{margin-bottom:7px;color:var(--secondary-text-color);font-size:.82rem}dd{font-size:1.2rem;font-weight:700}dd small,.refueling small{color:var(--secondary-text-color);font-size:.78rem;font-weight:400}.results{border-color:rgba(0,198,215,.45)}.results dd,.refueling strong{color:var(--primary-color)}@media(max-width:600px){.details header{flex-direction:column}.header-actions{width:100%;justify-content:space-between}.card{padding:16px}dl{grid-template-columns:1fr}}
</style>
