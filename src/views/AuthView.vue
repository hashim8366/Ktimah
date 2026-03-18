<template>
  <div class="min-h-screen bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900 flex items-center justify-center p-4">
    <!-- Background decorative element -->
    <div class="absolute inset-0 overflow-hidden opacity-10">
      <div class="absolute top-1/4 left-1/4 text-white text-9xl font-arabic leading-none select-none" style="font-family: 'Amiri Quran', serif;">
        بِسۡمِ ٱللَّهِ
      </div>
    </div>

    <div class="relative w-full max-w-md">
      <!-- Logo/Title -->
      <div class="text-center mb-8">
        <div class="inline-flex items-center justify-center w-16 h-16 bg-white/20 backdrop-blur rounded-2xl mb-4">
          <span class="text-3xl">📖</span>
        </div>
        <h1 class="text-3xl font-bold text-white mb-1">ختمة</h1>
        <p class="text-emerald-200 text-sm">Collective Quran Khatmah Platform</p>
      </div>

      <!-- Card -->
      <div class="bg-white rounded-3xl shadow-2xl p-8">
        <!-- Tab switcher -->
        <div class="flex rounded-xl bg-gray-100 p-1 mb-6">
          <button
            v-for="tab in ['login', 'signup']"
            :key="tab"
            @click="activeTab = tab"
            :class="[
              'flex-1 py-2 text-sm font-medium rounded-lg transition-all duration-200',
              activeTab === tab
                ? 'bg-white shadow text-emerald-700'
                : 'text-gray-500 hover:text-gray-700',
            ]"
          >
            {{ tab === 'login' ? 'Sign In' : 'Sign Up' }}
          </button>
        </div>

        <!-- Error message -->
        <div v-if="error" class="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
          <p class="text-red-600 text-sm">{{ error }}</p>
        </div>

        <!-- Success message -->
        <div v-if="successMsg" class="mb-4 p-3 bg-emerald-50 border border-emerald-200 rounded-lg">
          <p class="text-emerald-700 text-sm">{{ successMsg }}</p>
        </div>

        <!-- Login Form -->
        <form v-if="activeTab === 'login'" @submit.prevent="handleLogin" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              v-model="email"
              type="email"
              required
              placeholder="you@example.com"
              class="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input
              v-model="password"
              type="password"
              required
              placeholder="••••••••"
              class="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
            />
          </div>
          <button
            type="submit"
            :disabled="loading"
            class="w-full py-3 bg-emerald-600 text-white rounded-xl font-semibold text-sm hover:bg-emerald-700 active:scale-95 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <span v-if="loading" class="flex items-center justify-center gap-2">
              <span class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              Signing in...
            </span>
            <span v-else>Sign In</span>
          </button>
        </form>

        <!-- Sign Up Form -->
        <form v-else @submit.prevent="handleSignup" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Display Name</label>
            <input
              v-model="displayName"
              type="text"
              required
              placeholder="Your name"
              class="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              v-model="email"
              type="email"
              required
              placeholder="you@example.com"
              class="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input
              v-model="password"
              type="password"
              required
              placeholder="At least 6 characters"
              minlength="6"
              class="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
            />
          </div>
          <button
            type="submit"
            :disabled="loading"
            class="w-full py-3 bg-emerald-600 text-white rounded-xl font-semibold text-sm hover:bg-emerald-700 active:scale-95 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <span v-if="loading" class="flex items-center justify-center gap-2">
              <span class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              Creating account...
            </span>
            <span v-else>Create Account</span>
          </button>
        </form>
      </div>

      <!-- Footer -->
      <p class="text-center text-emerald-200/60 text-xs mt-6">
        بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const activeTab = ref('login')
const email = ref('')
const password = ref('')
const displayName = ref('')
const loading = ref(false)
const error = ref('')
const successMsg = ref('')

async function handleLogin() {
  error.value = ''
  loading.value = true
  try {
    await authStore.signIn(email.value, password.value)
    const redirect = route.query.redirect || '/dashboard'
    router.push(redirect)
  } catch (err) {
    error.value = err.message || 'Failed to sign in. Please check your credentials.'
  } finally {
    loading.value = false
  }
}

async function handleSignup() {
  error.value = ''
  successMsg.value = ''
  loading.value = true
  try {
    await authStore.signUp(email.value, password.value, displayName.value)
    successMsg.value = 'Account created! Please check your email to verify, then sign in.'
    activeTab.value = 'login'
    password.value = ''
  } catch (err) {
    error.value = err.message || 'Failed to create account.'
  } finally {
    loading.value = false
  }
}
</script>
