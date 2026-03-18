# ختمة (Ktimah) — Collective Quran Khatmah Platform

A production-ready web and mobile application for organizing and participating in collective Quran Khatmah (completion) sessions.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Vue 3 (Composition API, `<script setup>`), Vite |
| Styling | Tailwind CSS v4 |
| State | Pinia |
| Backend/DB | Supabase (Auth + PostgreSQL + Realtime) |
| Mobile | Capacitor.js (iOS & Android) |
| Quran API | Alquran.cloud API |

## Features

- 🔐 **Authentication** — Email/password sign-up and login via Supabase Auth
- 📚 **Dashboard** — View "My Khatmahs" and "Joined Khatmahs" with progress
- ✨ **Khatmah Creation Wizard** — Create by Surah (114), Juz (30), or Hizb (60)
- 🔗 **Shareable Links** — Unique `/join/[id]` URL for each Khatmah
- ⚡ **Real-time Updates** — Live grid updates via Supabase Realtime subscriptions
- 🟢 **Color-coded Parts** — Green (available), Yellow (claimed), Gray (completed), Blue (yours)
- 📖 **Quran Reader** — Beautiful Uthmani script rendering with proper Arabic typography
- 💾 **Auto-save Bookmark** — Intersection Observer tracks reading position, debounced save
- 📝 **Tafsir Modal** — Tap any Ayah to view Tafsir Al-Jalalayn in a bottom sheet
- ✅ **Completion FAB** — Floating button to mark part as completed
- 📱 **Mobile Ready** — Capacitor.js configuration for iOS and Android builds

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. Run the SQL from `supabase-schema.sql` in your Supabase SQL Editor
3. Copy `.env.example` to `.env` and fill in your credentials:

```bash
cp .env.example .env
```

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### 3. Run Development Server

```bash
npm run dev
```

### 4. Build for Production

```bash
npm run build
```

## Database Schema

Three tables are created by `supabase-schema.sql`:

| Table | Description |
|-------|-------------|
| `users` | User profiles (extends Supabase Auth) |
| `khatmahs` | Khatmah sessions with title, division type, privacy |
| `khatmah_parts` | Individual parts with status, claimed_by, last_read_ayah |

Row Level Security (RLS) is enabled on all tables.

## Mobile (Capacitor)

```bash
# Sync web assets to native projects
npm run mobile:sync

# Open in Xcode (iOS)
npm run mobile:ios

# Open in Android Studio
npm run mobile:android
```

## Project Structure

```
src/
├── views/
│   ├── AuthView.vue          # Login/Signup screen
│   ├── DashboardView.vue     # My & Joined Khatmahs
│   ├── CreateKhatmahView.vue # 3-step creation wizard
│   ├── KhatmahView.vue       # Realtime parts grid + claiming
│   ├── ReaderView.vue        # Quran reader with auto-save
│   └── NotFoundView.vue      # 404 page
├── stores/
│   ├── auth.js               # Pinia auth store
│   └── khatmah.js            # Pinia khatmah store
├── lib/
│   ├── supabase.js           # Supabase client
│   └── quran.js              # Alquran.cloud API + Surah data
├── components/
│   └── KhatmahProgressBar.vue
├── router/
│   └── index.js              # Vue Router with auth guards
└── main.js
```

## API Reference (Alquran.cloud)

- `GET /surah/{n}/quran-uthmani` — Surah Uthmani text
- `GET /juz/{n}/quran-uthmani` — Juz Uthmani text
- `GET /hizbQuarter/{n}/quran-uthmani` — Hizb quarter text
- `GET /ayah/{surah}:{ayah}/editions/quran-uthmani,en.jalalayn` — Tafsir
