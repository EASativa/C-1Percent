import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { OnboardingShell } from '../../components/OnboardingShell';
import { AppText } from '../../components/ui/AppText';
import { useAppStore } from '../../store/useAppStore';
import { colors, radii, spacing } from '../../theme';

const MIN = 4;
const MAX = 12;
const PASO = 0.5;

export default function Step2() {
  const router = useRouter();
  const inicial = useAppStore((s) => s.profile?.horas_sueno ?? 8);
  const updateProfile = useAppStore((s) => s.updateProfile);
  const [horas, setHoras] = useState(Number(inicial));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cambiar = (delta: number) =>
    setHoras((h) => Math.min(MAX, Math.max(MIN, h + delta)));

  const next = async () => {
    setLoading(true);
    const err = await updateProfile({ horas_sueno: horas });
    setLoading(false);
    if (err) setError(err);
    else router.push('/step3');
  };

  return (
    <OnboardingShell
      step={2}
      title="¿Cuántas horas duermes?"
      subtitle="El descanso es la base de un buen día. Usaremos esto para tu rutina."
      ctaLabel="Continuar"
      onNext={next}
      onBack={() => router.back()}
      loading={loading}
      error={error}
    >
      <View style={styles.stepper}>
        <RoundButton label="−" onPress={() => cambiar(-PASO)} disabled={horas <= MIN} />
        <View style={styles.value}>
          <AppText variant="display" style={styles.number}>
            {horas.toFixed(1)}
          </AppText>
          <AppText variant="caption" color={colors.textSecondary}>
            HORAS POR NOCHE
          </AppText>
        </View>
        <RoundButton label="+" onPress={() => cambiar(PASO)} disabled={horas >= MAX} />
      </View>
      <AppText variant="caption" color={colors.textSecondary} align="center" style={styles.hint}>
        La mayoría de adultos rinde mejor entre 7 y 9 horas.
      </AppText>
    </OnboardingShell>
  );
}

function RoundButton({
  label, onPress, disabled,
}: { label: string; onPress: () => void; disabled: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[styles.round, disabled && { opacity: 0.35 }]}
      hitSlop={8}
    >
      <AppText variant="title" color={colors.accent}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xl,
  },
  round: {
    width: 64,
    height: 64,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  value: { alignItems: 'center' },
  number: { fontSize: 64, lineHeight: 72 },
  hint: { marginTop: spacing.xxl },
});
