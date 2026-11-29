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

/**
 * "Modo de carga": en algunos ejercicios (mancuernas, máquinas, discos
 * por lado de una barra) el peso anotado puede ser el TOTAL que se
 * levanta, o solo lo que se carga POR LADO de una barra -- en cuyo caso
 * el total real es (peso_por_lado x 2) + peso de la barra. "20 por
 * lado" con barra de 20kg son en realidad 60kg totales, no 20.
 */
export const MODO_CARGA_TOTAL    = 'total';
export const MODO_CARGA_POR_LADO = 'por_lado';

// Barra olimpica estandar: 20kg (gimnasios en kg) o 45lb (convencion
// usual en gimnasios que miden en libras; no es la conversion exacta de
// 20kg, es el estandar real de esas barras).
export const BARRA_DEFAULT_KG = 20;
export const BARRA_DEFAULT_LB = 45;

export function pesoBarraPorDefecto(unidad?: string | null): number {
  return esLb(unidad) ? BARRA_DEFAULT_LB : BARRA_DEFAULT_KG;
}

/**
 * Valor o lista ya resuelta a TOTAL real, segun el modo de carga. En
 * modo "total" (o ausente) se devuelve tal cual; en "por_lado" cada
 * valor se multiplica por 2 y se le suma el peso de la barra (el
 * indicado, o el de por defecto segun unidad).
 */
export function pesoTotalLista(
  valor?: string | null,
  modoCarga?: string | null,
  pesoBarra?: string | null,
  unidad?: string | null,
): string {
  if (valor === null || valor === undefined || valor === '') return valor ?? '';
  if (modoCarga !== MODO_CARGA_POR_LADO) return valor;
  const barraNum = parseFloat(String(pesoBarra));
  const barra = Number.isNaN(barraNum) ? pesoBarraPorDefecto(unidad) : barraNum;
  return String(valor)
    .split(',')
    .map((tok) => {
      const t = tok.trim();
      if (t === '') return t;
      const n = parseFloat(t);
      if (Number.isNaN(n)) return t;
      return String(redondear1(n * 2 + barra));
    })
    .join(',');
}
