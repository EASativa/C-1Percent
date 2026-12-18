import { StyleSheet, View } from 'react-native';
import { Pilar } from '../../lib/types';
import { colors, radii, spacing } from '../../theme';
import { AppText } from './AppText';

export const PILAR_NOMBRE: Record<Pilar, string> = {
  [Pilar.DISCIPLINA]: 'Disciplina',
  [Pilar.PRIORIDADES]: 'Prioridades',
  [Pilar.EXTRAS]: 'Extras',
};

const META: Record<Pilar, { etiqueta: string; glifo: string }> = {
  [Pilar.DISCIPLINA]: { etiqueta: 'DISCIPLINA', glifo: '◆' },
  [Pilar.PRIORIDADES]: { etiqueta: 'PRIORIDAD', glifo: '●' },
  [Pilar.EXTRAS]: { etiqueta: 'EXTRA', glifo: '✦' },
};

interface Props {
  pilar: Pilar;
  peso?: number | null;
  /** Versión corta: solo glifo (+ peso si aplica) */
  compact?: boolean;
}

export function PilarBadge({ pilar, peso, compact = false }: Props) {
  const { etiqueta, glifo } = META[pilar];
  const destacado = pilar === Pilar.PRIORIDADES;
  const color = destacado ? colors.accent : colors.textSecondary;
  const texto = compact
    ? peso != null ? `${glifo} ${peso}%` : glifo
    : `${glifo} ${etiqueta}${peso != null ? ` · ${peso}%` : ''}`;

  return (
    <View style={[styles.badge, destacado && styles.badgeAccent]}>
      <AppText variant="caption" color={color}>
        {texto}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },
  badgeAccent: { borderColor: colors.accent, backgroundColor: colors.accentMuted },
});
