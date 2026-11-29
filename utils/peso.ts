/**
 * utils/peso.ts — Conversion kg <-> lb y utilidades de "peso por serie".
 *
 * Mismo factor y misma convencion "lista separada por comas" que usa
 * gympro-web (ver src/utils/peso.js alla): un campo de peso puede traer un
 * solo valor ("60") o una lista "60,65,70" para series con cargas distintas.
 */

export const KG_POR_LB = 0.453592;

const esLb = (unidad?: string | null) => String(unidad || 'kg').toLowerCase().startsWith('lb');

const redondear1 = (n: number) => Math.round(n * 10) / 10;

/** Convierte un unico numero de una unidad a otra. */
export function convertirPeso(valor: number, deUnidad?: string | null, aUnidad?: string | null): number {
  if (Number.isNaN(valor)) return valor;
  if (esLb(deUnidad) === esLb(aUnidad)) return valor;
  return redondear1(esLb(deUnidad) ? valor * KG_POR_LB : valor / KG_POR_LB);
}

/**
 * Convierte un valor o una lista "60,65,70" completa de una unidad a otra.
 * Deja tal cual cualquier token no numerico (p. ej. "BW").
 */
export function convertirListaPeso(valor?: string | null, deUnidad?: string | null, aUnidad?: string | null): string {
  if (valor === null || valor === undefined || valor === '') return valor ?? '';
  if (esLb(deUnidad) === esLb(aUnidad)) return valor;
  return String(valor)
    .split(',')
    .map((tok) => {
      const t = tok.trim();
      if (t === '') return t;
      const n = parseFloat(t);
      if (Number.isNaN(n)) return t;
      return String(redondear1(esLb(deUnidad) ? n * KG_POR_LB : n / KG_POR_LB));
    })
    .join(',');
}

/** Equivalente en la otra unidad, solo para mostrar (no modifica el valor). */
export function equivalenciaPeso(valor?: string | null, unidad?: string | null): string {
  if (valor === null || valor === undefined || valor === '') return '';
  const otra = esLb(unidad) ? 'kg' : 'lb';
  return convertirListaPeso(valor, unidad, otra);
}

/**
 * Reparte un valor (unico o lista "60,65,70") en `n` series concretas.
 * Lista con >= n valores: toma los primeros n. Lista con < n: repite el
 * ultimo para completar. Valor unico o vacio: lo repite en las n series.
 */
export function repartirPorSerie(valor: string | number | null | undefined, n: number): string[] {
  const total = Math.max(1, n || 1);
  const partes = String(valor ?? '').split(',').map((t) => t.trim()).filter((t) => t !== '');
  if (partes.length === 0) return Array.from({ length: total }, () => '');
  return Array.from({ length: total }, (_, i) => partes[Math.min(i, partes.length - 1)]);
}
