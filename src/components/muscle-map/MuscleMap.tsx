import { useEffect } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedProps, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { ClipPath, Defs, G, Path } from 'react-native-svg';

import type { MuscleEmphasis, MuscleHighlights } from '@/domain/muscleMap';
import { muscleHighlight, palette } from '@/theme';
import { duration, easing } from '@/theme/motion';

import { FIGURES, type BodyView, type MuscleRegion } from './paths';

const AnimatedPath = Animated.createAnimatedComponent(Path);

export interface MuscleMapProps {
  view: BodyView;
  /** Papel de cada musculo. Ausente = nao trabalhado neste treino. */
  highlights: MuscleHighlights;
  height?: number;
  onSelectMuscle?: ((slug: string) => void) | undefined;
  selectedSlug?: string | null | undefined;
}

/** Opacidade do tingimento sobre a ilustracao. */
const EMPHASIS_OPACITY: Record<MuscleEmphasis, number> = {
  primary: 0.62,
  secondary: 0.3,
};

export function MuscleMap({
  view,
  highlights,
  height = 420,
  onSelectMuscle,
  selectedSlug,
}: MuscleMapProps) {
  const figure = FIGURES[view];
  const width = (height * figure.width) / figure.height;
  const clipId = `muscle-map-body-${view}`;

  return (
    <View style={[styles.container, { height, width }]}>
      <Image resizeMode="contain" source={figure.image} style={{ height, width }} />

      <Svg
        height={height}
        style={StyleSheet.absoluteFill}
        viewBox={`0 0 ${figure.width} ${figure.height}`}
        width={width}
      >
        <Defs>
          <ClipPath id={clipId}>
            <Path d={figure.outline} />
          </ClipPath>
        </Defs>

        <G clipPath={`url(#${clipId})`}>
          {figure.muscles.map((muscle, index) => (
            <MuscleShape
              axis={figure.axis}
              emphasis={highlights[muscle.slug]}
              key={`${view}-${muscle.slug}-${index}`}
              muscle={muscle}
              onSelect={onSelectMuscle}
              selected={selectedSlug === muscle.slug}
            />
          ))}
        </G>
      </Svg>
    </View>
  );
}

/**
 * Uma regiao muscular sobre a ilustracao: o tingimento tem a opacidade
 * animada, entao trocar de treino acende e apaga suavemente.
 */
function MuscleShape({
  muscle,
  emphasis,
  axis,
  selected,
  onSelect,
}: {
  muscle: MuscleRegion;
  emphasis: MuscleEmphasis | undefined;
  axis: number;
  selected: boolean;
  onSelect: ((slug: string) => void) | undefined;
}) {
  const target = emphasis === undefined ? 0 : EMPHASIS_OPACITY[emphasis];
  const progress = useSharedValue(target);

  useEffect(() => {
    progress.value = withTiming(target, {
      duration: duration.normal,
      easing: easing.standard,
    });
  }, [progress, target]);

  const animatedProps = useAnimatedProps(() => ({ fillOpacity: progress.value }));

  const handlePress = onSelect === undefined ? undefined : () => onSelect(muscle.slug);
  const mirror = `translate(${axis * 2},0) scale(-1,1)`;

  return (
    <>
      {[undefined, mirror].map((transform, index) => (
        <G key={index === 0 ? 'r' : 'l'} transform={transform}>
          <AnimatedPath
            animatedProps={animatedProps}
            d={muscle.d}
            fill={muscleHighlight.primary}
          />
          {selected && (
            <Path
              d={muscle.d}
              fill="none"
              stroke={palette.text}
              strokeWidth={1.6}
            />
          )}
          {/* Camada de toque por cima: onPress em <G> nao chega no web. */}
          {handlePress !== undefined && (
            <Path d={muscle.d} fill="transparent" onPress={handlePress} stroke="none" />
          )}
        </G>
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: 'center',
  },
});
