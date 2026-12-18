import { useEffect, useMemo, useState } from 'react';
import {
  Alert, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DIAS_CORTO } from '../lib/dates';
import { Activity, DiaSemana, NewActivity, Pilar } from '../lib/types';
import { useAppStore } from '../store/useAppStore';
import { colors, radii, spacing } from '../theme';
import { AppText } from './ui/AppText';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { PercentSlider } from './ui/PercentSlider';
import { PILAR_NOMBRE } from './ui/PilarBadge';

interface Props {
  visible: boolean;
  /** null = crear nueva */
  activity: Activity | null;
  initialPilar: Pilar;
  onClose: () => void;
}

const TODOS: DiaSemana[] = [0, 1, 2, 3, 4, 5, 6];
const LABORABLES: DiaSemana[] = [0, 1, 2, 3, 4];
const FIN_SEMANA: DiaSemana[] = [5, 6];
const PILARES: Pilar[] = [Pilar.DISCIPLINA, Pilar.PRIORIDADES, Pilar.EXTRAS];

const DESCRIPCION: Record<Pilar, string> = {
  [Pilar.DISCIPLINA]: 'Hábito recurrente. No suma al %, pero mide tu constancia.',
  [Pilar.PRIORIDADES]: 'Tarea con peso. La suma de pesos cumplidos forma tu % (máx. 100).',
  [Pilar.EXTRAS]: 'Bonus opcional: cada extra suma +5%, hasta +10% al día.',
};

