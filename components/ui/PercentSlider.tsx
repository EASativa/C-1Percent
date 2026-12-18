import { useRef, useState } from 'react';
import { PanResponder, Pressable, StyleSheet, View } from 'react-native';
import { colors, radii, shadows, spacing } from '../../theme';
import { AppText } from './AppText';

interface Props {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Avisa cuando el usuario empieza/termina de arrastrar (para bloquear el scroll del padre) */
  onInteractionChange?: (activo: boolean) => void;
}

const THUMB = 26;
const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));

export function PercentSlider({
  value, onChange, min = 5, max = 100, step = 5, onInteractionChange,
}: Props) {
  const trackRef = useRef<View>(null);
  const left = useRef(0);
  const ancho = useRef(1);
  const [anchoPx, setAnchoPx] = useState(1);

  // Refs a los últimos callbacks: el PanResponder se crea una sola vez
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const onInteractionRef = useRef(onInteractionChange);
  onInteractionRef.current = onInteractionChange;

  const medir = () =>
    trackRef.current?.measureInWindow((x, _y, w) => {
      left.current = x;
      ancho.current = Math.max(1, w);
    });

  const valorDesdeX = (pageX: number) => {
    const ratio = clamp((pageX - left.current) / ancho.current, 0, 1);
    const crudo = min + ratio * (max - min);
    return clamp(Math.round(crudo / step) * step, min, max);
  };

  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (e) => {
        onInteractionRef.current?.(true);
        trackRef.current?.measureInWindow((x, _y, w) => {
          left.current = x;
          ancho.current = Math.max(1, w);
          onChangeRef.current(valorDesdeX(e.nativeEvent.pageX));
        });
      },
      onPanResponderMove: (e) => onChangeRef.current(valorDesdeX(e.nativeEvent.pageX)),
      onPanResponderRelease: () => onInteractionRef.current?.(false),
      onPanResponderTerminate: () => onInteractionRef.current?.(false),
    })
  ).current;

  const ratio = (clamp(value, min, max) - min) / (max - min);

  return (
    <View>
      <View style={styles.valueRow}>
        <StepButton label="−" onPress={() => onChange(clamp(value - step, min, max))} />
        <AppText variant="display" color={colors.accent}>
          {value}%
        </AppText>
        <StepButton label="+" onPress={() => onChange(clamp(value + step, min, max))} />
      </View>

      <View
        ref={trackRef}
        onLayout={(e) => {
          setAnchoPx(e.nativeEvent.layout.width);
          medir();
        }}
        style={styles.touchArea}
        {...pan.panHandlers}
      >
        <View style={styles.track} pointerEvents="none">
          <View style={[styles.fill, { width: `${ratio * 100}%` }]} />
        </View>
        <View
          pointerEvents="none"
          style={[
            styles.thumb,
            shadows.glow,
            { left: ratio * Math.max(0, anchoPx - THUMB) },
          ]}
        />
      </View>
    </View>
  );
}

function StepButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} hitSlop={8} style={styles.stepBtn}>
      <AppText variant="title" color={colors.text}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  valueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  stepBtn: {
    width: 44,
    height: 44,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  touchArea: { height: 44, justifyContent: 'center' },
  track: {
    height: 6,
    borderRadius: radii.pill,
    backgroundColor: colors.border,
    overflow: 'hidden',
  },
  fill: { height: 6, backgroundColor: colors.accent },
  thumb: {
    position: 'absolute',
    top: (44 - THUMB) / 2,
    width: THUMB,
    height: THUMB,
    borderRadius: radii.pill,
    backgroundColor: colors.accent,
    borderWidth: 3,
    borderColor: colors.bg,
  },
});
