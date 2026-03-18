<template>
  <div class="min-h-screen bg-[#faf9f4] flex flex-col">
    <!-- Nav -->
    <nav class="bg-white border-b border-gray-100 sticky top-0 z-40 shadow-sm shrink-0">
      <div class="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <button
            @click="router.back()"
            class="p-2 rounded-lg hover:bg-gray-100 transition text-gray-500"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div>
            <h1 class="font-bold text-gray-900 leading-tight text-sm">
              {{ partTitle }}
            </h1>
            <p v-if="part" class="text-xs text-gray-400">
              <span v-if="part.last_read_ayah">Last read: Ayah {{ part.last_read_ayah }}</span>
              <span v-else>Reading...</span>
            </p>
          </div>
        </div>
        <!-- Font size controls -->
        <div class="flex items-center gap-1">
          <button
            @click="fontSize = Math.max(1, fontSize - 0.1)"
            class="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 transition text-gray-500 text-lg font-bold"
          >−</button>
          <button
            @click="fontSize = Math.min(2.5, fontSize + 0.1)"
            class="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 transition text-gray-500 text-lg font-bold"
          >+</button>
        </div>
      </div>
    </nav>

    <!-- Loading -->
    <div v-if="loading" class="flex-1 flex items-center justify-center">
      <div class="text-center">
        <div class="w-10 h-10 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
        <p class="text-gray-400 text-sm">Loading Quran text...</p>
      </div>
    </div>

    <!-- Error -->
    <div v-else-if="loadError" class="flex-1 flex items-center justify-center p-4">
      <div class="text-center">
        <p class="text-red-500 mb-3">{{ loadError }}</p>
        <button @click="loadContent" class="text-emerald-600 text-sm hover:underline">Try again</button>
      </div>
    </div>

    <!-- Reader Content -->
    <div
      v-else-if="ayahs.length > 0"
      ref="readerEl"
      class="flex-1 overflow-y-auto"
      @scroll="handleScroll"
    >
      <div class="max-w-3xl mx-auto px-4 py-6 pb-32">
        <!-- Bismillah (for non-Tawbah surahs when reading surah mode) -->
        <div
          v-if="showBismillah"
          class="text-center mb-6"
        >
          <p class="text-2xl text-emerald-800" style="font-family: 'Amiri Quran', serif; direction: rtl;">
            بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ
          </p>
        </div>

        <!-- Surah headers (for juz/hizb that span multiple surahs) -->
        <template v-for="(group, idx) in groupedAyahs" :key="idx">
          <div v-if="group.surahInfo" class="mt-6 mb-4 first:mt-0">
            <div class="bg-emerald-700 text-white text-center py-3 px-6 rounded-2xl">
              <p class="text-xl font-bold" style="font-family: 'Amiri Quran', serif;">
                سُورَةُ {{ group.surahInfo.arabic }}
              </p>
              <p class="text-emerald-200 text-sm mt-0.5">{{ group.surahInfo.english }} • {{ group.surahInfo.ayahs }} Ayahs</p>
            </div>
            <!-- Bismillah for each surah in juz/hizb mode -->
            <div v-if="group.surahInfo.number !== 9 && (divisionType !== 'surah')" class="text-center mt-4 mb-2">
              <p class="text-xl text-emerald-800" style="font-family: 'Amiri Quran', serif; direction: rtl;">
                بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ
              </p>
            </div>
          </div>

          <!-- Ayahs rendered inline (flowing text style) -->
          <p class="arabic-text leading-loose mb-4" :style="{ fontSize: `${fontSize}rem` }">
            <span
              v-for="ayah in group.ayahs"
              :key="ayah.numberInQuran"
              :data-ayah="ayah.numberInSurah"
              :data-surah="ayah.surah?.number || ayah.surah"
              :data-global="ayah.numberInQuran"
              @click="openTafsir(ayah)"
              class="cursor-pointer hover:bg-emerald-50 hover:text-emerald-800 rounded px-0.5 transition-colors"
            >
              {{ ayah.text }}&nbsp;<span class="ayah-number" :style="{ fontSize: `${fontSize * 0.6}rem` }">﴿{{ toArabicNum(ayah.numberInSurah) }}﴾</span>&nbsp;
            </span>
          </p>
        </template>
      </div>
    </div>

    <!-- Floating Action Button - Mark Complete -->
    <div v-if="!loading && ayahs.length > 0 && part?.status !== 'completed'" class="fixed bottom-6 left-0 right-0 flex justify-center px-4 z-30">
      <button
        @click="handleComplete"
        :disabled="completing"
        class="flex items-center gap-2 px-6 py-3.5 bg-emerald-600 text-white rounded-2xl font-bold shadow-xl shadow-emerald-300/50 hover:bg-emerald-700 active:scale-95 transition-all disabled:opacity-70"
      >
        <span v-if="completing" class="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
        <svg v-else class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
        </svg>
        {{ completing ? 'Saving...' : 'Mark as Completed' }}
      </button>
    </div>

    <!-- Tafsir Bottom Sheet -->
    <Transition name="slide-up">
      <div
        v-if="tafsirModal.open"
        class="fixed inset-0 z-50 flex items-end"
        @click.self="tafsirModal.open = false"
      >
        <div class="absolute inset-0 bg-black/40 backdrop-blur-sm" @click="tafsirModal.open = false"></div>
        <div class="relative w-full bg-white rounded-t-3xl max-h-[75vh] flex flex-col shadow-2xl">
          <!-- Handle -->
          <div class="flex justify-center pt-3 pb-1 shrink-0">
            <div class="w-10 h-1 bg-gray-200 rounded-full"></div>
          </div>

          <!-- Header -->
          <div class="px-5 pb-3 border-b border-gray-100 shrink-0">
            <div class="flex items-center justify-between">
              <div>
                <h3 class="font-bold text-gray-900">Tafsir</h3>
                <p class="text-xs text-gray-500 mt-0.5" v-if="tafsirModal.surahName">
                  {{ tafsirModal.surahName }} • Ayah {{ tafsirModal.ayahNumber }}
                </p>
              </div>
              <button
                @click="tafsirModal.open = false"
                class="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 transition"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <!-- Arabic Ayah -->
            <p
              v-if="tafsirModal.arabicText"
              class="mt-3 text-right leading-loose text-gray-800"
              style="font-family: 'Amiri Quran', serif; font-size: 1.3rem; direction: rtl;"
            >
              {{ tafsirModal.arabicText }}
            </p>
          </div>

          <!-- Tafsir content -->
          <div class="flex-1 overflow-y-auto px-5 py-4">
            <div v-if="tafsirModal.loading" class="flex items-center justify-center py-8">
              <div class="w-8 h-8 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
            </div>
            <div v-else-if="tafsirModal.error" class="text-center py-8">
              <p class="text-red-500 text-sm">{{ tafsirModal.error }}</p>
            </div>
            <div v-else>
              <p class="text-sm text-gray-500 uppercase tracking-wide font-medium mb-2">Tafsir Al-Jalalayn</p>
              <p class="text-gray-700 text-sm leading-relaxed">{{ tafsirModal.tafsirText }}</p>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useKhatmahStore } from '@/stores/khatmah'
