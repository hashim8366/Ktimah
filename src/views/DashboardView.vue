<template>
  <div class="min-h-screen bg-[#f8f7f2]">
    <!-- Top Nav -->
    <nav class="bg-white border-b border-gray-100 sticky top-0 z-40 shadow-sm">
      <div class="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
        <div class="flex items-center gap-2">
          <span class="text-2xl">📖</span>
          <h1 class="text-xl font-bold text-emerald-700">ختمة</h1>
        </div>
        <div class="flex items-center gap-3">
          <span class="text-sm text-gray-500 hidden sm:block">
            {{ authStore.profile?.display_name || authStore.user?.email }}
          </span>
          <button
            @click="handleSignOut"
            class="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1 px-3 py-1.5 rounded-lg hover:bg-gray-100 transition"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Sign Out
          </button>
        </div>
      </div>
    </nav>

    <div class="max-w-4xl mx-auto px-4 py-8">
      <!-- Welcome Header -->
      <div class="mb-8">
        <h2 class="text-2xl font-bold text-gray-900">
          السلام عليكم، {{ authStore.profile?.display_name || 'أخي' }} 👋
        </h2>
        <p class="text-gray-500 mt-1">Welcome to your Khatmah dashboard</p>
      </div>

      <!-- Create New Button -->
      <div class="mb-8">
        <router-link
          to="/khatmah/new"
          class="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-xl font-semibold hover:bg-emerald-700 active:scale-95 transition-all shadow-md shadow-emerald-200"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
          </svg>
          Create New Khatmah
        </router-link>
      </div>

      <!-- My Khatmahs Section -->
      <section class="mb-10">
        <h3 class="text-lg font-semibold text-gray-700 mb-4 flex items-center gap-2">
          <span class="w-6 h-6 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center text-xs font-bold">
            {{ khatmahStore.myKhatmahs.length }}
          </span>
          My Khatmahs
        </h3>

        <div v-if="khatmahStore.loading" class="space-y-3">
          <div v-for="i in 2" :key="i" class="bg-white rounded-2xl p-5 animate-pulse">
            <div class="h-4 bg-gray-100 rounded w-1/3 mb-2"></div>
            <div class="h-3 bg-gray-100 rounded w-1/4"></div>
          </div>
        </div>

        <div v-else-if="khatmahStore.myKhatmahs.length === 0" class="bg-white rounded-2xl p-8 text-center border-2 border-dashed border-gray-200">
          <span class="text-4xl mb-3 block">📚</span>
          <p class="text-gray-500 text-sm">You haven't created any Khatmahs yet.</p>
          <router-link to="/khatmah/new" class="text-emerald-600 text-sm font-medium mt-2 inline-block hover:underline">
            Create your first Khatmah →
          </router-link>
        </div>

        <div v-else class="grid gap-3 sm:grid-cols-2">
          <router-link
            v-for="k in khatmahStore.myKhatmahs"
            :key="k.id"
            :to="`/khatmah/${k.id}`"
            class="bg-white rounded-2xl p-5 hover:shadow-md transition-shadow border border-gray-100 hover:border-emerald-200 group"
          >
            <div class="flex items-start justify-between">
              <div class="flex-1 min-w-0">
                <h4 class="font-semibold text-gray-900 group-hover:text-emerald-700 transition-colors truncate">
                  {{ k.title }}
                </h4>
                <p class="text-xs text-gray-400 mt-1">
                  {{ formatDivisionType(k.division_type) }} •
                  {{ formatDate(k.created_at) }}
                </p>
              </div>
              <span :class="['text-xs px-2 py-1 rounded-full font-medium ml-2 shrink-0', k.is_private ? 'bg-gray-100 text-gray-500' : 'bg-emerald-100 text-emerald-700']">
                {{ k.is_private ? 'Private' : 'Public' }}
              </span>
            </div>
            <div class="mt-3 flex items-center gap-1">
              <KhatmahProgressBar :khatmahId="k.id" />
            </div>
          </router-link>
        </div>
      </section>

      <!-- Joined Khatmahs Section -->
      <section>
        <h3 class="text-lg font-semibold text-gray-700 mb-4 flex items-center gap-2">
          <span class="w-6 h-6 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center text-xs font-bold">
            {{ khatmahStore.joinedKhatmahs.length }}
          </span>
          Joined Khatmahs
        </h3>

        <div v-if="khatmahStore.joinedKhatmahs.length === 0" class="bg-white rounded-2xl p-8 text-center border-2 border-dashed border-gray-200">
          <span class="text-4xl mb-3 block">🤝</span>
          <p class="text-gray-500 text-sm">You haven't joined any Khatmahs yet.</p>
          <p class="text-gray-400 text-xs mt-1">Ask someone to share their Khatmah join link with you.</p>
        </div>

        <div v-else class="grid gap-3 sm:grid-cols-2">
          <router-link
            v-for="k in khatmahStore.joinedKhatmahs"
            :key="k.id"
            :to="`/khatmah/${k.id}`"
            class="bg-white rounded-2xl p-5 hover:shadow-md transition-shadow border border-gray-100 hover:border-blue-200 group"
          >
            <div class="flex items-start justify-between">
              <div class="flex-1 min-w-0">
                <h4 class="font-semibold text-gray-900 group-hover:text-blue-700 transition-colors truncate">
                  {{ k.title }}
                </h4>
                <p class="text-xs text-gray-400 mt-1">
                  {{ formatDivisionType(k.division_type) }} •
                  {{ formatDate(k.created_at) }}
                </p>
              </div>
              <span class="text-xs px-2 py-1 rounded-full font-medium ml-2 shrink-0 bg-blue-100 text-blue-700">
                Participating
              </span>
            </div>
          </router-link>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useKhatmahStore } from '@/stores/khatmah'
import KhatmahProgressBar from '@/components/KhatmahProgressBar.vue'

const router = useRouter()
const authStore = useAuthStore()
const khatmahStore = useKhatmahStore()

onMounted(async () => {
  await Promise.all([
    khatmahStore.fetchMyKhatmahs(),
    khatmahStore.fetchJoinedKhatmahs(),
  ])
})

async function handleSignOut() {
  await authStore.signOut()
  router.push('/auth')
}

function formatDivisionType(type) {
  const labels = { surah: '114 Surahs', juz: '30 Juz', hizb: '60 Hizb' }
  return labels[type] || type
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}
</script>
