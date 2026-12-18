import { ReactNode, useMemo } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { DIAS_CORTO, hoyLocal } from '../../lib/dates';
import { separarPorPilar, sumarDias } from '../../lib/productivity';
import { Activity, DayLog, DayResult, Pilar } from '../../lib/types';
import { colors, radii, spacing } from '../../theme';
import { ActivityRow } from './ActivityRow';
import { AppText } from './AppText';
import { Card } from './Card';
import { DayColumn } from './DayColumn';
import { PILAR_NOMBRE } from './PilarBadge';

// Card (borde 1 + padding md): la cabecera de días usa el mismo margen para alinear columnas
const GRID_INSET = spacing.md + 1;

const ORDEN: Pilar[] = [Pilar.DISCIPLINA, Pilar.PRIORIDADES, Pilar.EXTRAS];
const SUBTITULO: Record<Pilar, string> = {
  [Pilar.DISCIPLINA]: 'Hábitos que construyen identidad',
  [Pilar.PRIORIDADES]: 'Lo que más mueve la aguja',
  [Pilar.EXTRAS]: 'Hasta +10% de bonus',
};

interface Props {
  /** Contenido que hace scroll sobre la cabecera fija (navegación de semana, resumen…) */
  header?: ReactNode;
  weekStart: string;
  actividades: Activity[];
  logs: DayLog[];
  resultados: DayResult[];
  selectedDate: string;
  refreshing: boolean;
  onRefresh: () => void;
  onSelectDate: (fecha: string) => void;
  onToggle: (activityId: string, fecha: string) => void;
  onEdit: (a: Activity) => void;
  onAdd: (pilar: Pilar) => void;
}

export function WeekGrid({
  header, weekStart, actividades, logs, resultados, selectedDate,
  refreshing, onRefresh, onSelectDate, onToggle, onEdit, onAdd,
}: Props) {
  const hoy = hoyLocal();
  const fechas = useMemo(
    () => Array.from({ length: 7 }, (_, i) => sumarDias(weekStart, i)),
    [weekStart]
  );

  const cumplidasPorActividad = useMemo(() => {
    const mapa = new Map<string, Set<string>>();
    for (const l of logs) {
      if (!l.cumplido) continue;
      const set = mapa.get(l.activity_id) ?? new Set<string>();
      set.add(l.fecha);
      mapa.set(l.activity_id, set);
    }
    return mapa;
  }, [logs]);

  const porPilar = useMemo(() => {
    const res: Record<Pilar, Activity[]> = {
      [Pilar.DISCIPLINA]: [],
      [Pilar.PRIORIDADES]: [],
      [Pilar.EXTRAS]: [],
    };
    for (const a of actividades) if (a.activa) res[a.pilar].push(a);
    return res;
  }, [actividades]);

  // Mayor suma diaria de pesos en la semana (idealmente 100)
  const sumaMaxPrioridades = useMemo(
    () =>
      Math.max(
        0,
        ...fechas.map((f) =>
          separarPorPilar(actividades, f)[Pilar.PRIORIDADES].reduce((acc, a) => acc + (a.peso ?? 0), 0)
        )
      ),
    [actividades, fechas]
  );

  const vacio = new Set<string>();

  return (
    <ScrollView
      stickyHeaderIndices={[1]}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={colors.accent}
          colors={[colors.accent]}
          progressBackgroundColor={colors.surface}
        />
      }
    >
      <View>{header}</View>

      {/* Cabecera fija: 7 columnas con día y % */}
      <View style={styles.daysHeader}>
        <View style={styles.daysRow}>
          {resultados.map((r, i) => (
            <DayColumn
              key={r.fecha}
              letra={DIAS_CORTO[i]}
              resultado={r}
              esHoy={r.fecha === hoy}
              seleccionado={r.fecha === selectedDate}
              onPress={() => onSelectDate(r.fecha)}
            />
          ))}
        </View>
      </View>

      {ORDEN.map((pilar) => {
        const lista = porPilar[pilar];
        return (
          <Card key={pilar} style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitle}>
                <AppText variant="heading">{PILAR_NOMBRE[pilar]}</AppText>
                <AppText
                  variant="caption"
                  color={
                    pilar === Pilar.PRIORIDADES && sumaMaxPrioridades === 100
                      ? colors.accent
                      : colors.textSecondary
                  }
                >
                  {pilar === Pilar.PRIORIDADES
                    ? `Suma máx. diaria: ${sumaMaxPrioridades}/100`
                    : SUBTITULO[pilar]}
                </AppText>
              </View>
              <Pressable
                onPress={() => onAdd(pilar)}
                style={styles.addBtn}
                hitSlop={8}
                accessibilityLabel={`Añadir a ${PILAR_NOMBRE[pilar]}`}
              >
                <AppText variant="title" color={colors.accent} style={styles.plus}>
                  +
                </AppText>
              </Pressable>
            </View>

            {lista.length === 0 ? (
              <AppText variant="caption" color={colors.textSecondary} style={styles.empty}>
                Sin actividades. Toca + para añadir.
              </AppText>
            ) : (
              lista.map((a, idx) => (
                <ActivityRow
                  key={a.id}
                  activity={a}
                  fechas={fechas}
                  cumplidas={cumplidasPorActividad.get(a.id) ?? vacio}
                  selectedDate={selectedDate}
                  hoy={hoy}
                  divider={idx > 0}
                  onToggle={(fecha) => onToggle(a.id, fecha)}
                  onEdit={() => onEdit(a)}
                />
              ))
            )}
          </Card>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xxxl },
  daysHeader: { backgroundColor: colors.bg, paddingVertical: spacing.sm },
  daysRow: { flexDirection: 'row', paddingHorizontal: GRID_INSET },
  section: { padding: spacing.md, marginBottom: spacing.md },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  sectionTitle: { flex: 1, gap: 2 },
  addBtn: {
    width: 36,
    height: 36,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.accent,
    backgroundColor: colors.accentMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  plus: { lineHeight: 28 },
  empty: { paddingVertical: spacing.md },
});
