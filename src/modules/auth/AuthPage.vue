<script setup>
import UiLogo from '@/components/partials/UiLogo.vue'
import UiButton from '@/ui/UiButton.vue'
import UiInput from '@/ui/UiInput.vue'

import { useAuthStore } from '@/stores/auth'
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const authStore = useAuthStore()
const mode = ref('login')
const activeTab = 'bg-indigo-100 text-indigo-700'
const inactiveTab = 'bg-gray-100 text-gray-500'

const login = reactive({ email: '', password: '' })
const register = reactive({ email: '', password: '', username: '' })

const errors = ref({})

function validateLogin() {
  errors.value = {}
  if (!login.email) errors.value.email = 'Email wajib diisi'
  else if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(login.email))
    errors.value.email = 'Format email tidak valid'
  if (!login.password) errors.value.password = 'Password wajib diisi'
  return Object.keys(errors.value).length === 0
}

function validateRegister() {
  errors.value = {}
  if (!register.username) errors.value.username = 'Username wajib diisi'
  if (!register.email) errors.value.email = 'Email wajib diisi'
  else if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(register.email))
    errors.value.email = 'Format email tidak valid'
  if (!register.password) errors.value.password = 'Password wajib diisi'
  else if (register.password.length < 6) errors.value.password = 'Password minimal 6 karakter'
  return Object.keys(errors.value).length === 0
}

async function submitLogin() {
  if (!validateLogin()) return
  await authStore.login(login.email, login.password)
  router.push('/dashboard')
}

async function submitRegister() {
  if (!validateRegister()) return
  await authStore.register(register.email, register.password, register.username)
  router.push('/login')
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-50 px-4">
    <div class="w-full max-w-md bg-light-overlay rounded-2xl shadow-xl overflow-hidden">
      <div class="p-8">
        <div class="flex justify-center items-center mb-6">
          <ui-logo class="!flex-none" />
        </div>
        <div class="flex justify-center mb-6 gap-2">
          <button
            @click="mode = 'login'"
            :class="mode === 'login' ? activeTab : inactiveTab"
            class="px-4 py-2 rounded-lg font-medium"
          >
            Login
          </button>
          <button
            @click="mode = 'register'"
            :class="mode === 'register' ? activeTab : inactiveTab"
            class="px-4 py-2 rounded-lg font-medium"
          >
            Register
          </button>
        </div>

        <transition name="fade" mode="out-in">
          <form
            v-if="mode === 'login'"
            key="login"
            @submit.prevent="submitLogin"
            class="space-y-4 min-h-[320px] flex flex-col justify-center"
          >
            <div>
              <ui-input
                type="email"
                v-model="login.email"
                label="Email"
                aria-label="email"
                id="email"
                :error="errors.email"
              />
            </div>
            <div>
              <ui-input
                type="password"
                v-model="login.password"
                label="password"
                aria-label="password"
                id="password"
                :error="errors.password"
              />
            </div>

            <ui-button
              type="submit"
              variant="primary"
              class="w-full"
              size="lg"
              :loading="authStore.loading"
            >
              Login
            </ui-button>
          </form>

          <form
            v-else
            key="register"
            @submit.prevent="submitRegister"
            class="space-y-4 min-h-[320px] flex flex-col justify-center"
          >
            <div>
              <ui-input
                type="text"
                v-model="register.username"
                label="Username"
                aria-label="user name"
                id="username"
                :error="errors.username"
              />
            </div>
            <div>
              <ui-input
                type="email"
                v-model="register.email"
                label="Email"
                aria-label="email"
                id="email"
                :error="errors.email"
              />
            </div>
            <div>
              <ui-input
                type="password"
                v-model="register.password"
                label="password"
                aria-label="password"
                id="password"
                :error="errors.password"
              />
            </div>

            <ui-button
              type="submit"
              size="lg"
              variant="primary"
              class="w-full"
              :loading="authStore.loading"
            >
              Register
            </ui-button>
          </form>
        </transition>

        <div v-if="authStore.error" class="mt-2 text-center text-sm text-red-500">
          {{ authStore.error }}
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>