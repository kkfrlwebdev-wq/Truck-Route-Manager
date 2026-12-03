<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useDriverStore } from '@/stores/driver'
import { useI18n } from 'vue-i18n'
const driver = useDriverStore()
const selectedId = ref('')
const fieldError = ref('')
const template = reactive({ id: '', name: '', fields: [] })
const newField = reactive({ label: '', key: '', kind: 'input', type: 'number', unit: '', formula: '', required: false, defaultValue: '' })
const { t } = useI18n()
onMounted(async () => { await driver.initialize(); selectTemplate(driver.templates[0]) })
const fieldKeys = computed(() => template.fields.map((field) => field.key).join(', '))
function selectTemplate(source) { if (source) { selectedId.value = source.id; Object.assign(template, { ...source, fields: source.fields.map((field) => ({ ...field })) }) } }
function createTemplate() { Object.assign(template, { id: '', name: t('app.settings.newName'), fields: [] }); selectedId.value = '' }
function addField() {
  fieldError.value = ''
  if (!newField.label.trim()) { fieldError.value = t('app.settings.nameRequired'); return }
  if (newField.kind === 'calculated' && !newField.formula.trim()) { fieldError.value = t('app.settings.formulaRequired'); return }
  const requestedKey = newField.key.trim()
  const baseKey = /^[A-Za-z_][A-Za-z0-9_]*$/.test(requestedKey) ? requestedKey : `field_${template.fields.length + 1}`
  let key = baseKey
  let index = 2
  while (template.fields.some((field) => field.key === key)) { key = `${baseKey}_${index}`; index += 1 }
  template.fields.push({ ...newField, key })
  Object.assign(newField, { label: '', key: '', kind: 'input', type: 'number', unit: '', formula: '', required: false, defaultValue: '' })
}
async function save() { if (!template.name.trim() || !template.fields.length) return; await driver.saveTemplate({ ...template, fields: template.fields.map((field) => ({ ...field })) }); const stored = driver.templates.find((item) => item.id === template.id) || driver.templates.at(-1); selectTemplate(stored) }
</script>
<template><main-master-page><section class="settings"><aside><button type="button" @click="createTemplate">{{ $t('app.settings.new') }}</button><button v-for="item in driver.templates" :key="item.id" type="button" :class="{ active: item.id === selectedId }" @click="selectTemplate(item)">{{ item.name }}</button></aside><div class="editor"><label>{{ $t('app.settings.name') }}<input v-model="template.name" maxlength="60"></label><h2>{{ $t('app.settings.fields') }}</h2><p class="hint">{{ $t('app.settings.keys', { keys: fieldKeys || $t('app.settings.noKeys') }) }}</p><div v-for="(field, index) in template.fields" :key="field.key" class="field-row"><strong>{{ field.label }}</strong><code>{{ field.key }}</code><span>{{ field.kind === 'calculated' ? field.formula : $t('app.settings.input') }}</span><button type="button" @click="template.fields.splice(index, 1)">×</button></div><fieldset><legend>{{ $t('app.settings.addField') }}</legend><input v-model="newField.label" :placeholder="$t('app.settings.fieldName')"><input v-model="newField.key" :placeholder="$t('app.settings.fieldKey')"><select v-model="newField.kind"><option value="input">{{ $t('app.settings.inputField') }}</option><option value="calculated">{{ $t('app.settings.calculatedField') }}</option></select><input v-if="newField.kind === 'calculated'" v-model="newField.formula" placeholder="Formula: tripMileage * fuelRate / 100"><input v-else v-model="newField.defaultValue" type="number" :placeholder="$t('app.settings.default')"><input v-model="newField.unit" :placeholder="$t('app.settings.unit')"><label class="check"><input v-model="newField.required" type="checkbox"> {{ $t('app.settings.required') }}</label><button type="button" @click="addField">{{ $t('app.settings.addField') }}</button><p v-if="fieldError" class="error">{{ fieldError }}</p></fieldset><button class="save" type="button" @click="save">{{ $t('app.settings.save') }}</button></div></section></main-master-page></template>
<style scoped lang="scss">.settings{width:min(100%,1000px);display:grid;grid-template-columns:220px 1fr;gap:24px}aside{display:grid;align-content:start;gap:8px}aside button{text-align:left;background:var(--secondary-color);color:var(--text-color)}aside button.active{background:var(--primary-color);color:var(--background-color)}.editor{display:grid;gap:16px}.hint{color:var(--secondary-text-color)}.field-row{display:grid;grid-template-columns:1fr 120px 1fr 42px;align-items:center;gap:8px;padding:10px;border:1px solid var(--border-color)}.field-row button{background:var(--error-color);padding:6px}fieldset{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;padding:16px;border:1px solid var(--border-color)}.check{display:flex;align-items:center;gap:6px}.check input{width:auto}.save{justify-self:start}@media(max-width:700px){.settings{grid-template-columns:1fr}.field-row,fieldset{grid-template-columns:1fr}}</style>
