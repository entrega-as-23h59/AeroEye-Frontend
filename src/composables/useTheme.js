import { computed, ref } from 'vue'

const STORAGE_KEY = 'aeroeye-theme-mode'

const themeMode = ref('system') // 'light' | 'dark' | 'system'
const systemPrefersDark = ref(false)
let initialized = false

function readSystemPreference() {
    if (typeof window === 'undefined' || !window.matchMedia) return false
    return window.matchMedia('(prefers-color-scheme: dark)').matches
}

const isDark = computed(() => {
    if (themeMode.value === 'dark') return true
    if (themeMode.value === 'light') return false
    return systemPrefersDark.value
})

function applyThemeToDocument() {
    if (typeof document === 'undefined') return
    const dark = isDark.value
    document.documentElement.classList.toggle('dark', dark)
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light'
}

export function initTheme() {
    if (initialized) {
        applyThemeToDocument()
        return
    }
    initialized = true

    systemPrefersDark.value = readSystemPreference()

    if (typeof window !== 'undefined') {
        const saved = window.localStorage.getItem(STORAGE_KEY)
        if (saved === 'light' || saved === 'dark' || saved === 'system') {
            themeMode.value = saved
        }

        if (window.matchMedia) {
            const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
            const handleChange = (event) => {
                systemPrefersDark.value = event.matches
                if (themeMode.value === 'system') {
                    applyThemeToDocument()
                }
            }

            if (mediaQuery.addEventListener) {
                mediaQuery.addEventListener('change', handleChange)
            } else if (mediaQuery.addListener) {
                mediaQuery.addListener(handleChange)
            }
        }
    }

    applyThemeToDocument()
}

export function useTheme() {
    initTheme()

    function setTheme(mode) {
        if (!['light', 'dark', 'system'].includes(mode)) return
        themeMode.value = mode
        if (typeof window !== 'undefined') {
            window.localStorage.setItem(STORAGE_KEY, mode)
        }
        applyThemeToDocument()
    }

    function toggleTheme() {
        setTheme(isDark.value ? 'light' : 'dark')
    }

    return {
        themeMode,
        isDark,
        setTheme,
        toggleTheme,
    }
}
