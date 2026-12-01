import { useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from 'react-native-svg';

import { Text } from '@/components/ui';
import { palette, spacing } from '@/theme';

export interface LineChartPoint {
  /** Rotulo curto do eixo X, ex.: "12/03". */
  label: string;
  value: number;
}

export interface LineChartProps {
  points: readonly LineChartPoint[];
  height?: number;
  color?: string;
  /** Formata o valor nos rotulos de topo, base e ultimo ponto. */
  formatValue?: (value: number) => string;
  /** Rotulo da unidade, mostrado junto ao valor mais recente. */
  caption?: string | undefined;
}

const VERTICAL_PADDING = 10;

/**
 * Linha de progressao com area sob a curva.
 *
 * A largura vem do layout: o react-native-svg precisa de um numero, nao de
 * uma porcentagem.
 */
export function LineChart({
  points,
  height = 140,
  color = palette.primary,
  formatValue = (value) => String(Math.round(value)),
  caption,
}: LineChartProps) {
  const [width, setWidth] = useState(0);

  function handleLayout(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width);
  }

  const values = points.map((point) => point.value);
  const max = values.length > 0 ? Math.max(...values) : 0;
  const min = values.length > 0 ? Math.min(...values) : 0;
  // Serie constante nao pode virar divisao por zero; vira uma linha no meio.
  const span = max - min === 0 ? 1 : max - min;

  const usableHeight = height - VERTICAL_PADDING * 2;

  function xAt(index: number): number {
    if (points.length <= 1) {
      return width / 2;
    }
    return (index / (points.length - 1)) * width;
  }

  function yAt(value: number): number {
    if (max === min) {
      return height / 2;
    }
    return VERTICAL_PADDING + (1 - (value - min) / span) * usableHeight;
  }

  const ready = width > 0 && points.length > 0;

  const linePath = ready
    ? points
        .map((point, index) => `${index === 0 ? 'M' : 'L'} ${xAt(index)} ${yAt(point.value)}`)
        .join(' ')
    : '';

  const areaPath =
    ready && points.length > 1
      ? `${linePath} L ${xAt(points.length - 1)} ${height} L ${xAt(0)} ${height} Z`
      : '';

  const last = points.at(-1);
  const first = points[0];

  return (
    <View style={styles.container}>
      <View style={styles.body}>
        <View style={[styles.yAxis, { height }]}>
          <Text color="tertiary" tabular variant="caption">
            {points.length > 0 ? formatValue(max) : '—'}
          </Text>
          <Text color="tertiary" tabular variant="caption">
            {points.length > 0 ? formatValue(min) : '—'}
          </Text>
        </View>

        <View onLayout={handleLayout} style={[styles.plot, { height }]}>
        {ready && (
          <Svg height={height} width={width}>
            <Defs>
              <LinearGradient id="lineChartArea" x1="0" x2="0" y1="0" y2="1">
                <Stop offset="0" stopColor={color} stopOpacity={0.28} />
                <Stop offset="1" stopColor={color} stopOpacity={0} />
              </LinearGradient>
            </Defs>

            {areaPath !== '' && <Path d={areaPath} fill="url(#lineChartArea)" />}

            <Path
              d={linePath}
              fill="none"
              stroke={color}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2.5}
            />

            {points.map((point, index) => (
              <Circle
                cx={xAt(index)}
                cy={yAt(point.value)}
                fill={index === points.length - 1 ? color : palette.background}
                key={`${point.label}-${index}`}
                r={index === points.length - 1 ? 5 : 3}
                stroke={color}
                strokeWidth={2}
              />
            ))}
          </Svg>
          )}
        </View>
      </View>

      <View style={styles.axis}>
        <Text color="tertiary" variant="caption">
          {first?.label ?? ''}
        </Text>
        {last !== undefined && (
          <Text color="secondary" tabular variant="caption">
            {`${points.length > 1 ? `${last.label} · ` : ''}${formatValue(last.value)}${
              caption === undefined ? '' : ` ${caption}`
            }`}
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.xs,
  },
  body: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  yAxis: {
    justifyContent: 'space-between',
    paddingVertical: 2,
  },
  plot: {
    flex: 1,
  },
  axis: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});
