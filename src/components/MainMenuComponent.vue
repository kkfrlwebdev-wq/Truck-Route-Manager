<template>
  <div class="menu">
    <button class="menu-toggle" type="button" :aria-expanded="isOpen" aria-label="Open navigation" @click="isOpen = !isOpen">
      <font-awesome-icon :icon="['fas', isOpen ? 'xmark' : 'bars']" />
    </button>
    <nav :class="{ open: isOpen }">
      <router-link
      v-for="routeItem in visibleMenuItems"
      :key="routeItem.name"
      :to="{ name: routeItem.name }"
      class="menu-link"
      active-class="active"
      @click="isOpen = false"
    >
      {{ $t(`pages.${routeItem.name}.title.menu`) }}
    </router-link>
    </nav>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'

import { routes } from '@/router'
import { isRouteAvailable } from '@/router/helpers.js'

function checkRoutesList(routeItems, menuItemsRoutes) {
  for (const routeItem of routeItems) {
    if (routeItem.children) checkRoutesList(routeItem.children, menuItemsRoutes)
    else if (routeItem.meta?.useInMenu && isRouteAvailable(routeItem)) {
      menuItemsRoutes.push({
        name: routeItem.name
      })
    }
  }
}

const visibleMenuItems = computed(() => {
  const menuItemsRoutes = []
  checkRoutesList(routes, menuItemsRoutes)
  return menuItemsRoutes
})

const isOpen = ref(false)
</script>

<style lang="scss" scoped>
.menu { position: relative; }
.menu-toggle { display: none; }
nav {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 8px 0;

  .menu-link {
    text-decoration: none;
    color: var(--secondary-text-color);
    font-weight: 500;
    font-size: 1rem;
    padding: 8px 16px;
    position: relative;
    transition: all 0.3s ease;

    &:hover {
      color:var(--primary-color);
    }

    &.active {
      color: var(--primary-hover);
      scale: 1.1;

      &::after {
        content: '';
        position: absolute;
        bottom: -2px; /* Вирівнюємо підкреслення з нижньою межею */
        left: 16px;
        right: 16px;
        height: 2px;
        background-color: var(--primary-hover);
      }
    }
  }

}

@media (max-width: 760px) {
  .menu-toggle {
    display: grid;
    place-items: center;
    width: 42px;
    height: 42px;
    padding: 0;
    border: 1px solid var(--border-color);
    border-radius: 6px;
    background: var(--card-background);
    color: var(--primary-color);
    font-size: 1.1rem;
  }

  nav {
    position: absolute;
    z-index: 10;
    top: calc(100% + 8px);
    left: 0;
    display: none;
    min-width: 205px;
    padding: 8px;
    border: 1px solid var(--border-color);
    border-radius: 8px;
    background: var(--card-background);
    box-shadow: 0 12px 30px var(--shadow-color);

    &.open { display: grid; }

    .menu-link {
      padding: 10px 12px;
      font-size: .95rem;

      &.active::after { display: none; }
      &.active { scale: 1; background: rgba(0, 198, 215, .12); border-radius: 4px; }
    }
  }
}
</style>
