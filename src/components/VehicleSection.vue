<script setup>
import { onMounted, watch } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useDriverStore } from '@/stores/driver'
const auth = useAuthStore()
const driver = useDriverStore()
function load() { if (auth.getUser) driver.initialize() }
onMounted(load)
watch(() => auth.getUser, load)
</script>
<template><div v-if="auth.getUser && driver.vehicles.length" class="vehicle"><font-awesome-icon :icon="['fas', 'truck']" /><select :value="driver.selectedVehicleId" @change="driver.selectVehicle($event.target.value)"><option v-for="item in driver.vehicles" :key="item.id" :value="item.id">{{ item.name }}</option></select></div></template>
<style scoped lang="scss">.vehicle{display:flex;align-items:center;gap:6px;color:var(--primary-color)}select{width:auto;min-width:105px;margin:0;padding:7px 25px 7px 8px;font-size:.85rem}.vehicle a{display:grid;place-items:center;width:26px;height:26px;border:1px solid var(--border-color);border-radius:4px;color:var(--primary-color);text-decoration:none}@media(max-width:760px){.vehicle select{max-width:95px}.vehicle{gap:3px}}</style>
