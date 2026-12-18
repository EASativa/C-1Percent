import { useRouter } from 'expo-router';
import { MotiView } from 'moti';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { OnboardingShell } from '../../components/OnboardingShell';
import { AppText } from '../../components/ui/AppText';
import { PLANTILLAS, PlantillaKey } from '../../lib/templates';
import { useAppStore } from '../../store/useAppStore';
import { colors, radii, spacing } from '../../theme';

export default function Step3() {
  const router = useRouter();
  const applyTemplate = useAppStore((s) => s.applyTemplate);
  const updateProfile = useAppStore((s) => s.updateProfile);
  const [seleccion, setSeleccion] = useState<PlantillaKey>('esencial');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Evita duplicar actividades si el usuario reintenta tras un fallo en el último paso
  const plantillaAplicada = useRef(false);

  const finalizar = async () => {
    setLoading(true);
    setError(null);
    if (!plantillaAplicada.current) {
      const errPlantilla = await applyTemplate(seleccion);
      if (errPlantilla) {
        setLoading(false);
        setError(errPlantilla);
        return;
      }
      plantillaAplicada.current = true;
    }
    const err = await updateProfile({ onboarding_completado: true });
    setLoading(false);
    if (err) setError(err);
    // Al marcar onboarding_completado, el guardia de rutas del layout lleva a /week
  };

  return (
    <OnboardingShell
      step={3}
      title="Elige tu plantilla base"
      subtitle="Podrás editar todo después. Solo es un punto de partida."
      ctaLabel="Empezar"
      onNext={finalizar}
      onBack={() => router.back()}
      loading={loading}
      error={error}
    >
      <View style={styles.list}>
        {PLANTILLAS.map((p) => {
          const activo = p.key === seleccion;
          return (
            <Pressable
              key={p.key}
              onPress={() => !plantillaAplicada.current && setSeleccion(p.key)}
            >
              <MotiView
                animate={{
                  borderColor: activo ? colors.accent : colors.border,
                  backgroundColor: activo ? colors.accentMuted : colors.surface,
                }}
                transition={{ type: 'timing', duration: 250 }}
                style={styles.card}
              >
                <AppText variant="heading" color={activo ? colors.accent : colors.text}>
                  {p.titulo}
                </AppText>
                <AppText variant="body" color={colors.textSecondary} style={styles.desc}>
                  {p.descripcion}
                </AppText>
                {p.actividades.length > 0 && (
                  <AppText variant="caption" color={colors.textSecondary}>
                    {p.actividades.length} ACTIVIDADES
                  </AppText>
                )}
              </MotiView>
            </Pressable>
          );
        })}
      </View>
    </OnboardingShell>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.md },
  card: {
    borderWidth: 1,
    borderRadius: radii.lg,
    padding: spacing.lg,
  },
  desc: { marginVertical: spacing.sm },
});
