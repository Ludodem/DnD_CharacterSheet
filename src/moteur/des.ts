import type { Des } from './types';

/** Lance un dé à `faces` faces : entier de 1 à faces. */
export type Rng = (faces: number) => number;

/** Dé réel : hasard cryptographique, sans biais de modulo. */
export const rngCrypto: Rng = (faces) => {
  const limite = Math.floor(0x100000000 / faces) * faces;
  const tampon = new Uint32Array(1);
  do {
    crypto.getRandomValues(tampon);
  } while (tampon[0] >= limite);
  return (tampon[0] % faces) + 1;
};

/** Dé pipé pour les tests : rend les valeurs données, dans l'ordre. */
export function rngFixe(valeurs: number[]): Rng {
  let i = 0;
  return (faces) => {
    if (i >= valeurs.length) throw new Error('rngFixe : plus de valeurs');
    const v = valeurs[i++];
    if (v < 1 || v > faces) throw new Error(`rngFixe : ${v} impossible sur un d${faces}`);
    return v;
  };
}

export function lancer(rng: Rng, des: Des): number[] {
  return Array.from({ length: des.n }, () => rng(des.d));
}

export const somme = (xs: number[]): number => xs.reduce((a, b) => a + b, 0);
