/**
 * Alquran.cloud API integration
 * Docs: https://alquran.cloud/api
 */

const BASE_URL = 'https://api.alquran.cloud/v1'

// Juz to Surah/Ayah mapping (start ayah for each juz)
const JUZ_BOUNDARIES = [
  { surah: 1, ayah: 1 },   // Juz 1
  { surah: 2, ayah: 142 }, // Juz 2
  { surah: 2, ayah: 253 }, // Juz 3
  { surah: 3, ayah: 92 },  // Juz 4
  { surah: 4, ayah: 24 },  // Juz 5
  { surah: 4, ayah: 147 }, // Juz 6
  { surah: 5, ayah: 82 },  // Juz 7
  { surah: 6, ayah: 111 }, // Juz 8
  { surah: 7, ayah: 87 },  // Juz 9
  { surah: 8, ayah: 41 },  // Juz 10
  { surah: 9, ayah: 93 },  // Juz 11
  { surah: 11, ayah: 6 },  // Juz 12
  { surah: 12, ayah: 52 }, // Juz 13
  { surah: 15, ayah: 1 },  // Juz 14
  { surah: 17, ayah: 1 },  // Juz 15
  { surah: 18, ayah: 75 }, // Juz 16
  { surah: 21, ayah: 1 },  // Juz 17
  { surah: 23, ayah: 1 },  // Juz 18
  { surah: 25, ayah: 21 }, // Juz 19
  { surah: 27, ayah: 56 }, // Juz 20
  { surah: 29, ayah: 46 }, // Juz 21
  { surah: 33, ayah: 31 }, // Juz 22
  { surah: 36, ayah: 28 }, // Juz 23
  { surah: 39, ayah: 32 }, // Juz 24
  { surah: 41, ayah: 47 }, // Juz 25
  { surah: 46, ayah: 1 },  // Juz 26
  { surah: 51, ayah: 31 }, // Juz 27
  { surah: 58, ayah: 1 },  // Juz 28
  { surah: 67, ayah: 1 },  // Juz 29
  { surah: 78, ayah: 1 },  // Juz 30
]

