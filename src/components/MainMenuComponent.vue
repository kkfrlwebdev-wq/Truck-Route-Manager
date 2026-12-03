<template>
  <div class="menu">
    <nav :style="{ '--menu-items': visibleMenuItems.length }">
      <router-link
      v-for="routeItem in visibleMenuItems"
      :key="routeItem.name"
      :to="{ name: routeItem.name }"
      class="menu-link"
      active-class="active"
      :aria-label="$t(`pages.${routeItem.name}.title.menu`)"
      :title="$t(`pages.${routeItem.name}.title.menu`)"
    >
      <font-awesome-icon class="menu-icon" :icon="['fas', iconFor(routeItem.name)]" />
      <span>{{ $t(`pages.${routeItem.name}.title.menu`) }}</span>
    </router-link>
    </nav>
  </div>
</template>

<script setup>
import { computed } from 'vue'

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

function iconFor(routeName) {
  return {
    home: 'house',
    cabinet: 'user',
    sheet: 'calculator',
    sheets: 'clock-rotate-left',
    settings: 'gear',
    about: 'circle-info'
  }[routeName] || 'circle'
}
</script>

<style lang="scss" scoped>
.menu { position: relative; }
.menu-icon { display: none; }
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
  nav {
    position: fixed;
    z-index: 100;
    right: 12px;
    bottom: max(12px, env(safe-area-inset-bottom));
    left: 12px;
    display: grid;
    grid-template-columns: repeat(var(--menu-items), 1fr);
    max-width: 540px;
    margin: auto;
    padding: 7px;
    border: 1px solid var(--border-color);
    border-radius: 18px;
    background: rgba(10, 20, 24, .96);
    box-shadow: 0 10px 30px var(--shadow-color);

    .menu-link {
      display: grid;
      place-items: center;
      min-width: 0;
      min-height: 52px;
      padding: 8px;
      border-radius: 12px;
      color: var(--secondary-text-color);
      font-size: 1.35rem;

      span { display: none; }
      .menu-icon { display: block; }
      &.active::after { display: none; }
      &.active { scale: 1; color: var(--primary-color); background: rgba(0, 198, 215, .16); }
    }
  }
}
</style>
