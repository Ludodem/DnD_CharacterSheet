import { defineConfig } from 'vitest/config';
import type { Plugin } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

/**
 * Écrit sw.js à la fin de la construction : la liste des fichiers du site, pour que la fiche
 * s'ouvre sans réseau une fois installée sur le téléphone.
 */
function horsLigne(): Plugin {
  return {
    name: 'fiche-hors-ligne',
    apply: 'build',
    generateBundle(_, bundle) {
      const fichiers = ['./', 'manifest.webmanifest', 'icone-192.png', ...Object.keys(bundle).filter((f) => !f.endsWith('.woff') && f !== 'index.html')];
      const source = `const CACHE = 'fiche-${Date.now()}';
const FICHIERS = ${JSON.stringify(fichiers)};
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FICHIERS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((cles) => Promise.all(cles.filter((c) => c !== CACHE).map((c) => caches.delete(c)))).then(() => self.clients.claim()),
  );
});
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  // La page : le réseau d'abord, pour recevoir les mises à jour ; le cache sans réseau.
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).catch(() => caches.match('./', { cacheName: CACHE })));
    return;
  }
  // ignoreVary : certains serveurs varient selon l'origine, ce qui ferait manquer le cache.
  e.respondWith(caches.match(r, { ignoreVary: true }).then((c) => c ?? fetch(r)));
});
`;
      this.emitFile({ type: 'asset', fileName: 'sw.js', source });
    },
  };
}

export default defineConfig({
  // Chemins relatifs : le site fonctionne sous n'importe quel sous-dossier (GitHub Pages).
  base: './',
  plugins: [svelte(), horsLigne()],
  test: { include: ['tests/**/*.test.ts'] },
});
