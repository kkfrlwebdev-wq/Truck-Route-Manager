<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { defaultTemplates, useDriverStore } from '@/stores/driver'
import { useLocales } from '@/modulesHelpers/i18n.js'

const driver = useDriverStore()
const { t } = useI18n()
const { locale, setLocale } = useLocales()
const template = reactive({ id: '', presetId: '', name: '', fields: [] })
const presetId = ref('')
const fieldError = ref('')
const saved = ref(false)
const newField = reactive({ label: '', key: '', kind: 'input', type: 'number', unit: '', formula: '', required: false, defaultValue: '' })
const fieldKeys = computed(() => template.fields.map((field) => field.key).join(', '))
const presetOptions = computed(() => [...defaultTemplates, { id: 'custom', name: t('app.settings.customPreset') }])

function loadTemplate() {
  const source = driver.templates[0]
  if (!source) return
  Object.assign(template, { ...source, fields: source.fields.map((field) => ({ ...field })) })
  presetId.value = source.presetId || source.id || ''
}
onMounted(async () => { await driver.initialize(); loadTemplate() })
watch(() => driver.selectedVehicleId, loadTemplate)
watch(() => driver.templates, loadTemplate)

function applyPreset() {
  if (presetId.value === 'custom') {
    Object.assign(template, { id: template.id, presetId: 'custom', name: t('app.settings.customName'), fields: [] })
    return
  }
  const preset = defaultTemplates.find((item) => item.id === presetId.value)
  if (!preset) return
  Object.assign(template, { id: template.id, presetId: preset.id, name: preset.name, fields: preset.fields.map((field) => ({ ...field })) })
}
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
async function save() {
  if (!template.name.trim() || !template.fields.length) return
  await driver.saveTemplate({ ...template, fields: template.fields.map((field) => ({ ...field })) })
  saved.value = true
  window.setTimeout(() => { saved.value = false }, 2600)
}
</script>

<template>
  <main-master-page>
    <section class="settings">
      <section class="language-settings"><h2>{{ $t('app.settings.language') }}</h2><select :value="locale" @change="setLocale($event.target.value)"><option value="ua">Українська</option><option value="en">English</option></select></section>
      <router-link class="vehicles-link" :to="{ name: 'vehicles' }"><font-awesome-icon :icon="['fas', 'truck']" /> {{ $t('app.settings.vehicles') }}</router-link>
      <p class="hint">Шаблон належить обраному авто. Для кожного авто доступний один шаблон.</p>
      <div v-if="template.id" class="editor">
        <label>{{ $t('app.settings.preset') }}<select v-model="presetId" @change="applyPreset"><option v-for="preset in presetOptions" :key="preset.id" :value="preset.id">{{ preset.name }}</option></select></label>
        <p class="hint">{{ $t('app.settings.presetHint') }}</p>
        <label>{{ $t('app.settings.name') }}<input v-model="template.name" maxlength="60"></label>
        <h2>{{ $t('app.settings.fields') }}</h2>
        <p class="hint">{{ $t('app.settings.keys', { keys: fieldKeys || $t('app.settings.noKeys') }) }}</p>
        <div v-for="(field, index) in template.fields" :key="field.key" class="field-row"><strong>{{ field.label }}</strong><code>{{ field.key }}</code><span>{{ field.kind === 'calculated' ? field.formula : $t('app.settings.input') }}</span><button type="button" @click="template.fields.splice(index, 1)">×</button></div>
        <fieldset>
          <legend>{{ $t('app.settings.addField') }}</legend>
          <input v-model="newField.label" :placeholder="$t('app.settings.fieldName')"><input v-model="newField.key" :placeholder="$t('app.settings.fieldKey')">
          <select v-model="newField.kind"><option value="input">{{ $t('app.settings.inputField') }}</option><option value="calculated">{{ $t('app.settings.calculatedField') }}</option></select>
          <input v-if="newField.kind === 'calculated'" v-model="newField.formula" placeholder="Formula: tripMileage * fuelRate / 100"><input v-else v-model="newField.defaultValue" type="number" :placeholder="$t('app.settings.default')"><input v-model="newField.unit" :placeholder="$t('app.settings.unit')"><label class="check"><input v-model="newField.required" type="checkbox"> {{ $t('app.settings.required') }}</label><button type="button" @click="addField">{{ $t('app.settings.addField') }}</button><p v-if="fieldError" class="error">{{ fieldError }}</p>
        </fieldset>
        <button class="save" type="button" @click="save">{{ $t('app.settings.save') }}</button>
      </div>
      <Transition name="popup"><div v-if="saved" class="saved-popup" role="status"><font-awesome-icon :icon="['fas', 'circle-check']" /> {{ $t('app.settings.saved') }}</div></Transition>
    </section>
  </main-master-page>
</template>

<style scoped lang="scss">
.settings{width:min(100%,850px);display:grid;gap:16px}.language-settings{display:grid;gap:4px;width:min(100%,320px)}.language-settings h2{margin:0;font-size:1.05rem}.vehicles-link{justify-self:start;padding:10px 14px;background:var(--secondary-color);color:var(--text-color);text-decoration:none;border:1px solid var(--border-color);border-radius:4px}.vehicles-link svg{margin-right:7px;color:var(--primary-color)}.hint{color:var(--secondary-text-color)}.editor{display:grid;gap:16px}.field-row{display:grid;grid-template-columns:1fr 130px 1fr 42px;align-items:center;gap:8px;padding:10px;border:1px solid var(--border-color)}.field-row button{background:var(--error-color);padding:6px}fieldset{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;padding:16px;border:1px solid var(--border-color)}.check{display:flex;align-items:center;gap:6px}.check input{width:auto}.save{justify-self:start}.saved-popup{position:fixed;z-index:150;right:20px;bottom:100px;display:flex;align-items:center;gap:9px;padding:14px 18px;border:1px solid var(--primary-color);border-radius:10px;background:var(--card-background);box-shadow:0 12px 30px var(--shadow-color);color:var(--primary-color);font-weight:600}.popup-enter-active,.popup-leave-active{transition:all .25s ease}.popup-enter-from,.popup-leave-to{opacity:0;transform:translateY(12px)}@media(max-width:700px){.field-row,fieldset{grid-template-columns:1fr}.saved-popup{right:16px;bottom:92px;left:16px;justify-content:center}}
</style>
