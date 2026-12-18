// Tipos de dominio compartidos por UI, store y lógica de productividad.

export enum Pilar {
  DISCIPLINA = 'disciplina',
  PRIORIDADES = 'prioridades',
  EXTRAS = 'extras',
}

/** Día de la semana: 0 = Lunes ... 6 = Domingo */
export type DiaSemana = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface Activity {
  id: string;
  user_id: string;
  nombre: string;
  pilar: Pilar;
  dias_semana: DiaSemana[];
  /** Formato 'HH:MM:SS' (tipo time de Postgres) o null */
  horario: string | null;
  /** Solo Prioridades (1-100). null en Disciplina y Extras */
  peso: number | null;
  activa: boolean;
  created_at: string;
}

export type NewActivity = Pick<Activity, 'nombre' | 'pilar' | 'dias_semana' | 'horario' | 'peso'>;

export interface DayLog {
  id: string;
  user_id: string;
  activity_id: string;
  /** 'YYYY-MM-DD' */
  fecha: string;
  cumplido: boolean;
  es_extra: boolean;
  created_at: string;
}

export interface Profile {
  id: string;
  objetivo: string | null;
  horas_sueno: number | null;
  onboarding_completado: boolean;
  created_at: string;
}

export interface DayResult {
  fecha: string;
  /** 0-100 */
  prioridades: number;
  /** 0-10 */
  extras: number;
  /** 0-110 */
  total: number;
  disciplinaCumplidas: number;
  disciplinaTotal: number;
}

export interface WeekStats {
  dias: DayResult[];
  promedio: number;
  mejorDia: DayResult | null;
  diasCompletos: number;
}
