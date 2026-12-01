/** Tipos do catalogo de exercicios e musculos. Sem dependencia de UI ou banco. */

export type MuscleRole = 'primary' | 'secondary';

/** Em qual vista do mapa muscular (Fase 4) o musculo aparece. */
export type BodyView = 'front' | 'back' | 'both';

export type AnatomicalRegion =
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'arms'
  | 'forearms'
  | 'core'
  | 'glutes'
  | 'thighs'
  | 'calves';

export type Equipment =
  | 'barbell'
  | 'dumbbell'
  | 'machine'
  | 'cable'
  | 'smith'
  | 'bodyweight'
  | 'kettlebell'
  | 'band'
  | 'other';

export type ExerciseType = 'compound' | 'isolation' | 'cardio' | 'mobility';

export interface MuscleGroup {
  id: string;
  slug: string;
  name: string;
  region: AnatomicalRegion;
  bodyView: BodyView;
}

export interface Exercise {
  id: string;
  name: string;
  description: string | null;
  equipment: Equipment;
  exerciseType: ExerciseType;
  /** Registra carga por lado (ex.: rosca alternada, remada unilateral). */
  isUnilateral: boolean;
  /** `false` para o catalogo que acompanha o app. */
  isCustom: boolean;
  primaryMuscles: MuscleGroup[];
  secondaryMuscles: MuscleGroup[];
}

export const REGION_LABELS: Record<AnatomicalRegion, string> = {
  chest: 'Peito',
  back: 'Costas',
  shoulders: 'Ombros',
  arms: 'Braços',
  forearms: 'Antebraços',
  core: 'Core',
  glutes: 'Glúteos',
  thighs: 'Coxas',
  calves: 'Panturrilhas',
};

export const EQUIPMENT_LABELS: Record<Equipment, string> = {
  barbell: 'Barra',
  dumbbell: 'Halteres',
  machine: 'Máquina',
  cable: 'Polia',
  smith: 'Smith',
  bodyweight: 'Peso corporal',
  kettlebell: 'Kettlebell',
  band: 'Elástico',
  other: 'Outro',
};

export const EXERCISE_TYPE_LABELS: Record<ExerciseType, string> = {
  compound: 'Composto',
  isolation: 'Isolado',
  cardio: 'Cardio',
  mobility: 'Mobilidade',
};

/** Resumo curto dos musculos primarios, para listas e cabecalhos. */
export function describePrimaryMuscles(exercise: Exercise): string {
  if (exercise.primaryMuscles.length === 0) {
    return 'Sem músculo definido';
  }
  return exercise.primaryMuscles.map((muscle) => muscle.name).join(', ');
}

/** Regioes distintas atingidas como primarias, na ordem em que aparecem. */
export function primaryRegions(exercise: Exercise): AnatomicalRegion[] {
  const seen = new Set<AnatomicalRegion>();
  const regions: AnatomicalRegion[] = [];
  for (const muscle of exercise.primaryMuscles) {
    if (!seen.has(muscle.region)) {
      seen.add(muscle.region);
      regions.push(muscle.region);
    }
  }
  return regions;
}
