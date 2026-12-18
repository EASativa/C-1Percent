import { Activity, DayLog, DayResult, DiaSemana, Pilar, WeekStats } from './types';

/** Tope de Prioridades en un día. */
export const MAX_PRIORIDADES = 100;
/** Tope de Extras en un día. */
export const MAX_EXTRAS = 10;
/** Puntos que aporta cada Extra cumplida (2 extras llegan al tope de +10%). */
export const PUNTOS_POR_EXTRA = 5;

export interface DiaInput {
  /** 'YYYY-MM-DD' */
  fecha: string;
  actividades: Activity[];
  logs: DayLog[];
}

/** Devuelve 0 (Lunes) ... 6 (Domingo) para una fecha 'YYYY-MM-DD', sin depender de la zona horaria. */
export function diaSemanaDe(fecha: string): DiaSemana {
  const [y, m, d] = fecha.split('-').map(Number);
  const jsDay = new Date(Date.UTC(y, m - 1, d)).getUTCDay(); // 0 = Domingo
  return ((jsDay + 6) % 7) as DiaSemana;
}

/** Suma días a una fecha 'YYYY-MM-DD'. */
export function sumarDias(fecha: string, dias: number): string {
  const [y, m, d] = fecha.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + dias)).toISOString().slice(0, 10);
}

/** Actividades activas programadas para esa fecha, agrupadas por pilar. */
export function separarPorPilar(
  actividades: Activity[],
  fecha: string
): Record<Pilar, Activity[]> {
  const dia = diaSemanaDe(fecha);
  const res: Record<Pilar, Activity[]> = {
    [Pilar.DISCIPLINA]: [],
    [Pilar.PRIORIDADES]: [],
    [Pilar.EXTRAS]: [],
  };
  for (const a of actividades) {
    if (a.activa && a.dias_semana.includes(dia)) res[a.pilar].push(a);
  }
  return res;
}

/**
 * % de productividad de un día:
 *  - Prioridades: suma de pesos cumplidos, máx 100.
 *  - Extras: PUNTOS_POR_EXTRA por cada una cumplida, máx 10.
 *  - Disciplina no suma al %, pero se reporta como cumplidas/total.
 */
export function calcularDia({ fecha, actividades, logs }: DiaInput): DayResult {
  const porPilar = separarPorPilar(actividades, fecha);
  const cumplidas = new Set(
    logs.filter((l) => l.fecha === fecha && l.cumplido).map((l) => l.activity_id)
  );

  const sumaPrioridades = porPilar[Pilar.PRIORIDADES]
    .filter((a) => cumplidas.has(a.id))
    .reduce((acc, a) => acc + (a.peso ?? 0), 0);
  const prioridades = Math.min(MAX_PRIORIDADES, sumaPrioridades);

  const extrasCumplidas = porPilar[Pilar.EXTRAS].filter((a) => cumplidas.has(a.id)).length;
  const extras = Math.min(MAX_EXTRAS, extrasCumplidas * PUNTOS_POR_EXTRA);

  return {
    fecha,
    prioridades,
    extras,
    total: prioridades + extras,
    disciplinaCumplidas: porPilar[Pilar.DISCIPLINA].filter((a) => cumplidas.has(a.id)).length,
    disciplinaTotal: porPilar[Pilar.DISCIPLINA].length,
  };
}

/** Calcula 7 días a partir del lunes `inicioSemana` ('YYYY-MM-DD'). */
export function calcularSemana(
  inicioSemana: string,
  actividades: Activity[],
  logs: DayLog[]
): WeekStats {
  const dias = Array.from({ length: 7 }, (_, i) =>
    calcularDia({ fecha: sumarDias(inicioSemana, i), actividades, logs })
  );
  const promedio = Math.round(dias.reduce((acc, d) => acc + d.total, 0) / dias.length);
  const mejorDia = dias.reduce<DayResult | null>(
    (best, d) => (best === null || d.total > best.total ? d : best),
    null
  );
  return {
    dias,
    promedio,
    mejorDia: mejorDia && mejorDia.total > 0 ? mejorDia : null,
    diasCompletos: dias.filter((d) => d.prioridades >= MAX_PRIORIDADES).length,
  };
}

export interface ResumenHistorial {
  promedio: number;
  mejor: DayResult | null;
  diasActivos: number;
  diasCompletos: number;
  /** Promedio de los últimos 7 días menos el de los 7 anteriores. null si no hay 14 días. */
  tendencia: number | null;
}

/** Métricas del gráfico de historial (por defecto, 30 días). */
export function resumenHistorial(dias: DayResult[]): ResumenHistorial {
  const prom = (xs: DayResult[]) =>
    xs.length === 0 ? 0 : xs.reduce((acc, d) => acc + d.total, 0) / xs.length;
  const ultimos = dias.slice(-7);
  const previos = dias.slice(-14, -7);
  const mejor = dias.reduce<DayResult | null>(
    (best, d) => (best === null || d.total > best.total ? d : best),
    null
  );
  return {
    promedio: Math.round(prom(dias)),
    mejor: mejor && mejor.total > 0 ? mejor : null,
    diasActivos: dias.filter((d) => d.total > 0).length,
    diasCompletos: dias.filter((d) => d.prioridades >= MAX_PRIORIDADES).length,
    tendencia:
      ultimos.length === 7 && previos.length === 7
        ? Math.round(prom(ultimos) - prom(previos))
        : null,
  };
}
