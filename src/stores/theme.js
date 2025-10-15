import { defineStore } from "pinia";
import { ref } from 'vue'

export const useThemeStore = defineStore('theme', () => {
    const theme = ref('light')

    function applyTheme(newTheme) {
        const html = document.documentElement
        html.classList.remove('light', 'dark')
        html.classList.add(newTheme)
        theme.value = newTheme
    }

    function toggleTheme() {
        applyTheme(theme.value === 'light' ? 'dark' : 'light')
    }

    function initTheme() {
        const saved = localStorage.getItem('theme')
        if (saved) {
            applyTheme(saved)
        } else {
            applyTheme('light')
        }
    }


    return {
        theme,
        applyTheme,
        toggleTheme,
        initTheme
    }
})