function formatearHora(texto: string): string {
  const d = texto.replace(/\D/g, '').slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}:${d.slice(2)}` : d;
}

export function ActivityModal({ visible, activity, initialPilar, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const actividades = useAppStore((s) => s.actividades);
  const createActivity = useAppStore((s) => s.createActivity);
  const updateActivity = useAppStore((s) => s.updateActivity);
  const deleteActivity = useAppStore((s) => s.deleteActivity);

  const [nombre, setNombre] = useState('');
  const [pilar, setPilar] = useState<Pilar>(initialPilar);
  const [dias, setDias] = useState<DiaSemana[]>(TODOS);
  const [hora, setHora] = useState('');
  const [peso, setPeso] = useState(20);
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [scrollActivo, setScrollActivo] = useState(true);

  // Cada vez que se abre, carga la actividad o los valores por defecto
  useEffect(() => {
    if (!visible) return;
    setError(null);
    setGuardando(false);
    setScrollActivo(true);
    if (activity) {
      setNombre(activity.nombre);
      setPilar(activity.pilar);
      setDias(activity.dias_semana);
      setHora(activity.horario ? activity.horario.slice(0, 5) : '');
      setPeso(activity.peso ?? 20);
    } else {
      setNombre('');
      setPilar(initialPilar);
      setDias(initialPilar === Pilar.PRIORIDADES ? LABORABLES : TODOS);
      setHora('');
      setPeso(20);
    }
  }, [visible, activity, initialPilar]);

  // Cuánto peso ya ocupan otras prioridades en los días elegidos
  const maxOtros = useMemo(() => {
    if (pilar !== Pilar.PRIORIDADES || dias.length === 0) return 0;
    return Math.max(
      ...dias.map((d) =>
        actividades
          .filter(
            (a) =>
              a.activa && a.pilar === Pilar.PRIORIDADES && a.id !== activity?.id &&
              a.dias_semana.includes(d)
          )
          .reduce((acc, a) => acc + (a.peso ?? 0), 0)
      )
    );
  }, [actividades, activity?.id, dias, pilar]);

  const disponible = Math.max(0, 100 - maxOtros);
  const totalDia = maxOtros + peso;

  const toggleDia = (d: DiaSemana) =>
    setDias((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]));

  const guardar = async () => {
    const nombreLimpio = nombre.trim();
    if (!nombreLimpio) return setError('Ponle un nombre a la actividad.');
    if (dias.length === 0) return setError('Elige al menos un día.');
    let horario: string | null = null;
    if (hora) {
      if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(hora)) return setError('Horario inválido. Usa HH:MM.');
      horario = `${hora}:00`;
    }
    const datos: NewActivity = {
      nombre: nombreLimpio,
      pilar,
      dias_semana: [...dias].sort((a, b) => a - b),
      horario,
      peso: pilar === Pilar.PRIORIDADES ? peso : null,
    };
    setGuardando(true);
    setError(null);
    const err = activity ? await updateActivity(activity.id, datos) : await createActivity(datos);
    setGuardando(false);
    if (err) setError(err);
    else onClose();
  };

  const eliminar = () => {
    if (!activity) return;
    Alert.alert('Eliminar actividad', 'Se borrará también su historial. ¿Continuar?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          const err = await deleteActivity(activity.id);
          if (err) setError(err);
          else onClose();
        },
      },
    ]);
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, spacing.lg) }]}>
            <View style={styles.handle} />
            <AppText variant="title" style={styles.title}>
              {activity ? 'Editar actividad' : 'Nueva actividad'}
            </AppText>

            <ScrollView
              scrollEnabled={scrollActivo}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              style={styles.scroll}
            >
              <Input
                label="Nombre"
                value={nombre}
                onChangeText={setNombre}
                placeholder="Ej. Entrenar"
                maxLength={80}
              />

              <AppText variant="caption" color={colors.textSecondary} style={styles.label}>
                PILAR
              </AppText>
              <View style={styles.chipsRow}>
                {PILARES.map((p) => {
                  const activo = p === pilar;
                  return (
                    <Pressable
                      key={p}
                      onPress={() => setPilar(p)}
                      style={[styles.pilarChip, activo && styles.chipActive]}
                    >
                      <AppText
                        variant="bodyMedium"
                        color={activo ? colors.accent : colors.textSecondary}
                      >
                        {PILAR_NOMBRE[p]}
                      </AppText>
                    </Pressable>
                  );
                })}
              </View>
              <AppText variant="caption" color={colors.textSecondary} style={styles.hint}>
                {DESCRIPCION[pilar]}
              </AppText>

              <AppText variant="caption" color={colors.textSecondary} style={styles.label}>
                DÍAS
              </AppText>
              <View style={styles.daysRow}>
                {DIAS_CORTO.map((letra, i) => {
                  const d = i as DiaSemana;
                  const activo = dias.includes(d);
                  return (
                    <Pressable
                      key={letra + i}
                      onPress={() => toggleDia(d)}
                      style={[styles.dayBtn, activo && styles.dayBtnActive]}
                    >
                      <AppText
                        variant="bodyMedium"
                        color={activo ? colors.onAccent : colors.textSecondary}
                      >
                        {letra}
                      </AppText>
                    </Pressable>
                  );
                })}
              </View>
              <View style={styles.presets}>
                <Preset label="Todos" onPress={() => setDias(TODOS)} />
                <Preset label="L–V" onPress={() => setDias(LABORABLES)} />
                <Preset label="Fin de semana" onPress={() => setDias(FIN_SEMANA)} />
              </View>

              <Input
                label="Horario (opcional)"
                value={hora}
                onChangeText={(t) => setHora(formatearHora(t))}
                placeholder="HH:MM"
                keyboardType="number-pad"
                maxLength={5}
              />

              {pilar === Pilar.PRIORIDADES && (
                <View style={styles.pesoBox}>
                  <AppText variant="caption" color={colors.textSecondary} style={styles.label}>
                    PESO
                  </AppText>
                  <PercentSlider
                    value={peso}
                    onChange={setPeso}
                    onInteractionChange={(a) => setScrollActivo(!a)}
                  />
                  <AppText
                    variant="caption"
                    color={totalDia > 100 ? colors.danger : colors.textSecondary}
                    style={styles.hint}
                  >
                    {totalDia > 100
                      ? `Los días elegidos sumarían ${totalDia}%. Solo se contará hasta 100%.`
                      : `Disponible en los días elegidos: ${disponible}%`}
                  </AppText>
                </View>
              )}

              {!!error && (
                <AppText variant="caption" color={colors.danger} style={styles.error}>
                  {error}
                </AppText>
              )}
            </ScrollView>

            <View style={styles.footer}>
              <Button title={activity ? 'Guardar cambios' : 'Crear actividad'} onPress={guardar} loading={guardando} />
              {activity && <Button title="Eliminar" variant="danger" onPress={eliminar} />}
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

function Preset({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.preset} hitSlop={6}>
      <AppText variant="caption" color={colors.textSecondary}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.65)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: colors.bg,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: colors.border,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    maxHeight: '92%',
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    marginBottom: spacing.lg,
  },
  title: { marginBottom: spacing.lg },
  scroll: { flexGrow: 0 },
  label: { marginBottom: spacing.sm },
  hint: { marginTop: spacing.sm, marginBottom: spacing.lg },
  chipsRow: { flexDirection: 'row', gap: spacing.sm },
  pilarChip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipActive: { borderColor: colors.accent, backgroundColor: colors.accentMuted },
  daysRow: { flexDirection: 'row', justifyContent: 'space-between' },
  dayBtn: {
    width: 42,
    height: 42,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  dayBtnActive: { backgroundColor: colors.accent, borderColor: colors.accent },
  presets: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md, marginBottom: spacing.lg },
  preset: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pesoBox: { marginBottom: spacing.sm },
  error: { marginBottom: spacing.md },
  footer: { gap: spacing.sm, paddingTop: spacing.md },
});
