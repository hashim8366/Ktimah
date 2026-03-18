import { defineStore } from 'pinia'
import { ref } from 'vue'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from './auth'

// Division type definitions
export const DIVISION_TYPES = {
  surah: { label: 'Surah', count: 114 },
  juz: { label: 'Juz', count: 30 },
  hizb: { label: 'Hizb', count: 60 },
}

export const useKhatmahStore = defineStore('khatmah', () => {
  const myKhatmahs = ref([])
  const joinedKhatmahs = ref([])
  const currentKhatmah = ref(null)
  const currentParts = ref([])
  const loading = ref(false)

  async function fetchMyKhatmahs() {
    const authStore = useAuthStore()
    if (!authStore.user) return

    loading.value = true
    const { data, error } = await supabase
      .from('khatmahs')
      .select('*')
      .eq('creator_id', authStore.user.id)
      .order('created_at', { ascending: false })

    loading.value = false
    if (error) throw error
    myKhatmahs.value = data || []
  }

  async function fetchJoinedKhatmahs() {
    const authStore = useAuthStore()
    if (!authStore.user) return

    const { data, error } = await supabase
      .from('khatmah_parts')
      .select('khatmah_id, khatmahs(*)')
      .eq('claimed_by', authStore.user.id)
      .not('khatmahs', 'is', null)

    if (error) throw error

    // De-duplicate by khatmah_id, excluding ones the user created
    const seen = new Set()
    joinedKhatmahs.value = (data || [])
      .filter((row) => {
        if (!row.khatmahs) return false
        if (seen.has(row.khatmah_id)) return false
        seen.add(row.khatmah_id)
        return true
      })
      .map((row) => row.khatmahs)
  }

  async function createKhatmah(title, divisionType, isPrivate) {
    const authStore = useAuthStore()
    if (!authStore.user) throw new Error('Not authenticated')

    // Create the khatmah
    const { data: khatmah, error } = await supabase
      .from('khatmahs')
      .insert({
        creator_id: authStore.user.id,
        title,
        division_type: divisionType,
        is_private: isPrivate,
      })
      .select()
      .single()

    if (error) throw error

    // Generate parts
    const count = DIVISION_TYPES[divisionType].count
    const parts = Array.from({ length: count }, (_, i) => ({
      khatmah_id: khatmah.id,
      part_number: i + 1,
      status: 'pending',
      claimed_by: null,
      last_read_ayah: null,
    }))

    const { error: partsError } = await supabase.from('khatmah_parts').insert(parts)
    if (partsError) throw partsError

    return khatmah
  }

  async function fetchKhatmah(id) {
    const { data, error } = await supabase
      .from('khatmahs')
      .select('*, users(display_name)')
      .eq('id', id)
      .single()

    if (error) throw error
    currentKhatmah.value = data
    return data
  }

  async function fetchKhatmahParts(khatmahId) {
    const { data, error } = await supabase
      .from('khatmah_parts')
      .select('*, users(display_name)')
      .eq('khatmah_id', khatmahId)
      .order('part_number', { ascending: true })

    if (error) throw error
    currentParts.value = data || []
    return data
  }

  async function claimPart(partId) {
    const authStore = useAuthStore()
    if (!authStore.user) throw new Error('Not authenticated')

    const { data, error } = await supabase
      .from('khatmah_parts')
      .update({
        claimed_by: authStore.user.id,
        status: 'reading',
      })
      .eq('id', partId)
      .eq('status', 'pending') // only claim if still pending
      .select()
      .single()

    if (error) throw error
    return data
  }

  async function unclaimPart(partId) {
    const authStore = useAuthStore()
    if (!authStore.user) throw new Error('Not authenticated')

    const { data, error } = await supabase
      .from('khatmah_parts')
      .update({
        claimed_by: null,
        status: 'pending',
        last_read_ayah: null,
      })
      .eq('id', partId)
      .eq('claimed_by', authStore.user.id)
      .select()
      .single()

    if (error) throw error
    return data
  }

  async function updateLastReadAyah(partId, ayahNumber) {
    const { error } = await supabase
      .from('khatmah_parts')
      .update({ last_read_ayah: ayahNumber })
      .eq('id', partId)

    if (error) throw error
  }

  async function completePart(partId) {
    const { data, error } = await supabase
      .from('khatmah_parts')
      .update({ status: 'completed' })
      .eq('id', partId)
      .select()
      .single()

    if (error) throw error
    return data
  }

  function subscribeToKhatmahParts(khatmahId, callback) {
    return supabase
      .channel(`khatmah_parts:${khatmahId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'khatmah_parts',
          filter: `khatmah_id=eq.${khatmahId}`,
        },
        (payload) => {
          callback(payload)
        },
      )
      .subscribe()
  }

  return {
    myKhatmahs,
    joinedKhatmahs,
    currentKhatmah,
    currentParts,
    loading,
    fetchMyKhatmahs,
    fetchJoinedKhatmahs,
    createKhatmah,
    fetchKhatmah,
    fetchKhatmahParts,
    claimPart,
    unclaimPart,
    updateLastReadAyah,
    completePart,
    subscribeToKhatmahParts,
  }
})
