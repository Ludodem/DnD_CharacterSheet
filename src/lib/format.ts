export const signe = (n: number): string => (n < 0 ? '−' : '+') + Math.abs(n);
export const milliers = (n: number): string => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
export const virgule = (n: number): string => String(n).replace('.', ',');
export const borner = (n: number, min: number, max: number): number => Math.min(max, Math.max(min, n));
