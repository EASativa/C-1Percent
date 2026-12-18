import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, TextInputProps, View } from 'react-native';
import { colors, fonts, radii, spacing } from '../../theme';
import { AppText } from './AppText';

interface Props extends TextInputProps {
  label: string;
  error?: string | null;
}

export function Input({ label, error, secureTextEntry, style, onFocus, onBlur, ...rest }: Props) {
  const [focused, setFocused] = useState(false);
  const [oculto, setOculto] = useState(true);
  const esPassword = Boolean(secureTextEntry);

  return (
    <View style={styles.wrapper}>
      <AppText variant="caption" color={colors.textSecondary} style={styles.label}>
        {label.toUpperCase()}
      </AppText>
      <View
        style={[
          styles.field,
          focused && { borderColor: colors.accent },
          !!error && { borderColor: colors.danger },
        ]}
      >
        <TextInput
          {...rest}
          secureTextEntry={esPassword && oculto}
          placeholderTextColor={colors.textSecondary}
          selectionColor={colors.accent}
          style={[styles.input, style]}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
        />
        {esPassword && (
          <Pressable onPress={() => setOculto((v) => !v)} hitSlop={10}>
            <AppText variant="caption" color={colors.accent}>
              {oculto ? 'MOSTRAR' : 'OCULTAR'}
            </AppText>
          </Pressable>
        )}
      </View>
      {!!error && (
        <AppText variant="caption" color={colors.danger} style={styles.error}>
          {error}
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginBottom: spacing.lg },
  label: { marginBottom: spacing.sm },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: spacing.lg,
    minHeight: 54,
  },
  input: {
    flex: 1,
    color: colors.text,
    fontFamily: fonts.regular,
    fontSize: 16,
    paddingVertical: spacing.md,
  },
  error: { marginTop: spacing.xs },
});
