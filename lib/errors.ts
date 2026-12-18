/** Traduce los mensajes de error más comunes de Supabase Auth. */
export function traducirErrorAuth(mensaje: string): string {
  const m = mensaje.toLowerCase();
  if (m.includes('invalid login credentials')) return 'Email o contraseña incorrectos.';
  if (m.includes('already registered') || m.includes('already been registered'))
    return 'Ya existe una cuenta con ese email.';
  if (m.includes('email not confirmed')) return 'Confirma tu email antes de iniciar sesión.';
  if (m.includes('password should be')) return 'La contraseña es demasiado débil.';
  if (m.includes('rate limit') || m.includes('too many')) return 'Demasiados intentos. Espera un momento.';
  if (m.includes('network') || m.includes('fetch')) return 'Sin conexión. Revisa tu internet.';
  return 'No se pudo completar la acción. Inténtalo de nuevo.';
}