// Surah names in Arabic and English
export const SURAH_NAMES = [
  { number: 1, arabic: 'الفاتحة', english: 'Al-Fatihah', ayahs: 7 },
  { number: 2, arabic: 'البقرة', english: 'Al-Baqarah', ayahs: 286 },
  { number: 3, arabic: 'آل عمران', english: 'Aal-Imran', ayahs: 200 },
  { number: 4, arabic: 'النساء', english: 'An-Nisa', ayahs: 176 },
  { number: 5, arabic: 'المائدة', english: 'Al-Maidah', ayahs: 120 },
  { number: 6, arabic: 'الأنعام', english: 'Al-Anam', ayahs: 165 },
  { number: 7, arabic: 'الأعراف', english: 'Al-Araf', ayahs: 206 },
  { number: 8, arabic: 'الأنفال', english: 'Al-Anfal', ayahs: 75 },
  { number: 9, arabic: 'التوبة', english: 'At-Tawbah', ayahs: 129 },
  { number: 10, arabic: 'يونس', english: 'Yunus', ayahs: 109 },
  { number: 11, arabic: 'هود', english: 'Hud', ayahs: 123 },
  { number: 12, arabic: 'يوسف', english: 'Yusuf', ayahs: 111 },
  { number: 13, arabic: 'الرعد', english: 'Ar-Rad', ayahs: 43 },
  { number: 14, arabic: 'إبراهيم', english: 'Ibrahim', ayahs: 52 },
  { number: 15, arabic: 'الحجر', english: 'Al-Hijr', ayahs: 99 },
  { number: 16, arabic: 'النحل', english: 'An-Nahl', ayahs: 128 },
  { number: 17, arabic: 'الإسراء', english: 'Al-Isra', ayahs: 111 },
  { number: 18, arabic: 'الكهف', english: 'Al-Kahf', ayahs: 110 },
  { number: 19, arabic: 'مريم', english: 'Maryam', ayahs: 98 },
  { number: 20, arabic: 'طه', english: 'Taha', ayahs: 135 },
  { number: 21, arabic: 'الأنبياء', english: 'Al-Anbiya', ayahs: 112 },
  { number: 22, arabic: 'الحج', english: 'Al-Hajj', ayahs: 78 },
  { number: 23, arabic: 'المؤمنون', english: 'Al-Muminun', ayahs: 118 },
  { number: 24, arabic: 'النور', english: 'An-Nur', ayahs: 64 },
  { number: 25, arabic: 'الفرقان', english: 'Al-Furqan', ayahs: 77 },
  { number: 26, arabic: 'الشعراء', english: 'Ash-Shuara', ayahs: 227 },
  { number: 27, arabic: 'النمل', english: 'An-Naml', ayahs: 93 },
  { number: 28, arabic: 'القصص', english: 'Al-Qasas', ayahs: 88 },
  { number: 29, arabic: 'العنكبوت', english: 'Al-Ankabut', ayahs: 69 },
  { number: 30, arabic: 'الروم', english: 'Ar-Rum', ayahs: 60 },
  { number: 31, arabic: 'لقمان', english: 'Luqman', ayahs: 34 },
  { number: 32, arabic: 'السجدة', english: 'As-Sajdah', ayahs: 30 },
  { number: 33, arabic: 'الأحزاب', english: 'Al-Ahzab', ayahs: 73 },
  { number: 34, arabic: 'سبأ', english: 'Saba', ayahs: 54 },
  { number: 35, arabic: 'فاطر', english: 'Fatir', ayahs: 45 },
  { number: 36, arabic: 'يس', english: 'Ya-Sin', ayahs: 83 },
  { number: 37, arabic: 'الصافات', english: 'As-Saffat', ayahs: 182 },
  { number: 38, arabic: 'ص', english: 'Sad', ayahs: 88 },
  { number: 39, arabic: 'الزمر', english: 'Az-Zumar', ayahs: 75 },
  { number: 40, arabic: 'غافر', english: 'Ghafir', ayahs: 85 },
  { number: 41, arabic: 'فصلت', english: 'Fussilat', ayahs: 54 },
  { number: 42, arabic: 'الشورى', english: 'Ash-Shura', ayahs: 53 },
  { number: 43, arabic: 'الزخرف', english: 'Az-Zukhruf', ayahs: 89 },
  { number: 44, arabic: 'الدخان', english: 'Ad-Dukhan', ayahs: 59 },
  { number: 45, arabic: 'الجاثية', english: 'Al-Jathiyah', ayahs: 37 },
  { number: 46, arabic: 'الأحقاف', english: 'Al-Ahqaf', ayahs: 35 },
  { number: 47, arabic: 'محمد', english: 'Muhammad', ayahs: 38 },
  { number: 48, arabic: 'الفتح', english: 'Al-Fath', ayahs: 29 },
  { number: 49, arabic: 'الحجرات', english: 'Al-Hujurat', ayahs: 18 },
  { number: 50, arabic: 'ق', english: 'Qaf', ayahs: 45 },
  { number: 51, arabic: 'الذاريات', english: 'Adh-Dhariyat', ayahs: 60 },
  { number: 52, arabic: 'الطور', english: 'At-Tur', ayahs: 49 },
  { number: 53, arabic: 'النجم', english: 'An-Najm', ayahs: 62 },
  { number: 54, arabic: 'القمر', english: 'Al-Qamar', ayahs: 55 },
  { number: 55, arabic: 'الرحمن', english: 'Ar-Rahman', ayahs: 78 },
  { number: 56, arabic: 'الواقعة', english: 'Al-Waqiah', ayahs: 96 },
  { number: 57, arabic: 'الحديد', english: 'Al-Hadid', ayahs: 29 },
  { number: 58, arabic: 'المجادلة', english: 'Al-Mujadila', ayahs: 22 },
  { number: 59, arabic: 'الحشر', english: 'Al-Hashr', ayahs: 24 },
  { number: 60, arabic: 'الممتحنة', english: 'Al-Mumtahanah', ayahs: 13 },
  { number: 61, arabic: 'الصف', english: 'As-Saf', ayahs: 14 },
  { number: 62, arabic: 'الجمعة', english: 'Al-Jumuah', ayahs: 11 },
  { number: 63, arabic: 'المنافقون', english: 'Al-Munafiqun', ayahs: 11 },
  { number: 64, arabic: 'التغابن', english: 'At-Taghabun', ayahs: 18 },
  { number: 65, arabic: 'الطلاق', english: 'At-Talaq', ayahs: 12 },
  { number: 66, arabic: 'التحريم', english: 'At-Tahrim', ayahs: 12 },
  { number: 67, arabic: 'الملك', english: 'Al-Mulk', ayahs: 30 },
  { number: 68, arabic: 'القلم', english: 'Al-Qalam', ayahs: 52 },
  { number: 69, arabic: 'الحاقة', english: 'Al-Haqqah', ayahs: 52 },
  { number: 70, arabic: 'المعارج', english: 'Al-Maarij', ayahs: 44 },
  { number: 71, arabic: 'نوح', english: 'Nuh', ayahs: 28 },
  { number: 72, arabic: 'الجن', english: 'Al-Jinn', ayahs: 28 },
  { number: 73, arabic: 'المزمل', english: 'Al-Muzzammil', ayahs: 20 },
  { number: 74, arabic: 'المدثر', english: 'Al-Muddaththir', ayahs: 56 },
  { number: 75, arabic: 'القيامة', english: 'Al-Qiyamah', ayahs: 40 },
  { number: 76, arabic: 'الإنسان', english: 'Al-Insan', ayahs: 31 },
  { number: 77, arabic: 'المرسلات', english: 'Al-Mursalat', ayahs: 50 },
  { number: 78, arabic: 'النبأ', english: 'An-Naba', ayahs: 40 },
  { number: 79, arabic: 'النازعات', english: 'An-Naziat', ayahs: 46 },
  { number: 80, arabic: 'عبس', english: 'Abasa', ayahs: 42 },
  { number: 81, arabic: 'التكوير', english: 'At-Takwir', ayahs: 29 },
  { number: 82, arabic: 'الانفطار', english: 'Al-Infitar', ayahs: 19 },
  { number: 83, arabic: 'المطففين', english: 'Al-Mutaffifin', ayahs: 36 },
  { number: 84, arabic: 'الانشقاق', english: 'Al-Inshiqaq', ayahs: 25 },
  { number: 85, arabic: 'البروج', english: 'Al-Buruj', ayahs: 22 },
  { number: 86, arabic: 'الطارق', english: 'At-Tariq', ayahs: 17 },
  { number: 87, arabic: 'الأعلى', english: 'Al-Ala', ayahs: 19 },
  { number: 88, arabic: 'الغاشية', english: 'Al-Ghashiyah', ayahs: 26 },
  { number: 89, arabic: 'الفجر', english: 'Al-Fajr', ayahs: 30 },
  { number: 90, arabic: 'البلد', english: 'Al-Balad', ayahs: 20 },
  { number: 91, arabic: 'الشمس', english: 'Ash-Shams', ayahs: 15 },
  { number: 92, arabic: 'الليل', english: 'Al-Layl', ayahs: 21 },
  { number: 93, arabic: 'الضحى', english: 'Ad-Duha', ayahs: 11 },
  { number: 94, arabic: 'الشرح', english: 'Ash-Sharh', ayahs: 8 },
  { number: 95, arabic: 'التين', english: 'At-Tin', ayahs: 8 },
  { number: 96, arabic: 'العلق', english: 'Al-Alaq', ayahs: 19 },
  { number: 97, arabic: 'القدر', english: 'Al-Qadr', ayahs: 5 },
  { number: 98, arabic: 'البينة', english: 'Al-Bayyinah', ayahs: 8 },
  { number: 99, arabic: 'الزلزلة', english: 'Az-Zalzalah', ayahs: 8 },
  { number: 100, arabic: 'العاديات', english: 'Al-Adiyat', ayahs: 11 },
  { number: 101, arabic: 'القارعة', english: 'Al-Qariah', ayahs: 11 },
  { number: 102, arabic: 'التكاثر', english: 'At-Takathur', ayahs: 8 },
  { number: 103, arabic: 'العصر', english: 'Al-Asr', ayahs: 3 },
  { number: 104, arabic: 'الهمزة', english: 'Al-Humazah', ayahs: 9 },
  { number: 105, arabic: 'الفيل', english: 'Al-Fil', ayahs: 5 },
  { number: 106, arabic: 'قريش', english: 'Quraysh', ayahs: 4 },
  { number: 107, arabic: 'الماعون', english: 'Al-Maun', ayahs: 7 },
  { number: 108, arabic: 'الكوثر', english: 'Al-Kawthar', ayahs: 3 },
  { number: 109, arabic: 'الكافرون', english: 'Al-Kafirun', ayahs: 6 },
  { number: 110, arabic: 'النصر', english: 'An-Nasr', ayahs: 3 },
  { number: 111, arabic: 'المسد', english: 'Al-Masad', ayahs: 5 },
  { number: 112, arabic: 'الإخلاص', english: 'Al-Ikhlas', ayahs: 4 },
  { number: 113, arabic: 'الفلق', english: 'Al-Falaq', ayahs: 5 },
  { number: 114, arabic: 'الناس', english: 'An-Nas', ayahs: 6 },
]

