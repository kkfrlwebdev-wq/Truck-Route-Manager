<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useDriverStore } from '@/stores/driver'
import { calculateFields } from '@/utils/formulas'
import { useI18n } from 'vue-i18n'

const driver = useDriverStore()
const templateId = ref('')
const values = reactive({})
const sheetDate = ref(new Date().toISOString().slice(0, 10))
const hasRefueling = ref(false)
const formError = ref('')
const saved = ref(false)
const showResults = ref(false)
const savedResults = ref(null)
const { t } = useI18n()

onMounted(async () => { await driver.initialize(); templateId.value = driver.templates[0]?.id || '' })
const template = computed(() => driver.templates.find((item) => item.id === templateId.value))
const inputFields = computed(() => template.value?.fields.filter((field) => field.kind === 'input') || [])
const calculationValues = computed(() => ({ ...values, refueledFuel: hasRefueling.value ? Number(values.refueledFuel || 0) : 0 }))
const results = computed(() => template.value ? calculateFields(template.value.fields, calculationValues.value) : {})

watch(templateId, () => {
  Object.keys(values).forEach((key) => delete values[key])
  if (!template.value) return
  const latest = driver.sheets.find((sheet) => sheet.templateId === templateId.value)
  for (const field of inputFields.value) {
    const lastCalculatedValue = field.key === 'startMileage' ? driver.latestVehicleStatus?.latestMileage ?? latest?.results?.finalMileage : field.key === 'startFuel' ? driver.latestVehicleStatus?.remainingFuel ?? latest?.results?.remainingFuel : undefined
    values[field.key] = lastCalculatedValue ?? latest?.values?.[field.key] ?? field.defaultValue ?? ''
  }
  hasRefueling.value = latest?.values?.hasRefueling ?? false
  values.refueledFuel = latest?.values?.refueledFuel ?? ''
})

async function save() {
  formError.value = ''; saved.value = false
  const missing = inputFields.value.find((field) => field.required && (values[field.key] === '' || values[field.key] === undefined))
  if (missing) { formError.value = t('app.sheet.required', { field: missing.label }); return }
  try {
    const storedValues = { ...calculationValues.value, hasRefueling: hasRefueling.value }
    const calculated = calculateFields(template.value.fields, storedValues)
    const incomplete = template.value.fields.find((field) => field.kind === 'calculated' && !Number.isFinite(calculated[field.key]))
    if (incomplete) throw new Error(t('app.sheet.formulaError', { field: incomplete.label }))
    await driver.saveSheet({ date: sheetDate.value, templateId: template.value.id, templateName: template.value.name, values: storedValues, results: Object.fromEntries(template.value.fields.filter((field) => field.kind === 'calculated').map((field) => [field.key, calculated[field.key]])), templateSnapshot: { ...template.value, fields: template.value.fields.map((field) => ({ ...field })) } })
    for (const field of inputFields.value) if (!field.carryForward) values[field.key] = ''
    if (calculated.finalMileage !== undefined) values.startMileage = calculated.finalMileage
    if (calculated.remainingFuel !== undefined) values.startFuel = calculated.remainingFuel
    hasRefueling.value = false
    values.refueledFuel = ''
    sheetDate.value = new Date().toISOString().slice(0, 10)
    showResults.value = false
    savedResults.value = calculated
    saved.value = true
  } catch (error) { formError.value = error.message || t('app.sheet.saveError') }
}
</script>

<template>
  <main-master-page>
    <section class="sheet-form">
      <p v-if="!template">{{ $t('app.sheet.noTemplate') }}</p>
      <form v-else @submit.prevent="save">
        <div class="sheet-head"><h2>{{ template.name }}</h2><label>{{ $t('app.sheet.departureDate') }}<input v-model="sheetDate" type="date" required></label></div>
        <div class="fields"><label v-for="field in inputFields" :key="field.key">{{ field.label }} {{ field.unit ? `(${field.unit})` : '' }}<input v-model="values[field.key]" :type="field.type || 'text'" :required="field.required" step="any" @input="showResults = true; saved = false"></label></div>
        <div class="refueling"><label class="check"><input v-model="hasRefueling" type="checkbox" @change="showResults = true; saved = false"> {{ $t('app.sheet.refueled') }}</label><label v-if="hasRefueling">{{ $t('app.sheet.refueledAmount') }}<input v-model="values.refueledFuel" type="number" min="0" step="any" required @input="showResults = true; saved = false"></label></div>
        <section v-if="showResults || savedResults" class="results"><h2>{{ $t('app.sheet.result') }}</h2><p v-for="field in template.fields.filter((item) => item.kind === 'calculated')" :key="field.key">{{ field.label }}: <strong>{{ (showResults ? results : savedResults)[field.key] ?? '—' }} {{ field.unit }}</strong></p></section>
        <p v-if="formError" class="error">{{ formError }}</p><p v-if="saved" class="success">{{ $t('app.sheet.saved') }}</p><button type="submit">{{ $t('app.sheet.save') }}</button>
      </form>
    </section>
  </main-master-page>
</template>

<style scoped lang="scss">
.sheet-form{width:min(100%,800px);display:grid;gap:24px}.sheet-form form{display:grid;gap:20px}.sheet-head{display:grid;grid-template-columns:1fr minmax(210px,240px);align-items:end;gap:20px}.sheet-head h2{margin:0}.sheet-head label{width:100%}.fields{display:grid;grid-template-columns:repeat(2,1fr);gap:16px}.refueling{display:grid;gap:12px;margin:0 0 4px;padding:16px;border:1px solid var(--border-color);background:var(--card-background)}.check{display:flex;align-items:center;gap:9px;font-weight:600}.check input{width:auto;margin:0}.results{padding:20px;margin:4px 0;background:var(--card-background);border:1px solid var(--border-color)}@media(max-width:600px){.sheet-head,.fields{grid-template-columns:1fr}.sheet-head{gap:16px}}
</style>
