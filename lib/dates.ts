import { diaSemanaDe, sumarDias } from './productivity';

export const DIAS_CORTO = ['L', 'M', 'X', 'J', 'V', 'S', 'D'] as const;
export const DIAS_NOMBRE = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'] as const;

/** Fecha local de hoy como 'YYYY-MM-DD' (no UTC: evita saltos de día por la zona horaria). */
export function hoyLocal(): string {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

/** Lunes de la semana a la que pertenece `fecha`. */
export function lunesDe(fecha: string): string {
  return sumarDias(fecha, -diaSemanaDe(fecha));
}

/** Número de día del mes de una fecha 'YYYY-MM-DD'. */
export function diaDelMes(fecha: string): number {
  return Number(fecha.slice(8, 10));
}

const MESES_CORTO = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const DIAS_LARGO = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

/** '2025-01-06' → '6 – 12 ene' (o '27 ene – 2 feb' si cruza de mes). */
export function formatearRango(inicio: string): string {
  const fin = sumarDias(inicio, 6);
  const m1 = MESES_CORTO[Number(inicio.slice(5, 7)) - 1];
  const m2 = MESES_CORTO[Number(fin.slice(5, 7)) - 1];
  const d1 = diaDelMes(inicio);
  const d2 = diaDelMes(fin);
  return m1 === m2 ? `${d1} – ${d2} ${m1}` : `${d1} ${m1} – ${d2} ${m2}`;
}

/** '2025-01-06' → 'Lunes 6 ene'. */
export function etiquetaDia(fecha: string): string {
  const mes = MESES_CORTO[Number(fecha.slice(5, 7)) - 1];
  return `${DIAS_LARGO[diaSemanaDe(fecha)]} ${diaDelMes(fecha)} ${mes}`;
}
