import { StyleSheet, View } from 'react-native';
import { MotiView } from 'moti';
import { colors, spacing } from '../../theme';

/** `actual` es 0-based. */
export function StepIndicator({ total, actual }: { total: number; actual: number }) {
  return (
    <View style={styles.row}>
      {Array.from({ length: total }, (_, i) => (
        <MotiView
          key={i}
          animate={{ width: i === actual ? 28 : 8, backgroundColor: i <= actual ? colors.accent : colors.border }}
          transition={{ type: 'timing', duration: 250 }}
          style={styles.dot}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.xxl },
  dot: { height: 8, borderRadius: 4 },
});
