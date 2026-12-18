import { useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, useWindowDimensions, View } from 'react-native';
import { LineChart } from 'react-native-gifted-charts';
import { AppText } from '../../components/ui/AppText';
import { Card } from '../../components/ui/Card';
import { Screen } from '../../components/ui/Screen';
import { diaDelMes } from '../../lib/dates';
import { resumenHistorial } from '../../lib/productivity';
import { useAppStore } from '../../store/useAppStore';
import { colors, fonts, spacing } from '../../theme';

const DIAS = 30;
const ANCHO_ETIQUETA_Y = 40;

const etiquetaCorta = (fecha: string) => `${diaDelMes(fecha)}/${Number(fecha.slice(5, 7))}`;

export default function History() {
  const { width } = useWindowDimensions();
  const historial = useAppStore((s) => s.historial);
  const loadHistorial = useAppStore((s) => s.loadHistorial);
  const [cargando, setCargando] = useState(true);

  // Recarga cada vez que la pestaña recibe foco
  useFocusEffect(
    useCallback(() => {
      let activo = true;
      setCargando(true);
      loadHistorial(DIAS).finally(() => {
        if (activo) setCargando(false);
      });
      return () => {
        activo = false;
      };
    }, [loadHistorial])
  );

  const resumen = useMemo(() => resumenHistorial(historial), [historial]);

  const data = useMemo(
    () =>
      historial.map((d, i) => ({
        value: d.total,
        label: i % 7 === 0 || i === historial.length - 1 ? etiquetaCorta(d.fecha) : '',
      })),
    [historial]
  );

  // Card: borde 1 + padding lg a cada lado, más el margen de pantalla
  const anchoGrafico = width - spacing.xl * 2 - spacing.lg * 2 - 2 - ANCHO_ETIQUETA_Y;
  const separacion = Math.max(2, (anchoGrafico - 16) / Math.max(1, data.length - 1));
  const sinDatos = resumen.diasActivos === 0;

  return (
    <Screen scroll edges={['top', 'left', 'right']}>
      <AppText variant="title" style={styles.title}>
        Historial
      </AppText>
      <AppText variant="body" color={colors.textSecondary} style={styles.subtitle}>
        Tus últimos {DIAS} días
      </AppText>

      <Card elevated style={styles.chartCard}>
        {cargando && data.length === 0 ? (
          <View style={styles.loading}>
            <ActivityIndicator color={colors.accent} />
          </View>
        ) : (
          <LineChart
            data={data}
            width={anchoGrafico}
            height={180}
            maxValue={120}
            noOfSections={4}
            spacing={separacion}
            initialSpacing={8}
            endSpacing={8}
            thickness={3}
            color={colors.accent}
            hideDataPoints
            curved
            areaChart
            startFillColor={colors.accent}
            endFillColor={colors.bg}
            startOpacity={0.25}
            endOpacity={0}
            yAxisColor="transparent"
            xAxisColor={colors.border}
            rulesColor={colors.border}
            yAxisLabelSuffix="%"
            yAxisLabelWidth={ANCHO_ETIQUETA_Y}
            yAxisTextStyle={styles.axisText}
            xAxisLabelTextStyle={styles.axisText}
            referenceLine1Position={100}
            referenceLine1Config={{ color: colors.accent, dashWidth: 4, dashGap: 6, thickness: 1 }}
            isAnimated
            animationDuration={700}
            disableScroll
          />
        )}
        {sinDatos && !cargando && (
          <AppText variant="caption" color={colors.textSecondary} align="center" style={styles.empty}>
            Marca actividades en la pestaña Semana y tu progreso aparecerá aquí.
          </AppText>
        )}
      </Card>

      <View style={styles.grid}>
        <Stat label="PROMEDIO" value={`${resumen.promedio}%`} />
        <Stat
          label="MEJOR DÍA"
          value={resumen.mejor ? `${resumen.mejor.total}%` : '–'}
          hint={resumen.mejor ? etiquetaCorta(resumen.mejor.fecha) : undefined}
        />
      </View>
      <View style={styles.grid}>
        <Stat label="DÍAS ACTIVOS" value={`${resumen.diasActivos}/${DIAS}`} />
        <Stat label="DÍAS AL 100%" value={String(resumen.diasCompletos)} />
      </View>

      {resumen.tendencia !== null && (
        <Card style={styles.trend}>
          <AppText variant="caption" color={colors.textSecondary}>
            TENDENCIA (ÚLTIMOS 7 DÍAS VS. 7 ANTERIORES)
          </AppText>
          <AppText
            variant="title"
            color={resumen.tendencia >= 0 ? colors.accent : colors.text}
            style={styles.trendValue}
          >
            {resumen.tendencia > 0 ? '+' : ''}
            {resumen.tendencia} puntos
          </AppText>
        </Card>
      )}
    </Screen>
  );
}

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <Card style={styles.stat}>
      <AppText variant="caption" color={colors.textSecondary}>
        {label}
      </AppText>
      <AppText variant="title" style={styles.statValue}>
        {value}
      </AppText>
      {hint && (
        <AppText variant="caption" color={colors.textSecondary}>
          {hint}
        </AppText>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: spacing.sm },
  subtitle: { marginBottom: spacing.xl },
  chartCard: { paddingVertical: spacing.xl, marginBottom: spacing.lg, overflow: 'hidden' },
  loading: { height: 180, justifyContent: 'center' },
  axisText: { color: colors.textSecondary, fontSize: 10, fontFamily: fonts.medium },
  empty: { marginTop: spacing.lg },
  grid: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.md },
  stat: { flex: 1, gap: 4 },
  statValue: { marginTop: 2 },
  trend: { marginTop: spacing.xs, marginBottom: spacing.xxl },
  trendValue: { marginTop: spacing.sm },
});
