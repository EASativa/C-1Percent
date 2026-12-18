import { useRouter } from 'expo-router';
import { MotiView } from 'moti';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '../../components/ui/AppText';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Screen } from '../../components/ui/Screen';
import { useAppStore } from '../../store/useAppStore';
import { colors, spacing } from '../../theme';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Register() {
  const router = useRouter();
  const signUp = useAppStore((s) => s.signUp);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<{
    email?: string; password?: string; confirm?: string; form?: string;
  }>({});
  const [loading, setLoading] = useState(false);
  const [pendienteConfirmar, setPendienteConfirmar] = useState(false);

  const submit = async () => {
    const next: typeof errors = {};
    if (!EMAIL_RE.test(email.trim())) next.email = 'Introduce un email válido.';
    if (password.length < 8) next.password = 'Mínimo 8 caracteres.';
    if (confirm !== password) next.confirm = 'Las contraseñas no coinciden.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setLoading(true);
    const res = await signUp(email, password);
    setLoading(false);
    if (res.error) setErrors({ form: res.error });
    else if (res.needsConfirmation) setPendienteConfirmar(true);
    // Si hay sesión inmediata, el guardia de rutas lleva al onboarding
  };

  return (
    <Screen scroll>
      <MotiView
        from={{ opacity: 0, translateY: 16 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: 'timing', duration: 500 }}
        style={styles.container}
      >
        <View style={styles.header}>
          <AppText variant="display">Crea tu cuenta</AppText>
          <AppText variant="body" color={colors.textSecondary} style={styles.subtitle}>
            Empieza a mejorar un 1% hoy.
          </AppText>
        </View>

        {pendienteConfirmar ? (
          <Card elevated>
            <AppText variant="heading" style={styles.cardTitle}>
              Revisa tu correo
            </AppText>
            <AppText variant="body" color={colors.textSecondary}>
              Te enviamos un enlace de confirmación a {email.trim()}. Confírmalo y vuelve para
              iniciar sesión.
            </AppText>
            <Button
              title="Ir a iniciar sesión"
              onPress={() => router.replace('/login')}
              style={styles.cta}
            />
          </Card>
        ) : (
          <>
            <Input
              label="Email"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              placeholder="tu@email.com"
              error={errors.email}
            />
            <Input
              label="Contraseña"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoCapitalize="none"
              autoComplete="new-password"
              placeholder="Mínimo 8 caracteres"
              error={errors.password}
            />
            <Input
              label="Repite la contraseña"
              value={confirm}
              onChangeText={setConfirm}
              secureTextEntry
              autoCapitalize="none"
              placeholder="••••••••"
              error={errors.confirm}
              onSubmitEditing={submit}
            />

            {!!errors.form && (
              <AppText variant="caption" color={colors.danger} style={styles.formError}>
                {errors.form}
              </AppText>
            )}

            <Button title="Crear cuenta" onPress={submit} loading={loading} style={styles.cta} />

            <Pressable onPress={() => router.back()} style={styles.link} hitSlop={10}>
              <AppText variant="body" color={colors.textSecondary} align="center">
                ¿Ya tienes cuenta?{' '}
                <AppText variant="bodyMedium" color={colors.accent}>
                  Inicia sesión
                </AppText>
              </AppText>
            </Pressable>
          </>
        )}
      </MotiView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', paddingVertical: spacing.xxl },
  header: { marginBottom: spacing.xxl },
  subtitle: { marginTop: spacing.sm },
  cardTitle: { marginBottom: spacing.sm },
  formError: { marginBottom: spacing.md },
  cta: { marginTop: spacing.lg },
  link: { marginTop: spacing.xl },
});
