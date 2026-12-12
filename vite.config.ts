import { defineConfig } from 'vitest/config';
import { svelte } from '@sveltejs/vite-plugin-svelte';

export default defineConfig({
  // Chemins relatifs : le site fonctionne sous n'importe quel sous-dossier (GitHub Pages).
  base: './',
  plugins: [svelte()],
  test: { include: ['tests/**/*.test.ts'] },
});
