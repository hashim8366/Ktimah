<template>
  <div class="min-h-screen bg-[#f8f7f2] flex items-center justify-center p-4">
    <div class="text-center">
      <span class="text-6xl mb-4 block">🔍</span>
      <h1 class="text-2xl font-bold text-gray-900 mb-2">Page Not Found</h1>
      <p class="text-gray-500 mb-6">The page you're looking for doesn't exist.</p>
      <router-link
        to="/dashboard"
        class="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 text-white rounded-xl font-semibold hover:bg-emerald-700 transition"
      >
        ← Back to Dashboard
      </router-link>
    </div>
  </div>
</template>
