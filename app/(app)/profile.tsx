import Constants from 'expo-constants';
import { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '../../components/ui/AppText';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Screen } from '../../components/ui/Screen';
import { useAppStore } from '../../store/useAppStore';
import { colors, radii, spacing } from '../../theme';

const MIN = 4;
const MAX = 12;

export default function Profile() {
  const session = useAppStore((s) => s.session);
  const profile = useAppStore((s) => s.profile);
  const updateProfile = useAppStore((s) => s.updateProfile);
  const signOut = useAppStore((s) => s.signOut);

  const [objetivo, setObjetivo] = useState(profile?.objetivo ?? '');
  const [horas, setHoras] = useState(Number(profile?.horas_sueno ?? 8));
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState<{ texto: string; ok: boolean } | null>(null);

  // Si el perfil llega o cambia desde el servidor, sincroniza el formulario
  useEffect(() => {
    setObjetivo(profile?.objetivo ?? '');
    setHoras(Number(profile?.horas_sueno ?? 8));
  }, [profile?.objetivo, profile?.horas_sueno]);

  const cambiado =
    objetivo.trim() !== (profile?.objetivo ?? '') || horas !== Number(profile?.horas_sueno ?? 8);

  const guardar = async () => {
    const limpio = objetivo.trim();
    if (limpio.length < 3) {
      setMensaje({ texto: 'El objetivo necesita al menos 3 caracteres.', ok: false });
      return;
    }
    setGuardando(true);
    const err = await updateProfile({ objetivo: limpio, horas_sueno: horas });
    setGuardando(false);
    setMensaje(err ? { texto: err, ok: false } : { texto: 'Cambios guardados.', ok: true });
  };

  const salir = () =>
    Alert.alert('Cerrar sesión', '¿Seguro que quieres salir?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Salir', style: 'destructive', onPress: () => void signOut() },
    ]);

  return (
    <Screen scroll edges={['top', 'left', 'right']}>
      <AppText variant="title" style={styles.title}>
        Perfil
      </AppText>

      <Card style={styles.card}>
        <AppText variant="caption" color={colors.textSecondary}>
          CUENTA
        </AppText>
        <AppText variant="bodyMedium" style={styles.email}>
          {session?.user.email ?? '—'}
        </AppText>
      </Card>

      <Card style={styles.card}>
        <Input
          label="Objetivo principal"
          value={objetivo}
          onChangeText={(t) => {
            setObjetivo(t);
            setMensaje(null);
          }}
          maxLength={80}
          placeholder="Ej. Ser más constante"
        />

        <AppText variant="caption" color={colors.textSecondary} style={styles.label}>
          HORAS DE SUEÑO
        </AppText>
        <View style={styles.stepper}>
          <Round
            label="−"
            disabled={horas <= MIN}
            onPress={() => {
              setHoras((h) => Math.max(MIN, h - 0.5));
              setMensaje(null);
            }}
          />
          <AppText variant="title">{horas.toFixed(1)} h</AppText>
          <Round
            label="+"
            disabled={horas >= MAX}
            onPress={() => {
              setHoras((h) => Math.min(MAX, h + 0.5));
              setMensaje(null);
            }}
          />
        </View>

        {!!mensaje && (
          <AppText
            variant="caption"
            color={mensaje.ok ? colors.accent : colors.danger}
            style={styles.message}
          >
            {mensaje.texto}
          </AppText>
        )}
        <Button
          title="Guardar cambios"
          onPress={guardar}
          loading={guardando}
          disabled={!cambiado}
          style={styles.save}
        />
      </Card>

      <Button title="Cerrar sesión" variant="danger" onPress={salir} />

      <AppText variant="caption" color={colors.textSecondary} align="center" style={styles.version}>
        C-1% · versión {Constants.expoConfig?.version ?? '1.0.0'}
      </AppText>
    </Screen>
  );
}

function Round({ label, onPress, disabled }: { label: string; onPress: () => void; disabled: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      hitSlop={8}
      style={[styles.round, disabled && { opacity: 0.35 }]}
    >
      <AppText variant="title" color={colors.accent} style={{ lineHeight: 28 }}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: spacing.sm, marginBottom: spacing.xl },
  card: { marginBottom: spacing.lg },
  email: { marginTop: spacing.xs },
  label: { marginBottom: spacing.sm },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  round: {
    width: 48,
    height: 48,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  message: { marginBottom: spacing.md },
  save: { marginTop: spacing.xs },
  version: { marginTop: spacing.xl, marginBottom: spacing.xxl },
});