/**
 * Fetch all ayahs for a specific Surah (Uthmani script)
 */
export async function fetchSurahAyahs(surahNumber) {
  const response = await fetch(`${BASE_URL}/surah/${surahNumber}/quran-uthmani`)
  if (!response.ok) throw new Error(`Failed to fetch Surah ${surahNumber}`)
  const data = await response.json()
  if (data.code !== 200) throw new Error(data.status)
  return data.data
}

/**
 * Fetch all ayahs for a specific Juz (Uthmani script)
 */
export async function fetchJuzAyahs(juzNumber) {
  const response = await fetch(`${BASE_URL}/juz/${juzNumber}/quran-uthmani`)
  if (!response.ok) throw new Error(`Failed to fetch Juz ${juzNumber}`)
  const data = await response.json()
  if (data.code !== 200) throw new Error(data.status)
  return data.data
}

/**
 * Fetch all ayahs for a specific Hizb (Uthmani script)
 * Hizbs are numbered 1-60. Each juz = 2 hizbs.
 */
export async function fetchHizbAyahs(hizbNumber) {
  // Alquran API uses rubu (quarter) which is hizb * 2
  // We use /hizbQuarter/{n} where n is hizbNumber * 2 - 1 to hizbNumber * 2
  const hizbStart = (hizbNumber - 1) * 2 + 1
  const hizbEnd = hizbNumber * 2

  const [res1, res2] = await Promise.all([
    fetch(`${BASE_URL}/hizbQuarter/${hizbStart}/quran-uthmani`),
    fetch(`${BASE_URL}/hizbQuarter/${hizbEnd}/quran-uthmani`),
  ])

  if (!res1.ok || !res2.ok) throw new Error(`Failed to fetch Hizb ${hizbNumber}`)

  const [d1, d2] = await Promise.all([res1.json(), res2.json()])
  if (d1.code !== 200 || d2.code !== 200) throw new Error('API error fetching Hizb')

  // Merge ayahs
  const ayahs1 = d1.data?.ayahs || []
  const ayahs2 = d2.data?.ayahs || []
  const allAyahs = [...ayahs1, ...ayahs2]

  // De-duplicate by numberInQuran
  const seen = new Set()
  const uniqueAyahs = allAyahs.filter((a) => {
    if (seen.has(a.numberInQuran)) return false
    seen.add(a.numberInQuran)
    return true
  })

  return {
    ...d1.data,
    ayahs: uniqueAyahs,
    numberOfAyahs: uniqueAyahs.length,
  }
}

