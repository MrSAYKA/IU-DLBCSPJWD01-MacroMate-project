<template>
  <div class="min-h-screen bg-chalk flex items-center justify-center p-4">
    <div class="w-full max-w-md bg-white rounded-2xl shadow-md p-8">
      <h1 class="text-2xl font-bold text-rubber text-center mb-1">MacroMate</h1>
      <p class="text-muted text-center text-sm mb-6">Setup required</p>

      <p class="text-sm text-muted mb-4">
        The app can't start because the Clerk publishable key it was given isn't valid. Sign-in
        is handled by Clerk, so the key has to be right.
      </p>

      <ol class="text-sm text-muted space-y-2 list-decimal list-inside">
        <li>
          Open <code class="bg-chalk-deep rounded px-1">frontend/.env</code> (or your host's
          environment variables).
        </li>
        <li>
          Remove <code class="bg-chalk-deep rounded px-1">VITE_CLERK_PUBLISHABLE_KEY</code> to use
          the project's built-in demo key, or set <code class="bg-chalk-deep rounded px-1">VITE_CLERK_PUBLISHABLE_KEY</code> to the
          publishable key from your Clerk dashboard (API keys). It starts with
          <code class="bg-chalk-deep rounded px-1">pk_test_</code> or
          <code class="bg-chalk-deep rounded px-1">pk_live_</code>.
        </li>
        <li>Restart the dev server.</li>
      </ol>

      <p class="text-xs text-muted mt-6">See the README for the full setup guide.</p>
    </div>
  </div>
</template>
