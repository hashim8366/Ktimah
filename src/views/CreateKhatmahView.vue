<template>
  <div class="min-h-screen bg-[#f8f7f2]">
    <!-- Nav -->
    <nav class="bg-white border-b border-gray-100 sticky top-0 z-40 shadow-sm">
      <div class="max-w-2xl mx-auto px-4 py-3 flex items-center gap-3">
        <router-link to="/dashboard" class="p-2 rounded-lg hover:bg-gray-100 transition text-gray-500">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
          </svg>
        </router-link>
        <h1 class="font-bold text-gray-900">Create New Khatmah</h1>
      </div>
    </nav>

    <div class="max-w-2xl mx-auto px-4 py-8">
      <!-- Step indicator -->
      <div class="flex items-center justify-center gap-2 mb-8">
        <div
          v-for="(stepLabel, i) in steps"
          :key="i"
          class="flex items-center gap-2"
        >
          <div :class="[
            'w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all',
            currentStep > i + 1 ? 'bg-emerald-600 text-white' :
            currentStep === i + 1 ? 'bg-emerald-600 text-white ring-4 ring-emerald-100' :
            'bg-gray-200 text-gray-400'
          ]">
            <svg v-if="currentStep > i + 1" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7" />
            </svg>
            <span v-else>{{ i + 1 }}</span>
          </div>
          <span :class="['text-sm hidden sm:block', currentStep === i + 1 ? 'text-emerald-700 font-medium' : 'text-gray-400']">
            {{ stepLabel }}
          </span>
          <div v-if="i < steps.length - 1" class="w-8 h-0.5 bg-gray-200 mx-1"></div>
        </div>
      </div>

      <div class="bg-white rounded-3xl shadow-sm border border-gray-100 p-6">
        <!-- Step 1: Title & Privacy -->
        <div v-if="currentStep === 1">
          <h2 class="text-xl font-bold text-gray-900 mb-1">Name Your Khatmah</h2>
          <p class="text-gray-500 text-sm mb-6">Give your Khatmah a meaningful title</p>

          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Title</label>
              <input
                v-model="form.title"
                type="text"
                required
                placeholder="e.g., Ramadan 2025 Khatmah"
                maxlength="80"
                class="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Visibility</label>
              <div class="grid grid-cols-2 gap-3">
                <button
                  v-for="opt in privacyOptions"
                  :key="opt.value"
                  type="button"
                  @click="form.isPrivate = opt.value"
                  :class="[
                    'flex items-start gap-3 p-4 rounded-xl border-2 text-left transition-all',
                    form.isPrivate === opt.value
                      ? 'border-emerald-500 bg-emerald-50'
                      : 'border-gray-200 hover:border-gray-300'
                  ]"
                >
                  <span class="text-2xl mt-0.5">{{ opt.icon }}</span>
                  <div>
                    <p class="font-medium text-sm text-gray-900">{{ opt.label }}</p>
                    <p class="text-xs text-gray-400 mt-0.5">{{ opt.desc }}</p>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Step 2: Division Type -->
        <div v-if="currentStep === 2">
          <h2 class="text-xl font-bold text-gray-900 mb-1">Choose Division Type</h2>
          <p class="text-gray-500 text-sm mb-6">How would you like to divide the Quran?</p>

          <div class="space-y-3">
            <button
              v-for="opt in divisionOptions"
              :key="opt.value"
              type="button"
              @click="form.divisionType = opt.value"
              :class="[
                'w-full flex items-center gap-4 p-4 rounded-xl border-2 text-left transition-all',
                form.divisionType === opt.value
                  ? 'border-emerald-500 bg-emerald-50'
                  : 'border-gray-200 hover:border-gray-300'
              ]"
            >
              <div :class="[
                'w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0',
                form.divisionType === opt.value ? 'bg-emerald-100' : 'bg-gray-100'
              ]">
                {{ opt.icon }}
              </div>
              <div class="flex-1">
                <div class="flex items-center justify-between">
                  <p class="font-semibold text-gray-900">{{ opt.label }}</p>
                  <span :class="[
                    'text-sm font-bold px-2 py-0.5 rounded-full',
                    form.divisionType === opt.value ? 'text-emerald-700 bg-emerald-100' : 'text-gray-400 bg-gray-100'
                  ]">{{ opt.count }} parts</span>
                </div>
                <p class="text-xs text-gray-500 mt-0.5">{{ opt.desc }}</p>
              </div>
              <div :class="[
                'w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0',
                form.divisionType === opt.value ? 'border-emerald-500 bg-emerald-500' : 'border-gray-300'
              ]">
                <div v-if="form.divisionType === opt.value" class="w-2 h-2 bg-white rounded-full"></div>
              </div>
            </button>
          </div>
        </div>

        <!-- Step 3: Confirm -->
        <div v-if="currentStep === 3">
          <h2 class="text-xl font-bold text-gray-900 mb-1">Confirm & Create</h2>
          <p class="text-gray-500 text-sm mb-6">Review your Khatmah settings</p>

          <div class="bg-gray-50 rounded-2xl p-5 space-y-3 mb-6">
            <div class="flex justify-between">
              <span class="text-sm text-gray-500">Title</span>
              <span class="text-sm font-medium text-gray-900">{{ form.title }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-sm text-gray-500">Division</span>
              <span class="text-sm font-medium text-gray-900">
                {{ divisionOptions.find(d => d.value === form.divisionType)?.label }}
              </span>
            </div>
            <div class="flex justify-between">
              <span class="text-sm text-gray-500">Parts</span>
              <span class="text-sm font-medium text-emerald-700">
                {{ divisionOptions.find(d => d.value === form.divisionType)?.count }} parts will be created
              </span>
            </div>
            <div class="flex justify-between">
              <span class="text-sm text-gray-500">Visibility</span>
              <span class="text-sm font-medium text-gray-900">
                {{ form.isPrivate ? '🔒 Private' : '🌐 Public' }}
              </span>
            </div>
          </div>

          <div v-if="error" class="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl">
            <p class="text-red-600 text-sm">{{ error }}</p>
          </div>
        </div>

        <!-- Navigation Buttons -->
        <div class="flex gap-3 mt-8">
          <button
            v-if="currentStep > 1"
            @click="currentStep--"
            type="button"
            class="flex-1 py-3 border-2 border-gray-200 text-gray-700 rounded-xl font-semibold text-sm hover:bg-gray-50 transition"
          >
            Back
          </button>
          <button
            v-if="currentStep < 3"
            @click="nextStep"
            type="button"
            :disabled="!canProceed"
            class="flex-1 py-3 bg-emerald-600 text-white rounded-xl font-semibold text-sm hover:bg-emerald-700 active:scale-95 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
          >
            Continue
          </button>
          <button
            v-if="currentStep === 3"
            @click="handleCreate"
            type="button"
            :disabled="creating"
            class="flex-1 py-3 bg-emerald-600 text-white rounded-xl font-semibold text-sm hover:bg-emerald-700 active:scale-95 transition-all disabled:opacity-60"
          >
            <span v-if="creating" class="flex items-center justify-center gap-2">
              <span class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              Creating...
            </span>
            <span v-else>✨ Create Khatmah</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useKhatmahStore } from '@/stores/khatmah'

