import { NewActivity, Pilar } from './types';

export type PlantillaKey = 'esencial' | 'equilibrada' | 'vacia';

export interface Plantilla {
  key: PlantillaKey;
  titulo: string;
  descripcion: string;
  actividades: NewActivity[];
}

const LAB: NewActivity['dias_semana'] = [0, 1, 2, 3, 4];
const TODOS: NewActivity['dias_semana'] = [0, 1, 2, 3, 4, 5, 6];

export const PLANTILLAS: Plantilla[] = [
  {
    key: 'esencial',
    titulo: 'Esencial',
    descripcion: '3 prioridades, 1 hábito y 1 extra. Ideal para empezar sin fricción.',
    actividades: [
      { nombre: 'Tarea más importante', pilar: Pilar.PRIORIDADES, dias_semana: LAB, horario: null, peso: 50 },
      { nombre: 'Segunda prioridad', pilar: Pilar.PRIORIDADES, dias_semana: LAB, horario: null, peso: 30 },
      { nombre: 'Tercera prioridad', pilar: Pilar.PRIORIDADES, dias_semana: LAB, horario: null, peso: 20 },
      { nombre: 'Dormir a mi hora', pilar: Pilar.DISCIPLINA, dias_semana: TODOS, horario: '22:30:00', peso: null },
      { nombre: 'Leer 20 minutos', pilar: Pilar.EXTRAS, dias_semana: TODOS, horario: null, peso: null },
    ],
  },
  {
    key: 'equilibrada',
    titulo: 'Equilibrada',
    descripcion: 'Trabajo profundo, ejercicio y hábitos de cuidado personal.',
    actividades: [
      { nombre: 'Trabajo profundo (2h)', pilar: Pilar.PRIORIDADES, dias_semana: LAB, horario: '09:00:00', peso: 40 },
      { nombre: 'Ejercicio', pilar: Pilar.PRIORIDADES, dias_semana: [0, 2, 4], horario: '18:00:00', peso: 30 },
      { nombre: 'Planificar el día', pilar: Pilar.PRIORIDADES, dias_semana: LAB, horario: '08:30:00', peso: 30 },
      { nombre: 'Beber 2L de agua', pilar: Pilar.DISCIPLINA, dias_semana: TODOS, horario: null, peso: null },
      { nombre: 'Meditar 10 min', pilar: Pilar.DISCIPLINA, dias_semana: TODOS, horario: '07:00:00', peso: null },
      { nombre: 'Dormir a mi hora', pilar: Pilar.DISCIPLINA, dias_semana: TODOS, horario: '22:30:00', peso: null },
      { nombre: 'Aprender algo nuevo', pilar: Pilar.EXTRAS, dias_semana: TODOS, horario: null, peso: null },
      { nombre: 'Caminar 30 min', pilar: Pilar.EXTRAS, dias_semana: [5, 6], horario: null, peso: null },
    ],
  },
  {
    key: 'vacia',
    titulo: 'En blanco',
    descripcion: 'Empieza desde cero y crea tus propias actividades.',
    actividades: [],
  },
];

export function getPlantilla(key: PlantillaKey): Plantilla {
  return PLANTILLAS.find((p) => p.key === key) ?? PLANTILLAS[0];
}