/**
 * Fetch Tafsir for a specific ayah
 * Uses en.jalalayn edition for English tafsir
 */
export async function fetchAyahTafsir(surahNumber, ayahNumber) {
  const response = await fetch(
    `${BASE_URL}/ayah/${surahNumber}:${ayahNumber}/editions/quran-uthmani,en.jalalayn`,
  )
  if (!response.ok) throw new Error(`Failed to fetch Tafsir for ${surahNumber}:${ayahNumber}`)
  const data = await response.json()
  if (data.code !== 200) throw new Error(data.status)
  return data.data
}

/**
 * Get part label based on division type
 */
export function getPartLabel(divisionType, partNumber) {
  if (divisionType === 'surah') {
    const surah = SURAH_NAMES[partNumber - 1]
    return surah ? `${surah.arabic} (${surah.english})` : `Surah ${partNumber}`
  }
  if (divisionType === 'juz') {
    return `الجزء ${partNumber}`
  }
  if (divisionType === 'hizb') {
    return `الحزب ${partNumber}`
  }
  return `Part ${partNumber}`
}

/**
 * Get short label for grid display
 */
export function getPartShortLabel(divisionType, partNumber) {
  if (divisionType === 'surah') {
    const surah = SURAH_NAMES[partNumber - 1]
    return surah ? surah.arabic : `${partNumber}`
  }
  if (divisionType === 'juz') {
    return `ج${partNumber}`
  }
  if (divisionType === 'hizb') {
    return `ح${partNumber}`
  }
  return `${partNumber}`
}

export { JUZ_BOUNDARIES }
