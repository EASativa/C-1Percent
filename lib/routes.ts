import type { Session } from '@supabase/supabase-js';
import type { Profile } from './types';

export type Destino = {
  grupo: '(auth)' | '(onboarding)' | '(app)';
  ruta: string;
};

/** Decide a qué zona de la app corresponde el usuario. null = aún cargando. */
export function destino(
  session: Session | null,
  profile: Profile | null,
  profileLoaded: boolean
): Destino | null {
  if (!session) return { grupo: '(auth)', ruta: '/login' };
  if (!profileLoaded) return null;
  if (!profile?.onboarding_completado) return { grupo: '(onboarding)', ruta: '/step1' };
  return { grupo: '(app)', ruta: '/week' };
}
