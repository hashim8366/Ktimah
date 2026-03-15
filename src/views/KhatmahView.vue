<template>
  <div class="min-h-screen bg-[#f8f7f2]">
    <!-- Nav -->
    <nav class="bg-white border-b border-gray-100 sticky top-0 z-40 shadow-sm">
      <div class="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <router-link
            :to="isAuthenticated ? '/dashboard' : '/auth'"
            class="p-2 rounded-lg hover:bg-gray-100 transition text-gray-500"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
            </svg>
          </router-link>
          <div>
            <h1 class="font-bold text-gray-900 leading-tight">
              {{ khatmah?.title || 'Loading...' }}
            </h1>
            <p v-if="khatmah" class="text-xs text-gray-400">
              {{ formatDivisionType(khatmah.division_type) }}
            </p>
          </div>
        </div>

        <!-- Share button -->
        <button
          v-if="khatmah"
          @click="copyShareLink"
          class="flex items-center gap-2 px-3 py-2 text-sm text-emerald-700 bg-emerald-50 rounded-xl hover:bg-emerald-100 transition font-medium"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
          </svg>
          {{ copied ? 'Copied!' : 'Share' }}
        </button>
      </div>
    </nav>

    <!-- Progress banner -->
    <div v-if="khatmah && parts.length > 0" class="bg-white border-b border-gray-100">
      <div class="max-w-4xl mx-auto px-4 py-3">
        <div class="flex items-center justify-between text-sm mb-2">
          <span class="text-gray-500">Overall Progress</span>
          <span class="font-semibold text-gray-900">{{ completedCount }}/{{ parts.length }} completed</span>
        </div>
        <div class="w-full bg-gray-100 rounded-full h-2">
          <div
            class="bg-emerald-500 h-2 rounded-full transition-all duration-500"
            :style="{ width: `${progressPercent}%` }"
          ></div>
        </div>
      </div>
    </div>

    <div class="max-w-4xl mx-auto px-4 py-6">
      <!-- Loading state -->
      <div v-if="loading" class="flex items-center justify-center py-20">
        <div class="w-10 h-10 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
      </div>

      <!-- Error state -->
      <div v-else-if="loadError" class="text-center py-20">
        <p class="text-red-500 mb-4">{{ loadError }}</p>
        <router-link to="/dashboard" class="text-emerald-600 hover:underline">← Back to Dashboard</router-link>
      </div>

      <div v-else-if="khatmah">
        <!-- Legend -->
        <div class="flex items-center gap-4 mb-5 flex-wrap">
          <div v-for="item in legend" :key="item.status" class="flex items-center gap-1.5">
            <div :class="['w-3 h-3 rounded-sm', item.color]"></div>
            <span class="text-xs text-gray-500">{{ item.label }}</span>
          </div>
        </div>

        <!-- Parts Grid -->
        <div :class="[
          'grid gap-2',
          khatmah.division_type === 'surah' ? 'grid-cols-4 sm:grid-cols-6 md:grid-cols-8' :
          khatmah.division_type === 'juz' ? 'grid-cols-5 sm:grid-cols-6 md:grid-cols-10' :
          'grid-cols-5 sm:grid-cols-8 md:grid-cols-10'
        ]">
          <button
            v-for="part in parts"
            :key="part.id"
            @click="handlePartClick(part)"
            :disabled="part.status !== 'pending' && part.claimed_by !== currentUserId"
            :class="[
              'relative aspect-square rounded-xl flex flex-col items-center justify-center text-xs font-bold transition-all',
              getPartClass(part),
              part.status === 'pending' ? 'hover:scale-105 active:scale-95 cursor-pointer' :
              part.claimed_by === currentUserId ? 'cursor-pointer hover:scale-105' :
              'cursor-not-allowed opacity-80'
            ]"
            :title="getPartTitle(part)"
          >
            <span class="text-center leading-tight px-1">{{ getPartShortLabel(khatmah.division_type, part.part_number) }}</span>
            <span v-if="part.status === 'completed'" class="absolute top-0.5 right-0.5 text-[10px]">✓</span>
          </button>
        </div>

        <!-- My Parts section -->
        <div v-if="myParts.length > 0" class="mt-8">
          <h3 class="text-base font-semibold text-gray-700 mb-3">My Parts</h3>
          <div class="space-y-2">
            <div
              v-for="part in myParts"
              :key="part.id"
              class="bg-white rounded-xl p-4 flex items-center justify-between shadow-sm border border-gray-100"
            >
              <div>
                <p class="font-medium text-gray-900 text-sm">
                  {{ getPartLabel(khatmah.division_type, part.part_number) }}
                </p>
                <p class="text-xs text-gray-400 mt-0.5">
                  Status: <span :class="getStatusTextClass(part.status)">{{ part.status }}</span>
                  <span v-if="part.last_read_ayah"> • Last read: Ayah {{ part.last_read_ayah }}</span>
                </p>
              </div>
              <div class="flex gap-2">
                <router-link
                  v-if="part.status !== 'completed'"
                  :to="`/read/${part.id}`"
                  class="px-3 py-1.5 bg-emerald-600 text-white text-xs rounded-lg hover:bg-emerald-700 transition font-medium"
                >
                  {{ part.last_read_ayah ? 'Continue' : 'Start' }} Reading
                </router-link>
                <span v-else class="px-3 py-1.5 bg-gray-100 text-gray-500 text-xs rounded-lg font-medium">
                  ✓ Completed
                </span>
                <button
                  v-if="part.status === 'reading'"
                  @click="handleUnclaim(part)"
                  class="px-3 py-1.5 border border-gray-200 text-gray-500 text-xs rounded-lg hover:bg-gray-50 transition"
                >
                  Unclaim
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Sign in prompt for unauthenticated users -->
        <div v-if="!isAuthenticated" class="mt-8 bg-emerald-50 rounded-2xl p-6 text-center border border-emerald-200">
          <p class="text-emerald-800 font-medium mb-2">Join this Khatmah</p>
          <p class="text-emerald-600 text-sm mb-4">Sign in to claim a part and participate</p>
          <router-link
            :to="`/auth?redirect=/join/${route.params.id}`"
            class="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-semibold hover:bg-emerald-700 transition"
          >
            Sign In to Participate
          </router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useKhatmahStore } from '@/stores/khatmah'
