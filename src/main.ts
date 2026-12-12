import '@fontsource/alegreya/latin-400.css';
import '@fontsource/alegreya/latin-400-italic.css';
import '@fontsource/alegreya/latin-700.css';
import '@fontsource/im-fell-english-sc/latin-400.css';
import '@fontsource/grenze-gotisch/latin-600.css';
import './styles/base.css';
import { mount } from 'svelte';
import App from './App.svelte';

mount(App, { target: document.getElementById('app')! });

/* Hors ligne : seulement sur le vrai site (pas dans un cadre d'aperçu, pas en développement). */
if (import.meta.env.PROD && 'serviceWorker' in navigator && window.top === window) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
