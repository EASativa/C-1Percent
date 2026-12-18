import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { ActivityModal } from '../../components/ActivityModal';
import { AppText } from '../../components/ui/AppText';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { Screen } from '../../components/ui/Screen';
import { WeekGrid } from '../../components/ui/WeekGrid';
import { etiquetaDia, formatearRango, hoyLocal, lunesDe } from '../../lib/dates';
import { calcularSemana } from '../../lib/productivity';
import { Activity, Pilar } from '../../lib/types';
import { useAppStore } from '../../store/useAppStore';
import { colors, radii, spacing } from '../../theme';

interface ModalState {
  visible: boolean;
  activity: Activity | null;
  pilar: Pilar;
}

export default function Week() {
  const actividades = useAppStore((s) => s.actividades);
  const logs = useAppStore((s) => s.logs);
  const weekStart = useAppStore((s) => s.weekStart);
  const selectedDate = useAppStore((s) => s.selectedDate);
  const loadingWeek = useAppStore((s) => s.loadingWeek);
  const error = useAppStore((s) => s.error);
  const refreshWeek = useAppStore((s) => s.refreshWeek);
  const shiftWeek = useAppStore((s) => s.shiftWeek);
  const goToToday = useAppStore((s) => s.goToToday);
  const setSelectedDate = useAppStore((s) => s.setSelectedDate);
  const toggleLog = useAppStore((s) => s.toggleLog);
  const clearError = useAppStore((s) => s.clearError);

  const [modal, setModal] = useState<ModalState>({
    visible: false, activity: null, pilar: Pilar.PRIORIDADES,
  });

  useEffect(() => {
    void refreshWeek();
  }, [refreshWeek]);

  const stats = useMemo(() => calcularSemana(weekStart, actividades, logs), [weekStart, actividades, logs]);
  const dia = stats.dias.find((d) => d.fecha === selectedDate) ?? stats.dias[0];
  const hoy = hoyLocal();
  const estaEnSemanaActual = weekStart === lunesDe(hoy);

  const abrirNueva = (pilar: Pilar) => setModal({ visible: true, activity: null, pilar });
  const abrirEditar = (a: Activity) => setModal({ visible: true, activity: a, pilar: a.pilar });
  const cerrar = () => setModal((m) => ({ ...m, visible: false }));

  const header = (
    <View style={styles.header}>
      {!!error && (
        <Pressable onPress={clearError}>
          <Card style={styles.errorCard}>
            <AppText variant="caption" color={colors.danger}>
              {error} (toca para cerrar)
            </AppText>
          </Card>
        </Pressable>
      )}

      {/* Navegación de semana */}
      <View style={styles.nav}>
        <NavButton label="‹" onPress={() => void shiftWeek(-1)} />
        <View style={styles.navCenter}>
          <AppText variant="heading">{formatearRango(weekStart)}</AppText>
          <AppText variant="caption" color={colors.textSecondary}>
            PROMEDIO SEMANAL {stats.promedio}%
          </AppText>
        </View>
        <NavButton label="›" onPress={() => void shiftWeek(1)} />
      </View>
      {!estaEnSemanaActual && (
        <Pressable onPress={() => void goToToday()} style={styles.todayChip} hitSlop={8}>
          <AppText variant="caption" color={colors.accent}>
            VOLVER A HOY
          </AppText>
        </Pressable>
      )}

      {/* Resumen del día seleccionado */}
      <Card elevated style={styles.summary}>
        <AppText variant="caption" color={colors.textSecondary}>
          {etiquetaDia(dia.fecha).toUpperCase()}
          {dia.fecha === hoy ? ' · HOY' : ''}
        </AppText>
        <View style={styles.bigRow}>
          <AppText variant="display" color={dia.total >= 100 ? colors.accent : colors.text} style={styles.big}>
            {dia.total}
          </AppText>
          <AppText variant="title" color={colors.textSecondary}>
            %
          </AppText>
        </View>
        <ProgressBar value={dia.total} max={100} height={8} />
        <View style={styles.breakdown}>
          <Metric label="Prioridades" value={`${dia.prioridades}/100`} />
          <Metric label="Extras" value={`+${dia.extras}/10`} />
          <Metric
            label="Disciplina"
            value={dia.disciplinaTotal > 0 ? `${dia.disciplinaCumplidas}/${dia.disciplinaTotal}` : '–'}
          />
        </View>
      </Card>

      {actividades.length === 0 && !loadingWeek && (
        <Card style={styles.emptyCard}>
          <AppText variant="heading" style={styles.emptyTitle}>
            Aún no tienes actividades
          </AppText>
          <AppText variant="body" color={colors.textSecondary} style={styles.emptyText}>
            Crea tu primera prioridad para empezar a sumar tu 1% diario.
          </AppText>
          <Button title="Crear actividad" onPress={() => abrirNueva(Pilar.PRIORIDADES)} />
        </Card>
      )}
    </View>
  );

  return (
    <Screen padded={false} edges={['top', 'left', 'right']}>
      <WeekGrid
        header={header}
        weekStart={weekStart}
        actividades={actividades}
        logs={logs}
        resultados={stats.dias}
        selectedDate={selectedDate}
        refreshing={loadingWeek}
        onRefresh={() => void refreshWeek()}
        onSelectDate={setSelectedDate}
        onToggle={(id, fecha) => void toggleLog(id, fecha)}
        onEdit={abrirEditar}
        onAdd={abrirNueva}
      />
      <ActivityModal
        visible={modal.visible}
        activity={modal.activity}
        initialPilar={modal.pilar}
        onClose={cerrar}
      />
    </Screen>
  );
}

function NavButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.navBtn} hitSlop={8}>
      <AppText variant="title" color={colors.text} style={styles.navLabel}>
        {label}
      </AppText>
    </Pressable>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.metric}>
      <AppText variant="bodyMedium">{value}</AppText>
      <AppText variant="caption" color={colors.textSecondary}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingTop: spacing.lg, gap: spacing.md },
  errorCard: { borderColor: colors.danger },
  nav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  navCenter: { alignItems: 'center' },
  navBtn: {
    width: 44,
    height: 44,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navLabel: { lineHeight: 28 },
  todayChip: {
    alignSelf: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.accent,
  },
  summary: { gap: spacing.md },
  bigRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 4 },
  big: { fontSize: 56, lineHeight: 60 },
  breakdown: { flexDirection: 'row', justifyContent: 'space-between' },
  metric: { gap: 2 },
  emptyCard: { alignItems: 'stretch' },
  emptyTitle: { marginBottom: spacing.xs },
  emptyText: { marginBottom: spacing.lg },
});
