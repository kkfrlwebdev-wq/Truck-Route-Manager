import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { addDoc, collection, deleteDoc, doc, getDoc, getDocs, setDoc } from 'firebase/firestore/lite'
import firebaseDB from '@/firebase-config'
import { useAuthStore } from './auth'

export const defaultTemplates = [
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
  const vehicles = ref([])
  const selectedVehicleId = ref('')
  const latestVehicleStatus = ref(null)
  const initialized = ref(false)
  const activeUserId = ref(null)
  const auth = useAuthStore()
  const uid = computed(() => auth.getUser?.uid)
  const vehiclesRef = () => collection(firebaseDB, 'drivers', uid.value, 'vehicles')
  const vehicleDoc = () => doc(firebaseDB, 'drivers', uid.value, 'vehicles', selectedVehicleId.value)
  const base = () => collection(vehicleDoc(), 'routeSheets')
  const templatesRef = () => collection(vehicleDoc(), 'templates')
  const getSelectedVehicle = computed(() => vehicles.value.find((item) => item.id === selectedVehicleId.value))
  const vehicleStatusRef = () => {
    const plate = getSelectedVehicle.value?.plate?.replace(/[^A-Za-zА-Яа-яІіЇїЄє0-9]/g, '').toUpperCase()
    return plate ? doc(firebaseDB, 'fleetVehicles', plate) : null
  }

  function resetProfileState() {
    templates.value = []
    sheets.value = []
    vehicles.value = []
    selectedVehicleId.value = ''
    latestVehicleStatus.value = null
    initialized.value = false
  }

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
    if (!uid.value) {
      resetProfileState()
      activeUserId.value = null
      return
    }
    if (activeUserId.value !== uid.value) {
      resetProfileState()
      activeUserId.value = uid.value
      selectedVehicleId.value = localStorage.getItem(`driver.selectedVehicleId.${uid.value}`) || ''
    }
    if (initialized.value) return
    await setDoc(doc(firebaseDB, 'drivers', uid.value), { displayName: auth.getUser.displayName || '', email: auth.getUser.email || '', updatedAt: new Date() }, { merge: true })
    const vehiclesSnapshot = await getDocs(vehiclesRef())
    vehicles.value = vehiclesSnapshot.docs.map((item) => ({ id: item.id, ...item.data() }))
    if (!vehicles.value.length) {
      templates.value = []
      sheets.value = []
      selectedVehicleId.value = ''
      initialized.value = true
      return
    }
    if (!vehicles.value.some((vehicle) => vehicle.id === selectedVehicleId.value)) selectedVehicleId.value = vehicles.value[0].id
    localStorage.setItem(`driver.selectedVehicleId.${uid.value}`, selectedVehicleId.value)
    await loadVehicleData()
    initialized.value = true
  }
  async function loadVehicleData() {
    if (!uid.value || !selectedVehicleId.value) return
    const snapshot = await getDocs(templatesRef())
    templates.value = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }))
    if (!templates.value.length) {
      const [defaultTemplate] = defaultTemplates
      const { id, ...template } = defaultTemplate
      await setDoc(doc(templatesRef(), id), template)
      templates.value = [structuredClone(defaultTemplate)]
    }
    await migrateFuelFormula()
    await loadSheets()
    const statusRef = vehicleStatusRef()
    if (statusRef) {
      const status = await getDoc(statusRef)
      latestVehicleStatus.value = status.exists() ? status.data() : null
    } else latestVehicleStatus.value = null
  }
  async function loadSheets() {
    if (!uid.value) return
    const snapshot = await getDocs(base())
    sheets.value = snapshot.docs.map((item) => ({ id: item.id, ...item.data() })).sort((a, b) => new Date(b.date) - new Date(a.date))
  }
  async function saveTemplate(template) {
    const id = template.id || crypto.randomUUID()
    await setDoc(doc(templatesRef(), id), { name: template.name, fields: template.fields, presetId: template.presetId || '', updatedAt: new Date() })
    const index = templates.value.findIndex((item) => item.id === id)
    const stored = { ...template, id }
    if (index < 0) templates.value.push(stored)
    else templates.value[index] = stored
  }
  async function saveSheet(sheet) {
    const result = await addDoc(base(), { ...sheet, createdAt: new Date(), ownerId: uid.value })
    sheets.value.unshift({ ...sheet, id: result.id })
    const statusRef = vehicleStatusRef()
    if (statusRef) {
      latestVehicleStatus.value = {
        plate: getSelectedVehicle.value.plate,
        latestMileage: sheet.results?.finalMileage ?? sheet.values?.startMileage ?? null,
        remainingFuel: sheet.results?.remainingFuel ?? null,
        lastDepartureDate: sheet.date,
        updatedAt: new Date(),
        updatedBy: uid.value
      }
      await setDoc(statusRef, latestVehicleStatus.value, { merge: true })
    }
  }
  function canDeleteSheet(sheet) {
    return Boolean(sheet)
  }
  async function deleteSheet(id) {
    const sheet = sheets.value.find((item) => item.id === id)
    if (!sheet) throw new Error('Маршрутний лист не знайдено.')
    await deleteDoc(doc(base(), id))
    sheets.value = sheets.value.filter((item) => item.id !== id)
  }
  async function selectVehicle(id) {
    if (!vehicles.value.some((vehicle) => vehicle.id === id)) return
    selectedVehicleId.value = id
    localStorage.setItem(`driver.selectedVehicleId.${uid.value}`, id)
    await loadVehicleData()
  }
  async function addVehicle({ name, brand, plate }) {
    const id = crypto.randomUUID()
    const vehicle = { id, name, brand: brand || '', plate: plate.toUpperCase(), createdAt: new Date() }
    await setDoc(doc(vehiclesRef(), id), { name: vehicle.name, brand: vehicle.brand, plate: vehicle.plate, createdAt: vehicle.createdAt })
    if (!vehicles.value.length) {
      const [legacyTemplates, legacySheets] = await Promise.all([
        getDocs(collection(firebaseDB, 'drivers', uid.value, 'templates')),
        getDocs(collection(firebaseDB, 'drivers', uid.value, 'routeSheets'))
      ])
      await Promise.all([
        ...legacyTemplates.docs.map((item) => setDoc(doc(firebaseDB, 'drivers', uid.value, 'vehicles', id, 'templates', item.id), item.data())),
        ...legacySheets.docs.map((item) => setDoc(doc(firebaseDB, 'drivers', uid.value, 'vehicles', id, 'routeSheets', item.id), item.data()))
      ])
    }
    vehicles.value.push(vehicle)
    await selectVehicle(id)
  }
  async function updateVehicle({ id, name, brand, plate }) {
    const index = vehicles.value.findIndex((vehicle) => vehicle.id === id)
    if (index < 0) return
    const updated = { ...vehicles.value[index], name, brand: brand || '', plate: plate.toUpperCase(), updatedAt: new Date() }
    await setDoc(doc(vehiclesRef(), id), { name: updated.name, brand: updated.brand, plate: updated.plate, updatedAt: updated.updatedAt }, { merge: true })
    vehicles.value[index] = updated
    if (selectedVehicleId.value === id) await selectVehicle(id)
  }
  return { templates, sheets, vehicles, selectedVehicleId, getSelectedVehicle, latestVehicleStatus, initialized, initialize, resetProfileState, loadSheets, saveTemplate, saveSheet, deleteSheet, canDeleteSheet, selectVehicle, addVehicle, updateVehicle }
})
