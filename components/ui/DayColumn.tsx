import { Pressable, StyleSheet } from 'react-native';
import { diaDelMes } from '../../lib/dates';
import { DayResult } from '../../lib/types';
import { colors, radii, spacing } from '../../theme';
import { AppText } from './AppText';
import { ProgressBar } from './ProgressBar';

interface Props {
  letra: string;
  resultado: DayResult;
  esHoy: boolean;
  seleccionado: boolean;
  onPress: () => void;
}

/** Cabecera de una columna del grid: letra, día del mes y % de productividad. */
export function DayColumn({ letra, resultado, esHoy, seleccionado, onPress }: Props) {
  const completo = resultado.total >= 100;
  return (
    <Pressable
      onPress={onPress}
      accessibilityLabel={`Día ${diaDelMes(resultado.fecha)}, ${resultado.total}%`}
      style={[styles.col, seleccionado && styles.colSelected]}
    >
      <AppText variant="caption" color={colors.textSecondary} align="center">
        {letra}
      </AppText>
      <AppText
        variant="heading"
        color={esHoy ? colors.accent : colors.text}
        style={styles.num}
      >
        {diaDelMes(resultado.fecha)}
      </AppText>
      <AppText
        variant="caption"
        color={completo ? colors.accent : colors.textSecondary}
        style={styles.pct}
      >
        {resultado.total}%
      </AppText>
      <ProgressBar value={resultado.total} max={100} height={4} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  col: {
    flex: 1,
    alignItems: 'stretch',
    paddingVertical: spacing.sm,
    paddingHorizontal: 3,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: 'transparent',
    gap: 2,
  },
  colSelected: { backgroundColor: colors.accentMuted, borderColor: colors.accent },
  num: { textAlign: 'center' },
  pct: { textAlign: 'center', marginBottom: 2 },
});