import {
  fetchSurahAyahs,
  fetchJuzAyahs,
  fetchHizbAyahs,
  fetchAyahTafsir,
  SURAH_NAMES,
  getPartLabel,
} from '@/lib/quran'
import { supabase } from '@/lib/supabase'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const khatmahStore = useKhatmahStore()

const part = ref(null)
const khatmah = ref(null)
const ayahs = ref([])
const loading = ref(true)
const loadError = ref('')
const completing = ref(false)
const readerEl = ref(null)
const fontSize = ref(1.6)

// Debounce timer for auto-save
let autoSaveTimer = null
// Intersection observer for tracking ayahs
let observer = null

const tafsirModal = ref({
  open: false,
  loading: false,
  error: '',
  surahName: '',
  ayahNumber: null,
  arabicText: '',
  tafsirText: '',
  surahNumber: null,
})

const divisionType = computed(() => khatmah.value?.division_type)

const partTitle = computed(() => {
  if (!part.value || !khatmah.value) return 'Reading...'
  return getPartLabel(khatmah.value.division_type, part.value.part_number)
})

const showBismillah = computed(() => {
  if (divisionType.value !== 'surah') return false
  if (!part.value) return false
  return part.value.part_number !== 9 // No bismillah for Tawbah
})

// Group ayahs by surah for display
const groupedAyahs = computed(() => {
  if (!ayahs.value.length) return []

  if (divisionType.value === 'surah') {
    // Single surah - just one group, no header
    return [{ surahInfo: null, ayahs: ayahs.value }]
  }

  // Group by surah
  const groups = []
  let currentSurah = null
  let currentGroup = null

  for (const ayah of ayahs.value) {
    const surahNum = ayah.surah?.number || (typeof ayah.surah === 'number' ? ayah.surah : null)
    if (surahNum !== currentSurah) {
      currentSurah = surahNum
      const surahInfo = SURAH_NAMES.find((s) => s.number === surahNum) || null
      currentGroup = { surahInfo, ayahs: [] }
      groups.push(currentGroup)
    }
    currentGroup.ayahs.push(ayah)
  }

  return groups
})

