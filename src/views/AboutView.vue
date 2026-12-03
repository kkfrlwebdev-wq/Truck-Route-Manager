<template>
  <main-master-page hide-page-title>
    <section class="about">
      <div class="about__icon"><font-awesome-icon :icon="['fas', 'route']" /></div>
      <p class="about__eyebrow">{{ $t('app.about.eyebrow') }}</p>
      <h1>{{ $t('app.about.title') }}</h1>
      <p class="about__lead">{{ $t('app.about.lead') }}</p>
      <div class="about__features">
        <article><font-awesome-icon :icon="['fas', 'file-lines']" /><h2>{{ $t('app.about.sheetsTitle') }}</h2><p>{{ $t('app.about.sheetsText') }}</p></article>
        <article><font-awesome-icon :icon="['fas', 'truck']" /><h2>{{ $t('app.about.vehiclesTitle') }}</h2><p>{{ $t('app.about.vehiclesText') }}</p></article>
        <article><font-awesome-icon :icon="['fas', 'cloud-arrow-up']" /><h2>{{ $t('app.about.syncTitle') }}</h2><p>{{ $t('app.about.syncText') }}</p></article>
      </div>
      <router-link :to="{ name: 'login' }" class="about__login">{{ $t('app.about.login') }}</router-link>
    </section>
  </main-master-page>
</template>

<script setup>
import MainMasterPage from '@/layout/MainMasterPage.vue'
</script>

<style lang="scss" scoped>
.about { width: min(100%, 900px); margin: 48px auto; text-align: center; }
.about__icon { display: grid; place-items: center; width: 68px; height: 68px; margin: 0 auto 18px; border-radius: 20px; color: var(--primary-color); background: rgba(0, 198, 215, .14); font-size: 1.8rem; }
.about__eyebrow { margin: 0 0 8px; color: var(--primary-color); font-weight: 700; font-size: .78rem; letter-spacing: .12em; }
h1 { margin: 0; font-size: clamp(2rem, 5vw, 3.5rem); }
.about__lead { max-width: 660px; margin: 18px auto 32px; color: var(--secondary-text-color); font-size: 1.1rem; line-height: 1.6; }
.about__features { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; text-align: left; }
article { padding: 22px; border: 1px solid var(--border-color); border-radius: 14px; background: var(--surface-color); }
article > svg { color: var(--primary-color); font-size: 1.35rem; }
h2 { margin: 14px 0 7px; font-size: 1.1rem; }
article p { margin: 0; color: var(--secondary-text-color); line-height: 1.5; }
.about__login { display: inline-block; margin-top: 30px; padding: 13px 22px; border-radius: 6px; background: var(--primary-color); color: #071015; font-weight: 600; text-decoration: none; }
@media (max-width: 760px) { .about { margin: 26px auto; } .about__features { grid-template-columns: 1fr; } }
</style>
