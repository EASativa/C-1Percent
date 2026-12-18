import { MotiView } from 'moti';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming,
} from 'react-native-reanimated';
import { Activity, DiaSemana } from '../../lib/types';
import { colors, radii, spacing } from '../../theme';
import { AppText } from './AppText';
import { PilarBadge } from './PilarBadge';

interface Props {
  activity: Activity;
  /** 7 fechas 'YYYY-MM-DD' de la semana, lunes primero */
  fechas: string[];
  /** Fechas en las que esta actividad está cumplida */
  cumplidas: Set<string>;
  selectedDate: string;
  hoy: string;
  divider: boolean;
  onToggle: (fecha: string) => void;
  onEdit: () => void;
}

export function ActivityRow({
  activity, fechas, cumplidas, selectedDate, hoy, divider, onToggle, onEdit,
}: Props) {
  const horario = activity.horario ? activity.horario.slice(0, 5) : null;

  return (
    <View style={[styles.row, divider && styles.divider]}>
      <Pressable onPress={onEdit} style={styles.top} hitSlop={{ top: 6, bottom: 6 }}>
        <View style={styles.titleWrap}>
          <AppText variant="bodyMedium" numberOfLines={1} style={styles.title}>
            {activity.nombre}
          </AppText>
          {horario && (
            <AppText variant="caption" color={colors.textSecondary}>
              {horario}
            </AppText>
          )}
        </View>
        <PilarBadge pilar={activity.pilar} peso={activity.peso} compact />
      </Pressable>

      <View style={styles.cells}>
        {fechas.map((fecha, i) => (
          <CheckCell
            key={fecha}
            programada={activity.dias_semana.includes(i as DiaSemana)}
            checked={cumplidas.has(fecha)}
            futuro={fecha > hoy}
            seleccionado={fecha === selectedDate}
            onPress={() => onToggle(fecha)}
          />
        ))}
      </View>
    </View>
  );
}

interface CellProps {
  programada: boolean;
  checked: boolean;
  futuro: boolean;
  seleccionado: boolean;
  onPress: () => void;
}

function CheckCell({ programada, checked, futuro, seleccionado, onPress }: CellProps) {
  const scale = useSharedValue(1);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const wrapStyle = [styles.cell, seleccionado && styles.cellSelected];

  if (!programada) {
    return (
      <View style={wrapStyle}>
        <View style={styles.dot} />
      </View>
    );
  }

  const bloqueada = futuro && !checked;

  return (
    <Pressable
      style={wrapStyle}
      disabled={bloqueada}
      onPress={() => {
        // Micro-animación de "pop" al marcar/desmarcar
        scale.value = withSequence(
          withTiming(0.8, { duration: 70 }),
          withSpring(1, { damping: 7, stiffness: 320 })
        );
        onPress();
      }}
      accessibilityRole="checkbox"
      accessibilityState={{ checked, disabled: bloqueada }}
    >
      <Animated.View style={anim}>
        <MotiView
          animate={{
            backgroundColor: checked ? colors.accent : 'rgba(0,0,0,0)',
            borderColor: checked ? colors.accent : colors.border,
          }}
          transition={{ type: 'timing', duration: 160 }}
          style={[styles.box, bloqueada && { opacity: 0.35 }]}
        >
          {checked && (
            <MotiView
              from={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', damping: 10, stiffness: 260 }}
            >
              <AppText variant="heading" color={colors.onAccent}>
                ✓
              </AppText>
            </MotiView>
          )}
        </MotiView>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { paddingVertical: spacing.md },
  divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  titleWrap: { flex: 1, flexDirection: 'row', alignItems: 'baseline', gap: spacing.sm },
  title: { flexShrink: 1 },
  cells: { flexDirection: 'row' },
  cell: {
    flex: 1,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.md,
  },
  cellSelected: { backgroundColor: colors.accentMuted },
  box: {
    width: 34,
    height: 34,
    borderRadius: radii.sm,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: { width: 4, height: 4, borderRadius: 2, backgroundColor: colors.border },
});
