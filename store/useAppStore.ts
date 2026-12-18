import type { Session } from '@supabase/supabase-js';
import { create } from 'zustand';
import { hoyLocal, lunesDe } from '../lib/dates';
import { calcularDia, sumarDias } from '../lib/productivity';
import { supabase } from '../lib/supabase';
import { getPlantilla, PlantillaKey } from '../lib/templates';
import { Activity, DayLog, DayResult, NewActivity, Pilar, Profile } from '../lib/types';

export interface AuthResult {
  error?: string;
  needsConfirmation?: boolean;
}

type ProfilePatch = Partial<Pick<Profile, 'objetivo' | 'horas_sueno' | 'onboarding_completado'>>;

function traducirError(msg: string): string {
  const m = msg.toLowerCase();
  if (m.includes('invalid login credentials')) return 'Email o contraseña incorrectos.';
  if (m.includes('already registered')) return 'Ya existe una cuenta con ese email.';
  if (m.includes('email not confirmed')) return 'Confirma tu email antes de entrar.';
  if (m.includes('rate limit')) return 'Demasiados intentos. Espera unos minutos.';
  if (m.includes('network') || m.includes('fetch')) return 'Sin conexión. Revisa tu internet.';
  return msg;
}

interface AppState {
  // Estado
  initialized: boolean;
  session: Session | null;
  profile: Profile | null;
  profileLoaded: boolean;
  actividades: Activity[];
  logs: DayLog[];
  weekStart: string;
  selectedDate: string;
  historial: DayResult[];
  loadingWeek: boolean;
  error: string | null;

  // Ciclo de vida y auth
  init: () => () => void;
  applySession: (session: Session | null) => Promise<void>;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signUp: (email: string, password: string) => Promise<AuthResult>;
  signOut: () => Promise<void>;

  // Perfil / onboarding
  loadProfile: () => Promise<void>;
  updateProfile: (patch: ProfilePatch) => Promise<string | null>;
  applyTemplate: (key: PlantillaKey) => Promise<string | null>;

  // Semana
  setSelectedDate: (fecha: string) => void;
  shiftWeek: (delta: number) => Promise<void>;
  goToToday: () => Promise<void>;
  refreshWeek: () => Promise<void>;

  // Actividades
  createActivity: (input: NewActivity) => Promise<string | null>;
  updateActivity: (id: string, patch: Partial<NewActivity>) => Promise<string | null>;
  deleteActivity: (id: string) => Promise<string | null>;
  toggleLog: (activityId: string, fecha: string) => Promise<void>;

  // Historial
  loadHistorial: (dias?: number) => Promise<void>;

  clearError: () => void;
}

const hoy = hoyLocal();

