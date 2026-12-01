import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedProps, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { G, Path } from 'react-native-svg';

import type { MuscleEmphasis, MuscleHighlights } from '@/domain/muscleMap';
import { muscleHighlight, palette } from '@/theme';
import { duration, easing } from '@/theme/motion';

import {
  ARM_OFFSET,
  MIRROR_TRANSFORM,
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

const EMPHASIS_COLORS: Record<MuscleEmphasis, string> = {
  primary: muscleHighlight.primary,
  secondary: muscleHighlight.secondary,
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

  function offsetFor(region: MusclePath['region']): string | undefined {
    return region === 'arm' && armOffset !== 0 ? `translate(${armOffset},0)` : undefined;
  }

  return (
    <View style={[styles.container, { height, width }]}>
      <Svg height={height} viewBox={`0 0 ${VIEW_BOX.width} ${VIEW_BOX.height}`} width={width}>
        <Path d={silhouette.head} {...silhouetteStyle} />
        <Path d={silhouette.neck} {...silhouetteStyle} />

        {(['arm', 'leg', 'foot'] as const).map((part) => {
          const partOffset = part === 'arm' ? offsetFor('arm') : undefined;
          return (
            <G key={part}>
              <Path d={silhouette[part]} transform={partOffset} {...silhouetteStyle} />
              <Path
                d={silhouette[part]}
                transform={
                  partOffset === undefined
                    ? MIRROR_TRANSFORM
                    : `${MIRROR_TRANSFORM} ${partOffset}`
                }
                {...silhouetteStyle}
              />
            </G>
          );
        })}

        <Path d={silhouette.torso} {...silhouetteStyle} />

        {muscles.map((muscle) => (
          <MuscleShape
            emphasis={highlights[muscle.slug]}
            key={`${view}-${muscle.slug}`}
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
  fill: palette.surfaceElevated,
  stroke: palette.borderStrong,
  strokeWidth: 1,
} as const;

/**
 * Um musculo: a forma apagada embaixo e a destacada por cima, cuja opacidade
 * e animada. Trocar de treino acende e apaga suavemente em vez de piscar.
 */
function MuscleShape({
  muscle,
  emphasis,
  offset,
  selected,
  onSelect,
}: {
  muscle: MusclePath;
  emphasis: MuscleEmphasis | undefined;
  offset: string | undefined;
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

  const color = emphasis === undefined ? muscleHighlight.idle : EMPHASIS_COLORS[emphasis];
  const mirrored = offset === undefined ? MIRROR_TRANSFORM : `${MIRROR_TRANSFORM} ${offset}`;

  const sides: { key: string; transform: string | undefined }[] = [
    { key: 'r', transform: offset },
    { key: 'l', transform: mirrored },
  ];

  const handlePress = onSelect === undefined ? undefined : () => onSelect(muscle.slug);

  return (
    <>
      {sides.map((side) => (
        <G key={side.key} transform={side.transform}>
          <Path
            d={muscle.d}
            fill={muscleHighlight.idle}
            stroke={selected ? palette.text : muscleHighlight.stroke}
            strokeWidth={selected ? 1.6 : 0.75}
          />
          <AnimatedPath
            animatedProps={animatedProps}
            d={muscle.d}
            fill={color}
            stroke={color}
            strokeWidth={0.75}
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
