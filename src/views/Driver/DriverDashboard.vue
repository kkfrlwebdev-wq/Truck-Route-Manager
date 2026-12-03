<script setup>
import { computed, onMounted } from 'vue'
import { useDriverStore } from '@/stores/driver'

const driver = useDriverStore()
onMounted(() => driver.initialize())
const currentMonthSheets = computed(() => {
  const month = new Date().getMonth()
  return driver.sheets.filter((sheet) => new Date(sheet.date).getMonth() === month)
})
const distance = computed(() => currentMonthSheets.value.reduce((sum, sheet) => sum + Number(sheet.values?.tripMileage || 0), 0))
</script>

<template>
  <main-master-page>
    <section class="dashboard">
      <div class="hero">
        <h2>Мій кабінет</h2>
        <p>Створюйте листи за власними шаблонами та зберігайте всю історію рейсів.</p>
        <router-link class="button" :to="{ name: 'sheet' }">Новий маршрутний лист</router-link>
      </div>
      <div class="stats">
        <article><strong>{{ currentMonthSheets.length }}</strong><span>листів цього місяця</span></article>
        <article><strong>{{ distance }}</strong><span>км цього місяця</span></article>
        <article><strong>{{ driver.templates.length }}</strong><span>активних шаблонів</span></article>
      </div>
      <section class="recent">
        <h3>Останні маршрутні листи</h3>
        <p v-if="!driver.sheets.length">Ще немає збережених маршрутних листів.</p>
        <ul v-else>
          <li v-for="sheet in driver.sheets.slice(0, 5)" :key="sheet.id">
            <span>{{ new Date(sheet.date).toLocaleDateString('uk-UA') }}</span>
            <span>{{ sheet.templateName }}</span>
            <strong>{{ sheet.results?.fuelUsed ?? '—' }} л</strong>
          </li>
        </ul>
        <router-link :to="{ name: 'sheets' }">Переглянути всі листи</router-link>
      </section>
    </section>
  </main-master-page>
</template>

<style scoped lang="scss">
.dashboard { width: min(100%, 900px); display: grid; gap: 24px; }
.hero, .recent, article { padding: 24px; border: 1px solid var(--border-color); border-radius: 10px; background: var(--card-background); }
.hero { display: grid; gap: 12px; } .hero .button { width: fit-content; text-decoration: none; }
.stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; } article { display: grid; gap: 4px; } article strong { font-size: 2rem; color: var(--primary-color); } article span { color: var(--secondary-text-color); }
ul { list-style: none; display: grid; gap: 10px; margin: 16px 0; } li { display: grid; grid-template-columns: 130px 1fr auto; gap: 10px; }
@media (max-width: 600px) { .stats { grid-template-columns: 1fr; } li { grid-template-columns: 1fr; } }
</style>
