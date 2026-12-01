import Svg, { Circle, Path, Rect } from 'react-native-svg';

export interface TabIconProps {
  color: string;
  size?: number;
  focused?: boolean;
}

const VIEW_BOX = '0 0 24 24';

function strokeWidthFor(focused: boolean | undefined) {
  return focused === true ? 2.2 : 1.7;
}

/** Home — dashboard geral. */
export function HomeIcon({ color, size = 24, focused }: TabIconProps) {
  return (
    <Svg height={size} viewBox={VIEW_BOX} width={size}>
      <Path
        d="M3.5 10.4 12 3.6l8.5 6.8V19a1.5 1.5 0 0 1-1.5 1.5h-4.2v-6h-5.6v6H5a1.5 1.5 0 0 1-1.5-1.5z"
        fill="none"
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={strokeWidthFor(focused)}
      />
    </Svg>
  );
}

/** Treino — divisoes e execucao. */
export function DumbbellIcon({ color, size = 24, focused }: TabIconProps) {
  const sw = strokeWidthFor(focused);
  return (
    <Svg height={size} viewBox={VIEW_BOX} width={size}>
      <Rect fill="none" height={7} rx={1.2} stroke={color} strokeWidth={sw} width={3} x={1.8} y={8.5} />
      <Rect fill="none" height={10.5} rx={1.4} stroke={color} strokeWidth={sw} width={3} x={5.6} y={6.75} />
      <Rect fill="none" height={10.5} rx={1.4} stroke={color} strokeWidth={sw} width={3} x={15.4} y={6.75} />
      <Rect fill="none" height={7} rx={1.2} stroke={color} strokeWidth={sw} width={3} x={19.2} y={8.5} />
      <Path d="M8.8 12h6.4" stroke={color} strokeLinecap="round" strokeWidth={sw} />
    </Svg>
  );
}

/** Evolucao — progressao de carga. */
export function TrendIcon({ color, size = 24, focused }: TabIconProps) {
  const sw = strokeWidthFor(focused);
  return (
    <Svg height={size} viewBox={VIEW_BOX} width={size}>
      <Path d="M3.5 4v15.2a1 1 0 0 0 1 1h16" stroke={color} strokeLinecap="round" strokeWidth={sw} />
      <Path
        d="M7 15.6l3.6-3.8 2.9 2.6 5.6-6"
        fill="none"
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={sw}
      />
      <Path
        d="M15.2 8.4h4v4"
        fill="none"
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={sw}
      />
    </Svg>
  );
}

/** Recuperacao — sono, frequencia cardiaca e prontidao. */
export function RecoveryIcon({ color, size = 24, focused }: TabIconProps) {
  const sw = strokeWidthFor(focused);
  return (
    <Svg height={size} viewBox={VIEW_BOX} width={size}>
      <Path
        d="M12 20.4S3.6 15.1 3.6 9.6A4.6 4.6 0 0 1 12 6.9a4.6 4.6 0 0 1 8.4 2.7c0 5.5-8.4 10.8-8.4 10.8z"
        fill="none"
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={sw}
      />
      <Path
        d="M6.9 11.6h2.4l1.3-2.2 1.6 4 1.2-1.8h2.8"
        fill="none"
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={sw * 0.85}
      />
    </Svg>
  );
}

/** Perfil — metas, configuracoes e integracoes. */
export function ProfileIcon({ color, size = 24, focused }: TabIconProps) {
  const sw = strokeWidthFor(focused);
  return (
    <Svg height={size} viewBox={VIEW_BOX} width={size}>
      <Circle cx={12} cy={8.2} fill="none" r={3.7} stroke={color} strokeWidth={sw} />
      <Path
        d="M4.6 20.4a7.4 7.4 0 0 1 14.8 0"
        fill="none"
        stroke={color}
        strokeLinecap="round"
        strokeWidth={sw}
      />
    </Svg>
  );
}
