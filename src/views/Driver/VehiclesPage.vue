<script setup>
import { onMounted, ref } from 'vue'
import { useDriverStore } from '@/stores/driver'
const driver = useDriverStore()
const name = ref('')
const brand = ref('')
const plate = ref('')
const editId = ref('')
onMounted(() => driver.initialize())
async function add() { if (!name.value.trim() || !plate.value.trim()) return; await driver.addVehicle({ name: name.value.trim(), brand: brand.value.trim(), plate: plate.value.trim() }); name.value = ''; brand.value = ''; plate.value = '' }
function edit(vehicle) { editId.value = vehicle.id; name.value = vehicle.name; brand.value = vehicle.brand || ''; plate.value = vehicle.plate || '' }
async function saveEdit() { if (!name.value.trim() || !plate.value.trim()) return; await driver.updateVehicle({ id: editId.value, name: name.value.trim(), brand: brand.value.trim(), plate: plate.value.trim() }); editId.value = ''; name.value = ''; brand.value = ''; plate.value = '' }
function cancelEdit() { editId.value = ''; name.value = ''; brand.value = ''; plate.value = '' }
</script>
<template><main-master-page><section class="vehicles"><h2>Мої авто</h2><p>Листи й шаблони окремі для кожного авто. За номером авто синхронізуються останній спідометр, залишок пального й дата виїзду.</p><form @submit.prevent="editId ? saveEdit() : add()"><input v-model="name" placeholder="Назва авто: MAN TGS" required><input v-model="brand" placeholder="Марка: MAN"><input v-model="plate" placeholder="Номер: AA1234BB" required><button>{{ editId ? 'Зберегти зміни' : 'Додати авто' }}</button><button v-if="editId" type="button" class="cancel" @click="cancelEdit">Скасувати</button></form><div v-for="vehicle in driver.vehicles" :key="vehicle.id" class="vehicle-card" :class="{ active: vehicle.id === driver.selectedVehicleId }" @click="driver.selectVehicle(vehicle.id)"><font-awesome-icon :icon="['fas', 'truck']" /><span><strong>{{ vehicle.name }}</strong><small>{{ vehicle.plate || vehicle.brand || 'Номер не вказано' }}</small></span><b v-if="vehicle.id === driver.selectedVehicleId">Активне</b><button type="button" class="edit" @click.stop="edit(vehicle)"><font-awesome-icon :icon="['fas', 'pen']" /> Редагувати</button></div></section></main-master-page></template>
<style scoped lang="scss">.vehicles{width:min(100%,850px)}.vehicles>p{margin:8px 0 20px;color:var(--secondary-text-color)}form{display:grid;grid-template-columns:1fr 1fr 1fr auto auto;gap:10px;margin-bottom:20px}.vehicle-card{display:flex;align-items:center;gap:14px;width:100%;margin:8px 0;padding:16px;cursor:pointer;background:var(--card-background);color:var(--text-color);border:1px solid var(--border-color)}.vehicle-card.active{border-color:var(--primary-color)}.vehicle-card>svg{color:var(--primary-color)}.vehicle-card span{display:grid;gap:2px}.vehicle-card small{color:var(--secondary-text-color)}.vehicle-card b{margin-left:auto;color:var(--primary-color);font-size:.8rem}.edit,.cancel{padding:7px 10px;background:transparent;border:1px solid var(--border-color);color:var(--text-color);font-size:.8rem}.edit svg{color:var(--primary-color)}@media(max-width:600px){form{grid-template-columns:1fr}.vehicle-card{flex-wrap:wrap}.edit{margin-left:auto}}</style>