export const useAppStore = create<AppState>((set, get) => ({
  initialized: false,
  session: null,
  profile: null,
  profileLoaded: false,
  actividades: [],
  logs: [],
  weekStart: lunesDe(hoy),
  selectedDate: hoy,
  historial: [],
  loadingWeek: false,
  error: null,

  // ───────── Ciclo de vida ─────────
  init: () => {
    let activo = true;
    const { data } = supabase.auth.onAuthStateChange((_evento, session) => {
      // No hacer await de llamadas a Supabase dentro del callback (puede bloquear el cliente)
      setTimeout(() => {
        if (activo) void get().applySession(session);
      }, 0);
    });
    void supabase.auth
      .getSession()
      .then(({ data: { session } }) => get().applySession(session))
      .catch(() => undefined)
      .finally(() => {
        if (activo) set({ initialized: true });
      });
    return () => {
      activo = false;
      data.subscription.unsubscribe();
    };
  },

  applySession: async (session) => {
    const prevId = get().session?.user.id;
    if (!session) {
      set({
        session: null, profile: null, profileLoaded: true,
        actividades: [], logs: [], historial: [],
      });
      return;
    }
    const mismoUsuario = prevId === session.user.id;
    set({ session, profileLoaded: mismoUsuario ? get().profileLoaded : false });
    if (mismoUsuario && get().profileLoaded) return; // refresco de token
    await get().loadProfile();
  },

  signIn: async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    return error ? { error: traducirError(error.message) } : {};
  },

  signUp: async (email, password) => {
    const { data, error } = await supabase.auth.signUp({ email: email.trim(), password });
    if (error) return { error: traducirError(error.message) };
    // Con confirmación de email activada, un email ya registrado devuelve identities vacías
    if (data.user && data.user.identities?.length === 0) {
      return { error: 'Ya existe una cuenta con ese email.' };
    }
    return data.session ? {} : { needsConfirmation: true };
  },

  signOut: async () => {
    await supabase.auth.signOut();
    // applySession(null) se dispara por el listener, pero limpiamos ya para evitar parpadeos
    await get().applySession(null);
  },

  // ───────── Perfil ─────────
  loadProfile: async () => {
    const uid = get().session?.user.id;
    if (!uid) return;
    const { data, error } = await supabase.from('profiles').select('*').eq('id', uid).maybeSingle();
    if (error) {
      set({ profileLoaded: true, error: traducirError(error.message) });
      return;
    }
    if (data) {
      set({ profile: data as Profile, profileLoaded: true });
      return;
    }
    // Fallback si el trigger no creó el perfil
    const creado = await supabase.from('profiles').upsert({ id: uid }).select().single();
    set({ profile: (creado.data as Profile | null) ?? null, profileLoaded: true });
  },

  updateProfile: async (patch) => {
    const uid = get().session?.user.id;
    if (!uid) return 'Sesión no válida.';
    const { data, error } = await supabase
      .from('profiles')
      .upsert({ id: uid, ...patch })
      .select()
      .single();
    if (error) return traducirError(error.message);
    set({ profile: data as Profile });
    return null;
  },

  applyTemplate: async (key) => {
    const uid = get().session?.user.id;
    if (!uid) return 'Sesión no válida.';
    const { actividades } = getPlantilla(key);
    if (actividades.length === 0) return null;
    const rows = actividades.map((a) => ({ ...a, user_id: uid }));
    const { data, error } = await supabase.from('activities').insert(rows).select();
    if (error) return traducirError(error.message);
    set((s) => ({ actividades: [...s.actividades, ...(data as Activity[])] }));
    return null;
  },

  // ───────── Semana ─────────
  setSelectedDate: (fecha) => set({ selectedDate: fecha }),

  shiftWeek: async (delta) => {
    const { weekStart, selectedDate } = get();
    set({
      weekStart: sumarDias(weekStart, 7 * delta),
      selectedDate: sumarDias(selectedDate, 7 * delta),
    });
    await get().refreshWeek();
  },

  goToToday: async () => {
    const h = hoyLocal();
    set({ weekStart: lunesDe(h), selectedDate: h });
    await get().refreshWeek();
  },

  refreshWeek: async () => {
    const uid = get().session?.user.id;
    if (!uid) return;
    const inicio = get().weekStart;
    const fin = sumarDias(inicio, 6);
    set({ loadingWeek: true });
    const [acts, logs] = await Promise.all([
      supabase.from('activities').select('*').eq('activa', true).order('created_at'),
      supabase.from('day_logs').select('*').gte('fecha', inicio).lte('fecha', fin),
    ]);
    const err = acts.error ?? logs.error;
    set({
      loadingWeek: false,
      ...(err
        ? { error: traducirError(err.message) }
        : { actividades: acts.data as Activity[], logs: logs.data as DayLog[] }),
    });
  },

  // ───────── Actividades ─────────
  createActivity: async (input) => {
    const uid = get().session?.user.id;
    if (!uid) return 'Sesión no válida.';
    const { data, error } = await supabase
      .from('activities')
      .insert({ ...input, user_id: uid })
      .select()
      .single();
    if (error) return traducirError(error.message);
    set((s) => ({ actividades: [...s.actividades, data as Activity] }));
    return null;
  },

  updateActivity: async (id, patch) => {
    const { data, error } = await supabase
      .from('activities')
      .update(patch)
      .eq('id', id)
      .select()
      .single();
    if (error) return traducirError(error.message);
    set((s) => ({
      actividades: s.actividades.map((a) => (a.id === id ? (data as Activity) : a)),
    }));
    return null;
  },

  deleteActivity: async (id) => {
    const { error } = await supabase.from('activities').delete().eq('id', id);
    if (error) return traducirError(error.message);
    set((s) => ({
      actividades: s.actividades.filter((a) => a.id !== id),
      logs: s.logs.filter((l) => l.activity_id !== id),
    }));
    return null;
  },

  toggleLog: async (activityId, fecha) => {
    const uid = get().session?.user.id;
    if (!uid) return;
    const previos = get().logs;
    const existente = previos.find((l) => l.activity_id === activityId && l.fecha === fecha);
    const cumplido = !(existente?.cumplido ?? false);
    const esExtra =
      get().actividades.find((a) => a.id === activityId)?.pilar === Pilar.EXTRAS;

    // Actualización optimista: la UI responde al instante
    const optimista: DayLog = existente
      ? { ...existente, cumplido }
      : {
          id: `tmp-${activityId}-${fecha}`,
          user_id: uid,
          activity_id: activityId,
          fecha,
          cumplido,
          es_extra: esExtra,
          created_at: new Date().toISOString(),
        };
    set({
      logs: existente ? previos.map((l) => (l === existente ? optimista : l)) : [...previos, optimista],
    });

    const { data, error } = await supabase
      .from('day_logs')
      .upsert(
        { user_id: uid, activity_id: activityId, fecha, cumplido, es_extra: esExtra },
        { onConflict: 'user_id,activity_id,fecha' }
      )
      .select()
      .single();

    if (error || !data) {
      set({ logs: previos, error: error ? traducirError(error.message) : 'No se pudo guardar.' });
      return;
    }
    set((s) => ({
      logs: s.logs.map((l) =>
        l.activity_id === activityId && l.fecha === fecha ? (data as DayLog) : l
      ),
    }));
  },

  // ───────── Historial ─────────
  loadHistorial: async (dias = 30) => {
    const uid = get().session?.user.id;
    if (!uid) return;
    const fin = hoyLocal();
    const inicio = sumarDias(fin, -(dias - 1));
    const [acts, logs] = await Promise.all([
      supabase.from('activities').select('*').order('created_at'),
      supabase.from('day_logs').select('*').gte('fecha', inicio).lte('fecha', fin),
    ]);
    const err = acts.error ?? logs.error;
    if (err) {
      set({ error: traducirError(err.message) });
      return;
    }
    const actividades = acts.data as Activity[];
    const registros = logs.data as DayLog[];
    const historial = Array.from({ length: dias }, (_, i) =>
      calcularDia({ fecha: sumarDias(inicio, i), actividades, logs: registros })
    );
    set({ historial });
  },

  clearError: () => set({ error: null }),
}));
