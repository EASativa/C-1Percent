import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { OnboardingShell } from '../../components/OnboardingShell';
import { AppText } from '../../components/ui/AppText';
import { Input } from '../../components/ui/Input';
import { useAppStore } from '../../store/useAppStore';
import { colors, radii, spacing } from '../../theme';

const SUGERENCIAS = [
  'Ser más constante',
  'Mejorar mi salud',
  'Avanzar en mi carrera',
  'Aprender algo nuevo',
  'Tener más calma',
];

export default function Step1() {
  const router = useRouter();
  const objetivoInicial = useAppStore((s) => s.profile?.objetivo ?? '');
  const updateProfile = useAppStore((s) => s.updateProfile);
  const [objetivo, setObjetivo] = useState(objetivoInicial);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const next = async () => {
    const limpio = objetivo.trim();
    if (limpio.length < 3) {
      setError('Escribe tu objetivo (mínimo 3 caracteres).');
      return;
    }
    setLoading(true);
    const err = await updateProfile({ objetivo: limpio });
    setLoading(false);
    if (err) setError(err);
    else router.push('/step2');
  };

  return (
    <OnboardingShell
      step={1}
      title="¿Cuál es tu objetivo principal?"
      subtitle="Tenerlo claro hace que cada 1% tenga dirección."
      ctaLabel="Continuar"
      onNext={next}
      loading={loading}
      error={error}
    >
      <Input
        label="Mi objetivo"
        value={objetivo}
        onChangeText={(t) => {
          setObjetivo(t);
          setError(null);
        }}
        placeholder="Ej. Ser más constante"
        maxLength={80}
      />
      <View style={styles.chips}>
        {SUGERENCIAS.map((s) => {
          const activo = objetivo === s;
          return (
            <Pressable
              key={s}
              onPress={() => {
                setObjetivo(s);
                setError(null);
              }}
              style={[styles.chip, activo && styles.chipActive]}
            >
              <AppText variant="caption" color={activo ? colors.accent : colors.textSecondary}>
                {s}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </OnboardingShell>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipActive: { borderColor: colors.accent, backgroundColor: colors.accentMuted },
});
