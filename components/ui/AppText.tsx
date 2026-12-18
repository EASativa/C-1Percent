import { ReactNode } from 'react';
import { StyleProp, Text, TextStyle } from 'react-native';
import { colors, typography } from '../../theme';

interface Props {
  variant?: keyof typeof typography;
  color?: string;
  align?: TextStyle['textAlign'];
  numberOfLines?: number;
  style?: StyleProp<TextStyle>;
  children: ReactNode;
}

export function AppText({
  variant = 'body',
  color = colors.text,
  align,
  numberOfLines,
  style,
  children,
}: Props) {
  return (
    <Text
      numberOfLines={numberOfLines}
      style={[typography[variant], { color, textAlign: align }, style]}
    >
      {children}
    </Text>
  );
}
