import { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { MotiView } from 'moti';
import { colors, radii, spacing } from '../theme';
import { AppText } from './ui/AppText';
import { Button } from './ui/Button';
import { Screen } from './ui/Screen';

interface Props {
  step: 1 | 2 | 3;
  title: string;
  subtitle: string;
  children: ReactNode;
  ctaLabel: string;
  onNext: () => void;
  onBack?: () => void;
  loading?: boolean;
  disabled?: boolean;
  error?: string | null;
}

export function OnboardingShell({
  step, title, subtitle, children, ctaLabel, onNext, onBack, loading, disabled, error,
}: Props) {
  return (
    <Screen>
      <View style={styles.header}>
        <View style={styles.progress}>
          {[1, 2, 3].map((n) => (
            <MotiView
              key={n}
              style={styles.segment}
              animate={{ backgroundColor: n <= step ? colors.accent : colors.border }}
              transition={{ type: 'timing', duration: 350 }}
            />
          ))}
        </View>
        <View style={styles.backRow}>
          {onBack ? (
            <Pressable onPress={onBack} hitSlop={12}>
              <AppText variant="bodyMedium" color={colors.textSecondary}>
                ← Atrás
              </AppText>
            </Pressable>
          ) : (
            <View />
          )}
          <AppText variant="caption" color={colors.textSecondary}>
            PASO {step} DE 3
          </AppText>
        </View>
      </View>

      <MotiView
        key={step}
        from={{ opacity: 0, translateY: 14 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: 'timing', duration: 400 }}
        style={styles.body}
      >
        <AppText variant="display" style={styles.title}>
          {title}
        </AppText>
        <AppText variant="body" color={colors.textSecondary} style={styles.subtitle}>
          {subtitle}
        </AppText>
        {children}
      </MotiView>

      <View style={styles.footer}>
        {!!error && (
          <AppText variant="caption" color={colors.danger} align="center" style={styles.error}>
            {error}
          </AppText>
        )}
        <Button title={ctaLabel} onPress={onNext} loading={loading} disabled={disabled} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: spacing.lg },
  progress: { flexDirection: 'row', gap: spacing.sm },
  segment: { flex: 1, height: 4, borderRadius: radii.pill, backgroundColor: colors.border },
  backRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  body: { flex: 1, paddingTop: spacing.xxl },
  title: { marginBottom: spacing.sm },
  subtitle: { marginBottom: spacing.xxl },
  footer: { paddingTop: spacing.lg },
  error: { marginBottom: spacing.md },
});