onMounted(async () => {
  await loadContent()
})

onUnmounted(() => {
  observer?.disconnect()
  clearTimeout(autoSaveTimer)
})

async function loadContent() {
  loading.value = true
  loadError.value = ''

  try {
    const partId = route.params.partId

    // Fetch part details
    const { data: partData, error: partError } = await supabase
      .from('khatmah_parts')
      .select('*, khatmahs(*)')
      .eq('id', partId)
      .single()

    if (partError) throw partError
    part.value = partData
    khatmah.value = partData.khatmahs

    // Verify ownership
    if (partData.claimed_by !== authStore.user?.id) {
      throw new Error('You have not claimed this part.')
    }

    // Fetch Quran content
    let quranData
    const pn = partData.part_number
    if (khatmah.value.division_type === 'surah') {
      quranData = await fetchSurahAyahs(pn)
    } else if (khatmah.value.division_type === 'juz') {
      quranData = await fetchJuzAyahs(pn)
    } else {
      quranData = await fetchHizbAyahs(pn)
    }

    ayahs.value = quranData?.ayahs || []

    // Auto-scroll to last read ayah
    if (partData.last_read_ayah) {
      await nextTick()
      scrollToAyah(partData.last_read_ayah)
    }

    // Set up intersection observer for auto-save
    await nextTick()
    setupAyahObserver()
  } catch (err) {
    loadError.value = err.message || 'Failed to load content'
  } finally {
    loading.value = false
  }
}

function setupAyahObserver() {
  observer?.disconnect()

  observer = new IntersectionObserver(
    (entries) => {
      let maxAyah = 0
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const ayahNum = parseInt(entry.target.dataset.ayah)
          if (ayahNum > maxAyah) maxAyah = ayahNum
        }
      })
      if (maxAyah > 0) {
        scheduleAutoSave(maxAyah)
      }
    },
    {
      root: readerEl.value,
      rootMargin: '0px',
      threshold: 0.5,
    },
  )

  // Observe all ayah spans
  const ayahSpans = readerEl.value?.querySelectorAll('[data-ayah]') || []
  ayahSpans.forEach((el) => observer.observe(el))
}

function handleScroll() {
  // Additional scroll handling if needed
}

function scheduleAutoSave(ayahNumber) {
  clearTimeout(autoSaveTimer)
  autoSaveTimer = setTimeout(async () => {
    if (!part.value) return
    try {
      await khatmahStore.updateLastReadAyah(part.value.id, ayahNumber)
      if (part.value) {
        part.value = { ...part.value, last_read_ayah: ayahNumber }
      }
    } catch (err) {
      console.error('Auto-save failed:', err.message)
    }
  }, 1000) // Debounce 1 second
}

function scrollToAyah(ayahNumber) {
  if (!readerEl.value) return
  const el = readerEl.value.querySelector(`[data-ayah="${ayahNumber}"]`)
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }
}

async function openTafsir(ayah) {
  const surahNum = ayah.surah?.number || (typeof ayah.surah === 'number' ? ayah.surah : null)
  const ayahNum = ayah.numberInSurah

  if (!surahNum || !ayahNum) return

  const surahInfo = SURAH_NAMES.find((s) => s.number === surahNum)

  tafsirModal.value = {
    open: true,
    loading: true,
    error: '',
    surahName: surahInfo ? `${surahInfo.arabic} (${surahInfo.english})` : `Surah ${surahNum}`,
    ayahNumber: ayahNum,
    arabicText: ayah.text,
    tafsirText: '',
    surahNumber: surahNum,
  }

  try {
    const data = await fetchAyahTafsir(surahNum, ayahNum)
    // data is array: [uthmani, tafsir]
    const tafsirEdition = data.find((d) => d.edition?.identifier === 'en.jalalayn')
    tafsirModal.value.tafsirText = tafsirEdition?.text || 'Tafsir not available for this Ayah.'
  } catch (err) {
    tafsirModal.value.error = 'Failed to load Tafsir. Please try again.'
  } finally {
    tafsirModal.value.loading = false
  }
}

async function handleComplete() {
  completing.value = true
  try {
    await khatmahStore.completePart(part.value.id)
    router.push(`/khatmah/${khatmah.value.id}`)
  } catch (err) {
    console.error('Failed to complete part:', err.message)
  } finally {
    completing.value = false
  }
}

function toArabicNum(n) {
  return n.toString().replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d])
}
</script>
