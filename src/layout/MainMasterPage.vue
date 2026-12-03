<template>
  <div class="container">
    <div class="header">
      <slot name="header">
        <div class="left-section">
          <router-link class="app-logo" :to="{ name: 'home' }" aria-label="Дорожній лист онлайн">
            <img :src="appLogo" alt="Дорожній лист онлайн">
            <span>Дорожній лист</span>
          </router-link>
          <main-menu-component />
        </div>
        <div class="right-section">
          <vehicle-section />
          <user-section />
        </div>
      </slot>
    </div>
    <h1 v-if="!hidePageTitle" class="page-title">{{ $t(`pages.${currentRoute.name}.title.page`) }}</h1>
    <div>
      <slot name="title"></slot>
    </div>
    <div class="main">
      <loading-page v-if="isLoading" />
      <error-page v-else-if="hasError" />
      <template v-if="!isLoading && !hasError">
        <slot></slot>
      </template>
    </div>
    <div class="footer">
      <slot name="footer"> </slot>
    </div>
  </div>
</template>

<script setup>
import MainMenuComponent from '@/components/MainMenuComponent.vue'
import LoadingPage from '@/components/LoadingPage.vue'
import ErrorPage from '@/components/ErrorPage.vue'
import VehicleSection from '@/components/VehicleSection.vue'
import UserSection from '@/components/UserSection.vue'
import appLogo from '@/assets/app-logo.png'

import { computed } from 'vue'

import { useGeneralStore } from '@/stores/general'
import { storeToRefs } from 'pinia'
const generalStore = useGeneralStore()

defineProps({
  hidePageTitle: {
    type: Boolean,
    default: false
  }
})

const { isLoading, hasError } = storeToRefs(generalStore)

import { useRoute } from 'vue-router'
const currentRoute = computed(() => useRoute())
</script>

<style lang="scss" scoped>
.container {

  padding: 16px;
  min-height: 100vh;
  display: flex;
  flex-direction: column;

  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-bottom: 16px;
    border-bottom: 1px solid #ddd;

    .menu-link {
      margin: 0 16px;
      text-decoration: none;
      color: #2c3e50;
      font-weight: 500;

      &:hover {
        color: #3498db;
      }
    }

    .right-section {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .left-section {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .app-logo {
      display: none;
      align-items: center;
      gap: 9px;
      color: var(--text-color);
      font-size: .9rem;
      font-weight: 700;

      img { width: 48px; height: 48px; object-fit: cover; border: 1px solid var(--primary-color); border-radius: 12px; background: #247378; }
    }
  }

  .page-title {
    padding-bottom: 12px;
    border-bottom: 1px solid #e0e0e0;
   
  }

  .main {
    flex-grow: 1;
    display: flex;
    justify-content: center;
    align-items: center;

  }

}

@media (max-width: 760px) {
  .container {
    padding-bottom: calc(92px + env(safe-area-inset-bottom));
  }

  .container .header {
    gap: 10px;

    .right-section {
      gap: 8px;
    }

    .left-section { gap: 8px; }
    .app-logo { display: flex; }
    .app-logo span { display: none; }
  }
}
</style>
