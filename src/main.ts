import '@fontsource/alegreya/latin-400.css';
import '@fontsource/alegreya/latin-400-italic.css';
import '@fontsource/alegreya/latin-700.css';
import '@fontsource/im-fell-english-sc/latin-400.css';
import '@fontsource/grenze-gotisch/latin-600.css';
import './styles/base.css';
import { mount } from 'svelte';
import { FICHES, ficheDemandee, lireDerniere } from './personnages';

/* Une adresse par personnage : …/#korgun. Sans personnage désigné et à plusieurs fiches, on laisse choisir. */
const id = ficheDemandee(location.hash, lireDerniere);
const cible = document.getElementById('app')!;
if (id) {
  document.title = FICHES[id].personnage.identite.nom;
  void import('./App.svelte').then((m) => mount(m.default, { target: cible }));
} else {
  void import('./Choix.svelte').then((m) => mount(m.default, { target: cible }));
}
addEventListener('hashchange', () => location.reload());

/* Hors ligne : seulement sur le vrai site (pas dans un cadre d'aperçu, pas en développement). */
if (import.meta.env.PROD && 'serviceWorker' in navigator && window.top === window) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
