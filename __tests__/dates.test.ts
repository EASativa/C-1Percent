import { diaDelMes, lunesDe } from '../lib/dates';

describe('dates', () => {
  it('lunesDe devuelve el lunes de la semana', () => {
    expect(lunesDe('2025-01-08')).toBe('2025-01-06');
    expect(lunesDe('2025-01-06')).toBe('2025-01-06');
    expect(lunesDe('2025-01-12')).toBe('2025-01-06');
  });
  it('lunesDe cruza meses', () => {
    expect(lunesDe('2025-02-02')).toBe('2025-01-27');
  });
  it('diaDelMes', () => {
    expect(diaDelMes('2025-03-09')).toBe(9);
  });
});

import { etiquetaDia, formatearRango } from '../lib/dates';

describe('etiquetas', () => {
  it('formatearRango', () => {
    expect(formatearRango('2025-01-06')).toBe('6 – 12 ene');
    expect(formatearRango('2025-01-27')).toBe('27 ene – 2 feb');
  });
  it('etiquetaDia', () => {
    expect(etiquetaDia('2025-01-06')).toBe('Lunes 6 ene');
  });
});