import { getPartLabel, getPartShortLabel } from '@/lib/quran'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const khatmahStore = useKhatmahStore()

const khatmah = ref(null)
const parts = ref([])
const loading = ref(true)
const loadError = ref('')
const copied = ref(false)
let realtimeSubscription = null

const isAuthenticated = computed(() => authStore.isAuthenticated)
const currentUserId = computed(() => authStore.user?.id)

const myParts = computed(() =>
  parts.value.filter((p) => p.claimed_by === currentUserId.value)
)

const completedCount = computed(() => parts.value.filter((p) => p.status === 'completed').length)

const progressPercent = computed(() =>
  parts.value.length > 0 ? Math.round((completedCount.value / parts.value.length) * 100) : 0
)

const legend = [
  { status: 'pending', color: 'bg-emerald-400', label: 'Available' },
  { status: 'reading', color: 'bg-yellow-400', label: 'Claimed/Reading' },
  { status: 'completed', color: 'bg-gray-400', label: 'Completed' },
  { status: 'mine', color: 'bg-blue-400', label: 'My Part' },
]

onMounted(async () => {
  const id = route.params.id
  try {
    const [kData, pData] = await Promise.all([
      khatmahStore.fetchKhatmah(id),
      khatmahStore.fetchKhatmahParts(id),
    ])
    khatmah.value = kData
    parts.value = pData

    // Subscribe to realtime updates
    realtimeSubscription = khatmahStore.subscribeToKhatmahParts(id, (payload) => {
      const { eventType, new: newRecord, old: oldRecord } = payload
      if (eventType === 'UPDATE') {
        const idx = parts.value.findIndex((p) => p.id === newRecord.id)
        if (idx !== -1) {
          parts.value[idx] = { ...parts.value[idx], ...newRecord }
        }
      } else if (eventType === 'INSERT') {
        parts.value.push(newRecord)
      } else if (eventType === 'DELETE') {
        parts.value = parts.value.filter((p) => p.id !== oldRecord.id)
      }
    })
  } catch (err) {
    loadError.value = err.message || 'Failed to load Khatmah'
  } finally {
    loading.value = false
  }
})

onUnmounted(() => {
  realtimeSubscription?.unsubscribe()
})

async function handlePartClick(part) {
  if (!isAuthenticated.value) {
    router.push(`/auth?redirect=/join/${route.params.id}`)
    return
  }

  if (part.claimed_by === currentUserId.value) {
    // Navigate to reader
    router.push(`/read/${part.id}`)
    return
  }

  if (part.status !== 'pending') return

  try {
    await khatmahStore.claimPart(part.id)
    // Realtime will update the parts list
  } catch (err) {
    console.error('Failed to claim part:', err.message)
  }
}

async function handleUnclaim(part) {
  try {
    await khatmahStore.unclaimPart(part.id)
  } catch (err) {
    console.error('Failed to unclaim part:', err.message)
  }
}

function getPartClass(part) {
  if (part.claimed_by === currentUserId.value) {
    return 'bg-blue-100 border-2 border-blue-400 text-blue-700'
  }
  if (part.status === 'completed') {
    return 'bg-gray-100 text-gray-400'
  }
  if (part.status === 'reading') {
    return 'bg-yellow-100 border border-yellow-300 text-yellow-700'
  }
  return 'bg-emerald-100 border border-emerald-300 text-emerald-700 hover:bg-emerald-200'
}

function getStatusTextClass(status) {
  const map = {
    pending: 'text-emerald-600',
    reading: 'text-yellow-600',
    completed: 'text-gray-500',
  }
  return map[status] || 'text-gray-600'
}

function getPartTitle(part) {
  if (!khatmah.value) return ''
  const label = getPartLabel(khatmah.value.division_type, part.part_number)
  if (part.status === 'completed') return `${label} - Completed`
  if (part.claimed_by === currentUserId.value) return `${label} - Your Part`
  if (part.status === 'reading') return `${label} - Claimed by ${part.users?.display_name || 'someone'}`
  return `${label} - Available`
}

async function copyShareLink() {
  const url = `${window.location.origin}/join/${route.params.id}`
  try {
    await navigator.clipboard.writeText(url)
    copied.value = true
    setTimeout(() => (copied.value = false), 2000)
  } catch {
    // Fallback
    prompt('Copy this link:', url)
  }
}

function formatDivisionType(type) {
  const labels = { surah: '114 Surahs', juz: '30 Juz', hizb: '60 Hizb' }
  return labels[type] || type
}
</script>
