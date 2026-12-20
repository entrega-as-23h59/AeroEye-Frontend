import { createApp } from 'vue'
import { createPinia } from 'pinia'
import './assets/main.css'

import App from './App.vue'
import router from './router'
import { getSession } from './services/auth'
import { initEcho } from './services/echo'

if (getSession()) {
  initEcho()
}

const app = createApp(App)

app.use(createPinia())
app.use(router)

app.mount('#app')