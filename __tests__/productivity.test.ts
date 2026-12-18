import {
  calcularDia,
  calcularSemana,
  diaSemanaDe,
  separarPorPilar,
  sumarDias,
} from '../lib/productivity';
import { Activity, DayLog, Pilar } from '../lib/types';

const act = (id: string, pilar: Pilar, dias: Activity['dias_semana'], peso: number | null = null, activa = true): Activity => ({
  id, user_id: 'u1', nombre: id, pilar, dias_semana: dias, horario: null, peso, activa, created_at: '',
});
const log = (activity_id: string, fecha: string, cumplido = true): DayLog => ({
  id: `${activity_id}-${fecha}`, user_id: 'u1', activity_id, fecha, cumplido, es_extra: false, created_at: '',
});

const LUNES = '2025-01-06'; // lunes
const todos = [0, 1, 2, 3, 4, 5, 6] as Activity['dias_semana'];

describe('fechas', () => {
  it('detecta lunes y domingo', () => {
    expect(diaSemanaDe('2025-01-06')).toBe(0);
    expect(diaSemanaDe('2025-01-12')).toBe(6);
  });
  it('suma días cruzando mes', () => {
    expect(sumarDias('2025-01-31', 1)).toBe('2025-02-01');
  });
});

describe('separarPorPilar', () => {
  it('filtra por día y por activa', () => {
    const acts = [
      act('d1', Pilar.DISCIPLINA, [0]),
      act('p1', Pilar.PRIORIDADES, [1], 50),
      act('p2', Pilar.PRIORIDADES, [0], 50, false),
      act('e1', Pilar.EXTRAS, [0]),
    ];
    const r = separarPorPilar(acts, LUNES);
    expect(r[Pilar.DISCIPLINA]).toHaveLength(1);
    expect(r[Pilar.PRIORIDADES]).toHaveLength(0);
    expect(r[Pilar.EXTRAS]).toHaveLength(1);
  });
});

describe('calcularDia', () => {
  const acts = [
    act('p1', Pilar.PRIORIDADES, todos, 60),
    act('p2', Pilar.PRIORIDADES, todos, 40),
    act('d1', Pilar.DISCIPLINA, todos),
    act('e1', Pilar.EXTRAS, todos),
    act('e2', Pilar.EXTRAS, todos),
    act('e3', Pilar.EXTRAS, todos),
  ];

  it('día vacío = 0', () => {
    expect(calcularDia({ fecha: LUNES, actividades: acts, logs: [] }).total).toBe(0);
  });
  it('suma pesos de prioridades cumplidas', () => {
    const r = calcularDia({ fecha: LUNES, actividades: acts, logs: [log('p1', LUNES)] });
    expect(r.prioridades).toBe(60);
    expect(r.total).toBe(60);
  });
  it('ignora logs no cumplidos y de otras fechas', () => {
    const r = calcularDia({
      fecha: LUNES, actividades: acts,
      logs: [log('p1', LUNES, false), log('p2', '2025-01-07')],
    });
    expect(r.total).toBe(0);
  });
  it('máximo 110 con todo cumplido (extras topadas en 10)', () => {
    const logs = ['p1', 'p2', 'e1', 'e2', 'e3'].map((id) => log(id, LUNES));
    const r = calcularDia({ fecha: LUNES, actividades: acts, logs });
    expect(r.prioridades).toBe(100);
    expect(r.extras).toBe(10);
    expect(r.total).toBe(110);
  });
  it('topa prioridades en 100 si los pesos suman de más', () => {
    const exceso = [act('a', Pilar.PRIORIDADES, todos, 70), act('b', Pilar.PRIORIDADES, todos, 70)];
    const r = calcularDia({ fecha: LUNES, actividades: exceso, logs: [log('a', LUNES), log('b', LUNES)] });
    expect(r.prioridades).toBe(100);
  });
  it('disciplina no suma al % pero se cuenta', () => {
    const r = calcularDia({ fecha: LUNES, actividades: acts, logs: [log('d1', LUNES)] });
    expect(r.total).toBe(0);
    expect(r.disciplinaCumplidas).toBe(1);
    expect(r.disciplinaTotal).toBe(1);
  });
});

describe('calcularSemana', () => {
  it('promedio, mejor día y días completos', () => {
    const acts = [act('p1', Pilar.PRIORIDADES, todos, 100)];
    const logs = [log('p1', '2025-01-06'), log('p1', '2025-01-08')];
    const s = calcularSemana(LUNES, acts, logs);
    expect(s.dias).toHaveLength(7);
    expect(s.promedio).toBe(29); // 200 / 7 = 28.57
    expect(s.diasCompletos).toBe(2);
    expect(s.mejorDia?.total).toBe(100);
  });
  it('semana vacía no tiene mejor día', () => {
    expect(calcularSemana(LUNES, [], []).mejorDia).toBeNull();
  });
});

import { resumenHistorial } from '../lib/productivity';
import type { DayResult } from '../lib/types';

const dr = (fecha: string, total: number): DayResult => ({
  fecha, prioridades: Math.min(total, 100), extras: Math.max(0, total - 100),
  total, disciplinaCumplidas: 0, disciplinaTotal: 0,
});

describe('resumenHistorial', () => {
  it('calcula promedio, tendencia y conteos', () => {
    const dias = [
      ...Array.from({ length: 7 }, (_, i) => dr(`2025-01-0${i + 1}`, 10)),
      ...Array.from({ length: 7 }, (_, i) => dr(`2025-01-${String(i + 8).padStart(2, '0')}`, i === 6 ? 100 : 20)),
    ];
    const r = resumenHistorial(dias);
    expect(r.diasActivos).toBe(14);
    expect(r.diasCompletos).toBe(1);
    expect(r.mejor?.total).toBe(100);
    expect(r.tendencia).toBe(21); // (6*20+100)/7=31.43 - 10
  });
  it('sin datos', () => {
    const r = resumenHistorial([]);
    expect(r.promedio).toBe(0);
    expect(r.mejor).toBeNull();
    expect(r.tendencia).toBeNull();
  });
});
