<template>
  <div class="app-shell">
    <AppSidebar />
    <main class="app-main">
      <router-view />
    </main>
  </div>
</template>

<script setup>
import AppSidebar from '../components/AppSidebar.vue'
import { useNotifications } from '../composables/useNotifications'
import { useTheme } from '../composables/useTheme'

useTheme()
useNotifications()
</script>

<style scoped>
.app-shell {
  display: flex;
  min-height: 100vh;
  width: 100%;
  background: var(--app-bg);
  color: var(--text-main);
  transition: background-color 0.2s ease, color 0.2s ease;
}

.app-main {
  flex: 1;
  min-width: 0;
  padding: 28px 36px 40px;
  box-sizing: border-box;
}

@media (max-width: 900px) {
  .app-shell {
    flex-direction: column;
  }

  .app-main {
    padding: 20px 18px 32px;
  }
}
</style>
