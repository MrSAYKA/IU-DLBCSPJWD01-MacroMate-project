<template>
  <div class="min-h-screen bg-gray-50 flex items-center justify-center p-4">
    <div class="w-full max-w-md bg-white rounded-2xl shadow-md p-8">
      <h1 class="text-2xl font-bold text-purple-900 text-center mb-1">MacroMate</h1>
      <p class="text-gray-400 text-center text-sm mb-6">Setup required</p>

      <p class="text-sm text-gray-600 mb-4">
        The app can't start because no valid Clerk publishable key was found. Sign-in is handled
        by Clerk, so the key is required.
      </p>

      <ol class="text-sm text-gray-600 space-y-2 list-decimal list-inside">
        <li>
          Copy <code class="bg-gray-100 rounded px-1">frontend/.env.example</code> to
          <code class="bg-gray-100 rounded px-1">frontend/.env</code>.
        </li>
        <li>
          Set <code class="bg-gray-100 rounded px-1">VITE_CLERK_PUBLISHABLE_KEY</code> to the
          publishable key from your Clerk dashboard (API keys). It starts with
          <code class="bg-gray-100 rounded px-1">pk_test_</code> or
          <code class="bg-gray-100 rounded px-1">pk_live_</code>.
        </li>
        <li>Restart the dev server.</li>
      </ol>

      <p class="text-xs text-gray-400 mt-6">See the README for the full setup guide.</p>
    </div>
  </div>
</template>
