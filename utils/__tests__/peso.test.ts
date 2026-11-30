import { describe, expect, it } from '@jest/globals';
import {
  KG_POR_LB,
  convertirPeso,
  convertirListaPeso,
  equivalenciaPeso,
  repartirPorSerie,
  MODO_CARGA_TOTAL,
  MODO_CARGA_POR_LADO,
  BARRA_DEFAULT_KG,
  BARRA_DEFAULT_LB,
  pesoBarraPorDefecto,
  pesoTotalLista,
} from '../peso';

describe('convertirPeso', () => {
  it('misma unidad: devuelve el número tal cual', () => {
    expect(convertirPeso(60, 'kg', 'kg')).toBe(60);
    expect(convertirPeso(60, 'lb', 'lb')).toBe(60);
  });
  it('kg -> lb y lb -> kg, redondeado a 1 decimal', () => {
    expect(convertirPeso(60, 'kg', 'lb')).toBeCloseTo(132.3, 1);
    expect(convertirPeso(100, 'lb', 'kg')).toBeCloseTo(45.4, 1);
  });
  it("unidad ausente se asume 'kg'", () => {
    expect(convertirPeso(60, undefined, 'lb')).toBeCloseTo(132.3, 1);
    expect(convertirPeso(60, 'kg', undefined)).toBe(60);
  });
  it('NaN se devuelve tal cual, sin reventar', () => {
    expect(convertirPeso(NaN, 'kg', 'lb')).toBe(NaN);
  });
});

describe('convertirListaPeso', () => {
  it('vacío/null/undefined: todas se normalizan a cadena vacía', () => {
    expect(convertirListaPeso(null, 'kg', 'lb')).toBe('');
    expect(convertirListaPeso(undefined, 'kg', 'lb')).toBe('');
    expect(convertirListaPeso('', 'kg', 'lb')).toBe('');
  });
  it('misma unidad: no toca el valor', () => {
    expect(convertirListaPeso('60,65,70', 'kg', 'kg')).toBe('60,65,70');
  });
  it('convierte cada valor de una lista, conservando la cantidad', () => {
    const out = convertirListaPeso('60,65,70', 'kg', 'lb');
    expect(out.split(',')).toHaveLength(3);
    expect(parseFloat(out.split(',')[0])).toBeCloseTo(132.3, 1);
  });
  it('un solo valor (sin comas) se convierte igual', () => {
    expect(parseFloat(convertirListaPeso('60', 'kg', 'lb'))).toBeCloseTo(132.3, 1);
  });
  it('token no numérico se deja tal cual dentro de la lista', () => {
    expect(convertirListaPeso('60,BW,70', 'kg', 'lb').split(',')[1]).toBe('BW');
  });
  it('tolera espacios alrededor de las comas al convertir', () => {
    const out = convertirListaPeso(' 60 , 65 ', 'kg', 'lb').split(',').map(parseFloat);
    expect(out[0]).toBeCloseTo(132.3, 1);
    expect(out[1]).toBeCloseTo(143.3, 1);
  });
});

describe('equivalenciaPeso', () => {
  it('vacío/null/undefined -> cadena vacía', () => {
    expect(equivalenciaPeso(null, 'kg')).toBe('');
    expect(equivalenciaPeso(undefined, 'kg')).toBe('');
    expect(equivalenciaPeso('', 'kg')).toBe('');
  });
  it('kg -> muestra el equivalente en lb, y viceversa', () => {
    expect(parseFloat(equivalenciaPeso('60', 'kg'))).toBeCloseTo(132.3, 1);
    expect(parseFloat(equivalenciaPeso('100', 'lb'))).toBeCloseTo(45.4, 1);
  });
});

describe('repartirPorSerie', () => {
  it('valor vacío/null: arreglo de n cadenas vacías', () => {
    expect(repartirPorSerie(null, 3)).toEqual(['', '', '']);
    expect(repartirPorSerie('', 3)).toEqual(['', '', '']);
  });
  it('valor único: se repite en las n series', () => {
    expect(repartirPorSerie('60', 3)).toEqual(['60', '60', '60']);
  });
  it('lista con exactamente n valores: uno por serie', () => {
    expect(repartirPorSerie('60,65,70', 3)).toEqual(['60', '65', '70']);
  });
  it('lista con menos valores que series: repite el último', () => {
    expect(repartirPorSerie('60,65', 4)).toEqual(['60', '65', '65', '65']);
  });
  it('lista con más valores que series: toma los primeros n', () => {
    expect(repartirPorSerie('60,65,70,75', 2)).toEqual(['60', '65']);
  });
  it('n inválido (0, null, undefined) se trata como 1', () => {
    expect(repartirPorSerie('60', 0)).toEqual(['60']);
    expect(repartirPorSerie('60', null as unknown as number)).toEqual(['60']);
  });
});

describe('pesoBarraPorDefecto', () => {
  it('kg -> 20, lb -> 45', () => {
    expect(pesoBarraPorDefecto('kg')).toBe(BARRA_DEFAULT_KG);
    expect(pesoBarraPorDefecto('lb')).toBe(BARRA_DEFAULT_LB);
  });
  it('unidad ausente se asume kg', () => {
    expect(pesoBarraPorDefecto(undefined)).toBe(BARRA_DEFAULT_KG);
  });
});

describe('pesoTotalLista', () => {
  it('vacío/null/undefined: se normalizan a cadena vacía', () => {
    expect(pesoTotalLista(null, MODO_CARGA_POR_LADO, '20', 'kg')).toBe('');
    expect(pesoTotalLista(undefined, MODO_CARGA_POR_LADO, '20', 'kg')).toBe('');
    expect(pesoTotalLista('', MODO_CARGA_POR_LADO, '20', 'kg')).toBe('');
  });
  it("modo 'total' (o ausente): devuelve el valor tal cual, sin tocar la barra", () => {
    expect(pesoTotalLista('60,65', MODO_CARGA_TOTAL, '20', 'kg')).toBe('60,65');
    expect(pesoTotalLista('60', undefined, '20', 'kg')).toBe('60');
  });
  it("'por_lado' con peso de barra explícito: (valor x 2) + barra", () => {
    expect(pesoTotalLista('20', MODO_CARGA_POR_LADO, '20', 'kg')).toBe('60');
    expect(pesoTotalLista('20,25', MODO_CARGA_POR_LADO, '10', 'kg')).toBe('50,60');
  });
  it("'por_lado' sin peso de barra (o inválido): usa el default según unidad", () => {
    expect(pesoTotalLista('20', MODO_CARGA_POR_LADO, '', 'kg')).toBe('60');
    expect(pesoTotalLista('20', MODO_CARGA_POR_LADO, 'no-numero', 'kg')).toBe('60');
    expect(pesoTotalLista('20', MODO_CARGA_POR_LADO, undefined, 'lb')).toBe('85');
  });
  it('token no numérico dentro de la lista se deja tal cual', () => {
    expect(pesoTotalLista('20,BW', MODO_CARGA_POR_LADO, '20', 'kg')).toBe('60,BW');
  });
});

describe('KG_POR_LB', () => {
  it('es el factor de conversión estándar (1 lb en kg)', () => {
    expect(KG_POR_LB).toBeCloseTo(0.453592, 6);
  });
});