const router = useRouter()
const khatmahStore = useKhatmahStore()

const currentStep = ref(1)
const creating = ref(false)
const error = ref('')

const form = ref({
  title: '',
  divisionType: 'juz',
  isPrivate: false,
})

const steps = ['Details', 'Division', 'Confirm']

const privacyOptions = [
  {
    value: false,
    icon: '🌐',
    label: 'Public',
    desc: 'Anyone with the link can join',
  },
  {
    value: true,
    icon: '🔒',
    label: 'Private',
    desc: 'Only people you invite can join',
  },
]

const divisionOptions = [
  {
    value: 'juz',
    icon: '📄',
    label: 'By Juz',
    count: 30,
    desc: 'Divide the Quran into 30 equal parts (Juz)',
  },
  {
    value: 'surah',
    icon: '📖',
    label: 'By Surah',
    count: 114,
    desc: 'Each person reads a complete Surah',
  },
  {
    value: 'hizb',
    icon: '📃',
    label: 'By Hizb',
    count: 60,
    desc: 'Divide the Quran into 60 Hizb parts',
  },
]

const canProceed = computed(() => {
  if (currentStep.value === 1) return form.value.title.trim().length > 0
  if (currentStep.value === 2) return !!form.value.divisionType
  return true
})

function nextStep() {
  if (canProceed.value) currentStep.value++
}

async function handleCreate() {
  error.value = ''
  creating.value = true
  try {
    const khatmah = await khatmahStore.createKhatmah(
      form.value.title,
      form.value.divisionType,
      form.value.isPrivate,
    )
    router.push(`/khatmah/${khatmah.id}`)
  } catch (err) {
    error.value = err.message || 'Failed to create Khatmah. Please try again.'
  } finally {
    creating.value = false
  }
}
</script>
