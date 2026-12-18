import { MotiView } from 'moti';
import { useState } from 'react';
import { View } from 'react-native';
import { colors, radii } from '../../theme';

interface Props {
  value: number;
  max?: number;
  height?: number;
}

export function ProgressBar({ value, max = 100, height = 6 }: Props) {
  const [ancho, setAncho] = useState(0);
  const ratio = Math.min(1, Math.max(0, value / max));
  return (
    <View
      onLayout={(e) => setAncho(e.nativeEvent.layout.width)}
      style={{ height, borderRadius: radii.pill, backgroundColor: colors.border, overflow: 'hidden' }}
    >
      <MotiView
        animate={{ width: ancho * ratio }}
        transition={{ type: 'timing', duration: 400 }}
        style={{ height, borderRadius: radii.pill, backgroundColor: colors.accent }}
      />
    </View>
  );
}
