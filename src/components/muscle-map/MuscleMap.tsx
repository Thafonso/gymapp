import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedProps, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { G, Path } from 'react-native-svg';

import type { MuscleEmphasis, MuscleHighlights } from '@/domain/muscleMap';
import { muscleHighlight, palette } from '@/theme';
import { duration, easing } from '@/theme/motion';

import {
  ARM_OFFSET,
  ARM_PARTS,
  MIRROR_TRANSFORM,
  MIRRORED_PARTS,
  MUSCLES_BY_VIEW,
  SILHOUETTES,
  VIEW_BOX,
  type BodyModel,
  type BodyView,
  type MusclePath,
} from './paths';

const AnimatedPath = Animated.createAnimatedComponent(Path);

export interface MuscleMapProps {
  view: BodyView;
  /** Papel de cada musculo. Ausente = nao trabalhado neste treino. */
  highlights: MuscleHighlights;
  model?: BodyModel;
  height?: number;
  onSelectMuscle?: ((slug: string) => void) | undefined;
  selectedSlug?: string | null | undefined;
}

const EMPHASIS_FILL: Record<MuscleEmphasis, string> = {
  primary: muscleHighlight.primary,
  secondary: muscleHighlight.secondary,
};

const EMPHASIS_STROKE: Record<MuscleEmphasis, string> = {
  primary: muscleHighlight.primaryStroke,
  secondary: muscleHighlight.secondaryStroke,
};

export function MuscleMap({
  view,
  highlights,
  model = 'male',
  height = 420,
  onSelectMuscle,
  selectedSlug,
}: MuscleMapProps) {
  const width = (height * VIEW_BOX.width) / VIEW_BOX.height;
  const silhouette = SILHOUETTES[model];
  const armOffset = ARM_OFFSET[model];
  const muscles = MUSCLES_BY_VIEW[view];

  const armTransform = armOffset === 0 ? undefined : `translate(${armOffset},0)`;

  function offsetFor(region: MusclePath['region']): string | undefined {
    return region === 'arm' ? armTransform : undefined;
  }

  function mirrorOf(offset: string | undefined): string {
    return offset === undefined ? MIRROR_TRANSFORM : `${MIRROR_TRANSFORM} ${offset}`;
  }

  return (
    <View style={[styles.container, { height, width }]}>
      <Svg height={height} viewBox={`0 0 ${VIEW_BOX.width} ${VIEW_BOX.height}`} width={width}>
        <Path d={silhouette.head} {...silhouetteStyle} />
        <Path d={silhouette.neck} {...silhouetteStyle} />

        {MIRRORED_PARTS.map((part) => {
          const offset = ARM_PARTS.includes(part) ? armTransform : undefined;
          return (
            <G key={part}>
              <Path d={silhouette[part]} transform={offset} {...silhouetteStyle} />
              <Path d={silhouette[part]} transform={mirrorOf(offset)} {...silhouetteStyle} />
            </G>
          );
        })}

        <Path d={silhouette.torso} {...silhouetteStyle} />

        {muscles.map((muscle, index) => (
          <MuscleShape
            emphasis={highlights[muscle.slug]}
            key={`${view}-${muscle.slug}-${index}`}
            mirror={mirrorOf(offsetFor(muscle.region))}
            muscle={muscle}
            offset={offsetFor(muscle.region)}
            onSelect={onSelectMuscle}
            selected={selectedSlug === muscle.slug}
          />
        ))}
      </Svg>
    </View>
  );
}

const silhouetteStyle = {
  fill: muscleHighlight.idle,
  stroke: muscleHighlight.outline,
  strokeWidth: 1.2,
} as const;

/**
 * Um musculo: a forma apagada embaixo e a destacada por cima, cuja opacidade
 * e animada. Trocar de treino acende e apaga suavemente em vez de piscar.
 */
function MuscleShape({
  muscle,
  emphasis,
  offset,
  mirror,
  selected,
  onSelect,
}: {
  muscle: MusclePath;
  emphasis: MuscleEmphasis | undefined;
  offset: string | undefined;
  mirror: string;
  selected: boolean;
  onSelect: ((slug: string) => void) | undefined;
}) {
  const progress = useSharedValue(emphasis === undefined ? 0 : 1);

  useEffect(() => {
    progress.value = withTiming(emphasis === undefined ? 0 : 1, {
      duration: duration.normal,
      easing: easing.standard,
    });
  }, [emphasis, progress]);

  const animatedProps = useAnimatedProps(() => ({
    fillOpacity: progress.value,
    strokeOpacity: progress.value,
  }));

  const fill = emphasis === undefined ? muscleHighlight.idle : EMPHASIS_FILL[emphasis];
  const stroke = emphasis === undefined ? muscleHighlight.stroke : EMPHASIS_STROKE[emphasis];

  const handlePress = onSelect === undefined ? undefined : () => onSelect(muscle.slug);

  const sides: { key: string; transform: string | undefined }[] = [
    { key: 'r', transform: offset },
    { key: 'l', transform: mirror },
  ];

  return (
    <>
      {sides.map((side) => (
        <G key={side.key} transform={side.transform}>
          <Path
            d={muscle.d}
            fill={muscleHighlight.idle}
            stroke={selected ? palette.text : muscleHighlight.stroke}
            strokeWidth={selected ? 1.8 : 0.9}
          />
          <AnimatedPath
            animatedProps={animatedProps}
            d={muscle.d}
            fill={fill}
            stroke={stroke}
            strokeWidth={0.9}
          />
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
