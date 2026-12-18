import { useRouter } from 'expo-router';
import { MotiView } from 'moti';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '../../components/ui/AppText';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Screen } from '../../components/ui/Screen';
import { supabaseConfigured } from '../../lib/supabase';
import { useAppStore } from '../../store/useAppStore';
import { colors, spacing } from '../../theme';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Login() {
  const router = useRouter();
  const signIn = useAppStore((s) => s.signIn);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    const next: typeof errors = {};
    if (!EMAIL_RE.test(email.trim())) next.email = 'Introduce un email válido.';
    if (password.length < 8) next.password = 'Mínimo 8 caracteres.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setLoading(true);
    const res = await signIn(email, password);
    setLoading(false);
    // Si todo va bien, el guardia de rutas del layout redirige solo
    if (res.error) setErrors({ form: res.error });
  };

  return (
    <Screen scroll>
      <MotiView
        from={{ opacity: 0, translateY: 16 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: 'timing', duration: 500 }}
        style={styles.container}
      >
        <View style={styles.brand}>
          <AppText variant="display" style={styles.logo}>
            C<AppText variant="display" color={colors.accent}>-1%</AppText>
          </AppText>
          <AppText variant="body" color={colors.textSecondary}>
            1% mejor cada día.
          </AppText>
        </View>

        {!supabaseConfigured && (
          <Card style={styles.warning}>
            <AppText variant="caption" color={colors.danger}>
              Faltan las variables EXPO_PUBLIC_SUPABASE_URL y EXPO_PUBLIC_SUPABASE_ANON_KEY. Revisa
              el README.
            </AppText>
          </Card>
        )}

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
          autoComplete="password"
          placeholder="••••••••"
          error={errors.password}
          onSubmitEditing={submit}
        />

        {!!errors.form && (
          <AppText variant="caption" color={colors.danger} style={styles.formError}>
            {errors.form}
          </AppText>
        )}

        <Button title="Entrar" onPress={submit} loading={loading} style={styles.cta} />

        <Pressable onPress={() => router.push('/register')} style={styles.link} hitSlop={10}>
          <AppText variant="body" color={colors.textSecondary} align="center">
            ¿No tienes cuenta?{' '}
            <AppText variant="bodyMedium" color={colors.accent}>
              Regístrate
            </AppText>
          </AppText>
        </Pressable>
      </MotiView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', paddingVertical: spacing.xxl },
  brand: { marginBottom: spacing.xxxl },
  logo: { fontSize: 48, lineHeight: 54, marginBottom: spacing.xs },
  warning: { marginBottom: spacing.lg, borderColor: colors.danger },
  formError: { marginBottom: spacing.md },
  cta: { marginTop: spacing.sm },
  link: { marginTop: spacing.xl },
});
