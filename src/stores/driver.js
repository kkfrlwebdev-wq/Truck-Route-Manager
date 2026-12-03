import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { addDoc, collection, doc, getDocs, setDoc } from 'firebase/firestore/lite'
import firebaseDB from '@/firebase-config'
import { useAuthStore } from './auth'

const defaultTemplates = [
  {
    id: 'engine-hours', name: 'Мотогодини', fields: [
      { key: 'startMileage', label: 'Пробіг авто при виїзді', type: 'number', kind: 'input', required: true, carryForward: true, unit: 'км' },
      { key: 'startFuel', label: 'Кількість палива при виїзді', type: 'number', kind: 'input', required: true, carryForward: true, unit: 'л' },
      { key: 'tripMileage', label: 'Пробіг', type: 'number', kind: 'input', required: true, unit: 'км' },
      { key: 'fuelRate', label: 'Розхід на 100 км', type: 'number', kind: 'input', required: true, defaultValue: 0, carryForward: true, unit: 'л' },
      { key: 'engineHours', label: 'Відпрацьовано м.г.', type: 'number', kind: 'input', required: true, unit: 'м.г.' },
      { key: 'engineHourRate', label: 'Розхід на 1 м.г.', type: 'number', kind: 'input', required: true, defaultValue: 0, carryForward: true, unit: 'л' },
      { key: 'finalMileage', label: 'Кінцевий пробіг', type: 'number', kind: 'calculated', formula: 'startMileage + tripMileage', unit: 'км' },
      { key: 'fuelUsed', label: 'Витрата пального', type: 'number', kind: 'calculated', formula: 'tripMileage * fuelRate / 100 + engineHours * engineHourRate', unit: 'л' },
      { key: 'remainingFuel', label: 'Залишок пального', type: 'number', kind: 'calculated', formula: 'startFuel + refueledFuel - fuelUsed', unit: 'л' }
    ]
  },
  {
    id: 'ton-km', name: 'Тонно-кілометри', fields: [
      { key: 'startMileage', label: 'Пробіг авто при виїзді', type: 'number', kind: 'input', required: true, carryForward: true, unit: 'км' },
      { key: 'startFuel', label: 'Кількість палива при виїзді', type: 'number', kind: 'input', required: true, carryForward: true, unit: 'л' },
      { key: 'tripMileage', label: 'Пробіг', type: 'number', kind: 'input', required: true, unit: 'км' },
      { key: 'fuelRate', label: 'Розхід на 100 км', type: 'number', kind: 'input', required: true, defaultValue: 0, carryForward: true, unit: 'л' },
      { key: 'loadedMileage', label: 'Пробіг з вантажем', type: 'number', kind: 'input', required: true, unit: 'км' },
      { key: 'cargoTons', label: 'Вантаж', type: 'number', kind: 'input', required: true, unit: 'т' },
      { key: 'cargoCoefficient', label: 'Коефіцієнт вантажу', type: 'number', kind: 'input', required: true, defaultValue: 1.3, carryForward: true },
      { key: 'finalMileage', label: 'Кінцевий пробіг', type: 'number', kind: 'calculated', formula: 'startMileage + tripMileage', unit: 'км' },
      { key: 'fuelUsed', label: 'Витрата пального', type: 'number', kind: 'calculated', formula: 'tripMileage * fuelRate / 100 + loadedMileage * cargoTons * cargoCoefficient / 100', unit: 'л' },
      { key: 'remainingFuel', label: 'Залишок пального', type: 'number', kind: 'calculated', formula: 'startFuel + refueledFuel - fuelUsed', unit: 'л' }
    ]
  }
]

export const useDriverStore = defineStore('driver', () => {
  const templates = ref([])
  const sheets = ref([])
  const initialized = ref(false)
  const auth = useAuthStore()
  const uid = computed(() => auth.getUser?.uid)
  const base = () => collection(firebaseDB, 'drivers', uid.value, 'routeSheets')
  const templatesRef = () => collection(firebaseDB, 'drivers', uid.value, 'templates')

  async function migrateFuelFormula() {
    const migrations = templates.value.map(async (template) => {
      const fields = template.fields.map((field) => field.key === 'remainingFuel' && field.formula === 'startFuel - fuelUsed'
        ? { ...field, formula: 'startFuel + refueledFuel - fuelUsed' }
        : field)
      if (fields.some((field, index) => field !== template.fields[index])) {
        template.fields = fields
        await setDoc(doc(templatesRef(), template.id), { fields, updatedAt: new Date() }, { merge: true })
      }
    })
    await Promise.all(migrations)
  }

  async function initialize() {
    if (!uid.value || initialized.value) return
    await setDoc(doc(firebaseDB, 'drivers', uid.value), { displayName: auth.getUser.displayName || '', email: auth.getUser.email || '', updatedAt: new Date() }, { merge: true })
    const snapshot = await getDocs(templatesRef())
    templates.value = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }))
    if (!templates.value.length) {
      await Promise.all(defaultTemplates.map(({ id, ...template }) => setDoc(doc(templatesRef(), id), template)))
      templates.value = structuredClone(defaultTemplates)
    }
    await migrateFuelFormula()
    await loadSheets()
    initialized.value = true
  }
  async function loadSheets() {
    if (!uid.value) return
    const snapshot = await getDocs(base())
    sheets.value = snapshot.docs.map((item) => ({ id: item.id, ...item.data() })).sort((a, b) => new Date(b.date) - new Date(a.date))
  }
  async function saveTemplate(template) {
    const id = template.id || crypto.randomUUID()
    await setDoc(doc(templatesRef(), id), { name: template.name, fields: template.fields, updatedAt: new Date() })
    const index = templates.value.findIndex((item) => item.id === id)
    const stored = { ...template, id }
    if (index < 0) templates.value.push(stored)
    else templates.value[index] = stored
  }
  async function saveSheet(sheet) {
    const result = await addDoc(base(), { ...sheet, createdAt: new Date(), ownerId: uid.value })
    sheets.value.unshift({ ...sheet, id: result.id })
  }
  return { templates, sheets, initialized, initialize, loadSheets, saveTemplate, saveSheet }
})
