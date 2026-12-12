/* Pictogrammes des médaillons de la barre rapide (tracés 24 × 24). La classe « p » = forme pleine. */
export const GLYPHES: Record<string, string> = {
  trident: '<path d="M12 22V4M5 4v5a7 7 0 0 0 14 0V4M3.4 6 5 3.6 6.6 6M10.4 4.4 12 2l1.6 2.4M17.4 6 19 3.6 20.6 6"/>',
  soleil:
    '<circle cx="12" cy="12" r="3.2" class="p"/><path d="M12 2.5v4M12 17.5v4M2.5 12h4M17.5 12h4M5.3 5.3l2.8 2.8M15.9 15.9l2.8 2.8M18.7 5.3l-2.8 2.8M8.1 15.9l-2.8 2.8"/>',
  etincelles:
    '<path class="p" d="M12 2.5l1.9 5.1 5.1 1.9-5.1 1.9L12 16.5l-1.9-5.1L5 9.5l5.1-1.9zM5.5 14.5l.9 2.3 2.3.9-2.3.9-.9 2.3-.9-2.3-2.3-.9 2.3-.9zM18.5 14.5l.9 2.3 2.3.9-2.3.9-.9 2.3-.9-2.3-2.3-.9 2.3-.9z"/>',
  bouclier: '<path d="M12 3l7 2.5V11c0 5-3 8.5-7 10-4-1.5-7-5-7-10V5.5z"/><path d="M12 8v7M8.5 11.5h7"/>',
  epee: '<path d="M12 2.5 14 6v8h3.5M6.5 14H10V6l2-3.5M12 14v7.5M9.5 18.5h5"/>',
  eclair: '<path class="p" d="M13.5 2 5 13.5h5.5L9.5 22 19 10h-5.5z"/>',
  oeil: '<path d="M2 12s3.8-6.5 10-6.5S22 12 22 12s-3.8 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="2.8" class="p"/>',
  fleche: '<path d="M12 3l6.5 7.5H14V21h-4V10.500H5.5z"/>',
  coeur: '<path d="M12 20.5S4.5 16 3 10.5A4.8 4.8 0 0 1 12 7.5a4.8 4.8 0 0 1 9 3C19.5 16 12 20.5 12 20.5z"/>',
};
