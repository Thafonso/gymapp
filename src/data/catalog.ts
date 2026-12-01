/**
 * Catalogo base que acompanha o app: musculos e exercicios conhecidos.
 *
 * Isto e material de referencia, nao historico de treino. Nenhuma serie,
 * carga ou data e inventada aqui — o historico so nasce do que o usuario
 * registrar.
 *
 * O `slug` e a chave estavel: serve de id no banco local e mantem o seed
 * idempotente entre atualizacoes do app.
 */

import type { AnatomicalRegion, BodyView, Equipment, ExerciseType } from '@/domain/exercise';

export interface CatalogMuscle {
  slug: string;
  name: string;
  region: AnatomicalRegion;
  bodyView: BodyView;
}

export interface CatalogExercise {
  slug: string;
  name: string;
  equipment: Equipment;
  type: ExerciseType;
  unilateral?: boolean;
  primary: string[];
  secondary?: string[];
}

export const CATALOG_MUSCLES: readonly CatalogMuscle[] = [
  { slug: 'pectoralis_major', name: 'Peitoral maior', region: 'chest', bodyView: 'front' },
  { slug: 'serratus_anterior', name: 'Serrátil anterior', region: 'core', bodyView: 'front' },
  { slug: 'anterior_deltoid', name: 'Deltoide anterior', region: 'shoulders', bodyView: 'front' },
  { slug: 'lateral_deltoid', name: 'Deltoide lateral', region: 'shoulders', bodyView: 'both' },
  { slug: 'posterior_deltoid', name: 'Deltoide posterior', region: 'shoulders', bodyView: 'back' },
  { slug: 'biceps_brachii', name: 'Bíceps braquial', region: 'arms', bodyView: 'front' },
  { slug: 'brachialis', name: 'Braquial', region: 'arms', bodyView: 'front' },
  { slug: 'triceps_brachii', name: 'Tríceps braquial', region: 'arms', bodyView: 'back' },
  { slug: 'forearm_flexors', name: 'Flexores do antebraço', region: 'forearms', bodyView: 'front' },
  { slug: 'forearm_extensors', name: 'Extensores do antebraço', region: 'forearms', bodyView: 'back' },
  { slug: 'latissimus_dorsi', name: 'Latíssimo do dorso', region: 'back', bodyView: 'back' },
  { slug: 'trapezius', name: 'Trapézio', region: 'back', bodyView: 'both' },
  { slug: 'rhomboids', name: 'Romboides', region: 'back', bodyView: 'back' },
  { slug: 'teres_major', name: 'Redondo maior', region: 'back', bodyView: 'back' },
  { slug: 'erector_spinae', name: 'Eretores da espinha', region: 'back', bodyView: 'back' },
  { slug: 'rectus_abdominis', name: 'Reto abdominal', region: 'core', bodyView: 'front' },
  { slug: 'obliques', name: 'Oblíquos', region: 'core', bodyView: 'front' },
  { slug: 'gluteus_maximus', name: 'Glúteo máximo', region: 'glutes', bodyView: 'back' },
  { slug: 'gluteus_medius', name: 'Glúteo médio', region: 'glutes', bodyView: 'back' },
  { slug: 'quadriceps', name: 'Quadríceps', region: 'thighs', bodyView: 'front' },
  { slug: 'hamstrings', name: 'Posteriores de coxa', region: 'thighs', bodyView: 'back' },
  { slug: 'adductors', name: 'Adutores', region: 'thighs', bodyView: 'front' },
  { slug: 'gastrocnemius', name: 'Gastrocnêmio', region: 'calves', bodyView: 'back' },
  { slug: 'soleus', name: 'Sóleo', region: 'calves', bodyView: 'back' },
  { slug: 'tibialis_anterior', name: 'Tibial anterior', region: 'calves', bodyView: 'front' },
] as const;

export const CATALOG_EXERCISES: readonly CatalogExercise[] = [
  // Peito
  {
    slug: 'supino_reto_barra',
    name: 'Supino reto com barra',
    equipment: 'barbell',
    type: 'compound',
    primary: ['pectoralis_major'],
    secondary: ['anterior_deltoid', 'triceps_brachii'],
  },
  {
    slug: 'supino_reto_halteres',
    name: 'Supino reto com halteres',
    equipment: 'dumbbell',
    type: 'compound',
    primary: ['pectoralis_major'],
    secondary: ['anterior_deltoid', 'triceps_brachii'],
  },
  {
    slug: 'supino_inclinado_barra',
    name: 'Supino inclinado com barra',
    equipment: 'barbell',
    type: 'compound',
    primary: ['pectoralis_major'],
    secondary: ['anterior_deltoid', 'triceps_brachii'],
  },
  {
    slug: 'supino_inclinado_halteres',
    name: 'Supino inclinado com halteres',
    equipment: 'dumbbell',
    type: 'compound',
    primary: ['pectoralis_major'],
    secondary: ['anterior_deltoid', 'triceps_brachii'],
  },
  {
    slug: 'supino_declinado_barra',
    name: 'Supino declinado com barra',
    equipment: 'barbell',
    type: 'compound',
    primary: ['pectoralis_major'],
    secondary: ['triceps_brachii'],
  },
  {
    slug: 'crucifixo_halteres',
    name: 'Crucifixo com halteres',
    equipment: 'dumbbell',
    type: 'isolation',
    primary: ['pectoralis_major'],
    secondary: ['anterior_deltoid'],
  },
  {
    slug: 'crossover_polia',
    name: 'Crossover na polia',
    equipment: 'cable',
    type: 'isolation',
    primary: ['pectoralis_major'],
    secondary: ['anterior_deltoid'],
  },
  {
    slug: 'peck_deck',
    name: 'Peck deck',
    equipment: 'machine',
    type: 'isolation',
    primary: ['pectoralis_major'],
    secondary: ['anterior_deltoid'],
  },
  {
    slug: 'flexao_de_braco',
    name: 'Flexão de braço',
    equipment: 'bodyweight',
    type: 'compound',
    primary: ['pectoralis_major'],
    secondary: ['triceps_brachii', 'anterior_deltoid', 'rectus_abdominis'],
  },
  {
    slug: 'paralelas',
    name: 'Paralelas (mergulho)',
    equipment: 'bodyweight',
    type: 'compound',
    primary: ['pectoralis_major', 'triceps_brachii'],
    secondary: ['anterior_deltoid'],
  },

  // Costas
  {
    slug: 'barra_fixa_pronada',
    name: 'Barra fixa (pegada pronada)',
    equipment: 'bodyweight',
    type: 'compound',
    primary: ['latissimus_dorsi'],
    secondary: ['biceps_brachii', 'brachialis', 'rhomboids', 'teres_major'],
  },
  {
    slug: 'barra_fixa_supinada',
    name: 'Barra fixa (pegada supinada)',
    equipment: 'bodyweight',
    type: 'compound',
    primary: ['latissimus_dorsi', 'biceps_brachii'],
    secondary: ['brachialis', 'rhomboids'],
  },
  {
    slug: 'puxada_alta_polia',
    name: 'Puxada alta na polia',
    equipment: 'cable',
    type: 'compound',
    primary: ['latissimus_dorsi'],
    secondary: ['biceps_brachii', 'rhomboids', 'teres_major'],
  },
  {
    slug: 'remada_curvada_barra',
    name: 'Remada curvada com barra',
    equipment: 'barbell',
    type: 'compound',
    primary: ['latissimus_dorsi', 'rhomboids'],
    secondary: ['trapezius', 'posterior_deltoid', 'biceps_brachii', 'erector_spinae'],
  },
  {
    slug: 'remada_unilateral_halter',
    name: 'Remada unilateral com halter',
    equipment: 'dumbbell',
    type: 'compound',
    unilateral: true,
    primary: ['latissimus_dorsi'],
    secondary: ['rhomboids', 'biceps_brachii', 'posterior_deltoid'],
  },
  {
    slug: 'remada_baixa_polia',
    name: 'Remada baixa na polia',
    equipment: 'cable',
    type: 'compound',
    primary: ['latissimus_dorsi', 'rhomboids'],
    secondary: ['biceps_brachii', 'trapezius'],
  },
  {
    slug: 'remada_cavalinho',
    name: 'Remada cavalinho',
    equipment: 'barbell',
    type: 'compound',
    primary: ['latissimus_dorsi', 'rhomboids'],
    secondary: ['trapezius', 'biceps_brachii'],
  },
  {
    slug: 'pullover_polia',
    name: 'Pulldown com braços estendidos',
    equipment: 'cable',
    type: 'isolation',
    primary: ['latissimus_dorsi'],
    secondary: ['triceps_brachii', 'teres_major'],
  },
  {
    slug: 'levantamento_terra',
    name: 'Levantamento terra',
    equipment: 'barbell',
    type: 'compound',
    primary: ['erector_spinae', 'gluteus_maximus', 'hamstrings'],
    secondary: ['latissimus_dorsi', 'trapezius', 'quadriceps', 'forearm_flexors'],
  },
  {
    slug: 'encolhimento_halteres',
    name: 'Encolhimento com halteres',
    equipment: 'dumbbell',
    type: 'isolation',
    primary: ['trapezius'],
    secondary: ['forearm_flexors'],
  },
  {
    slug: 'hiperextensao_lombar',
    name: 'Hiperextensão lombar',
    equipment: 'bodyweight',
    type: 'isolation',
    primary: ['erector_spinae'],
    secondary: ['gluteus_maximus', 'hamstrings'],
  },

  // Ombros
  {
    slug: 'desenvolvimento_militar_barra',
    name: 'Desenvolvimento militar com barra',
    equipment: 'barbell',
    type: 'compound',
    primary: ['anterior_deltoid'],
    secondary: ['lateral_deltoid', 'triceps_brachii', 'trapezius'],
  },
  {
    slug: 'desenvolvimento_halteres',
    name: 'Desenvolvimento com halteres',
    equipment: 'dumbbell',
    type: 'compound',
    primary: ['anterior_deltoid', 'lateral_deltoid'],
    secondary: ['triceps_brachii', 'trapezius'],
  },
  {
    slug: 'elevacao_lateral',
    name: 'Elevação lateral',
    equipment: 'dumbbell',
    type: 'isolation',
    primary: ['lateral_deltoid'],
    secondary: ['trapezius'],
  },
  {
    slug: 'elevacao_frontal',
    name: 'Elevação frontal',
    equipment: 'dumbbell',
    type: 'isolation',
    primary: ['anterior_deltoid'],
  },
  {
    slug: 'crucifixo_inverso',
    name: 'Crucifixo inverso',
    equipment: 'dumbbell',
    type: 'isolation',
    primary: ['posterior_deltoid'],
    secondary: ['rhomboids', 'trapezius'],
  },
  {
    slug: 'face_pull',
    name: 'Face pull',
    equipment: 'cable',
    type: 'isolation',
    primary: ['posterior_deltoid'],
    secondary: ['rhomboids', 'trapezius'],
  },
  {
    slug: 'remada_alta',
    name: 'Remada alta',
    equipment: 'barbell',
    type: 'compound',
    primary: ['lateral_deltoid', 'trapezius'],
    secondary: ['biceps_brachii'],
  },

  // Biceps
  {
    slug: 'rosca_direta_barra',
    name: 'Rosca direta com barra',
    equipment: 'barbell',
    type: 'isolation',
    primary: ['biceps_brachii'],
    secondary: ['brachialis', 'forearm_flexors'],
  },
  {
    slug: 'rosca_alternada',
    name: 'Rosca alternada com halteres',
    equipment: 'dumbbell',
    type: 'isolation',
    unilateral: true,
    primary: ['biceps_brachii'],
    secondary: ['brachialis', 'forearm_flexors'],
  },
  {
    slug: 'rosca_martelo',
    name: 'Rosca martelo',
    equipment: 'dumbbell',
    type: 'isolation',
    primary: ['brachialis', 'biceps_brachii'],
    secondary: ['forearm_flexors'],
  },
  {
    slug: 'rosca_scott',
    name: 'Rosca scott',
    equipment: 'barbell',
    type: 'isolation',
    primary: ['biceps_brachii'],
    secondary: ['brachialis'],
  },
  {
    slug: 'rosca_concentrada',
    name: 'Rosca concentrada',
    equipment: 'dumbbell',
    type: 'isolation',
    unilateral: true,
    primary: ['biceps_brachii'],
  },
  {
    slug: 'rosca_polia',
    name: 'Rosca na polia',
    equipment: 'cable',
    type: 'isolation',
    primary: ['biceps_brachii'],
    secondary: ['brachialis'],
  },

  // Triceps
  {
    slug: 'triceps_polia_corda',
    name: 'Tríceps na polia (corda)',
    equipment: 'cable',
    type: 'isolation',
    primary: ['triceps_brachii'],
  },
  {
    slug: 'triceps_testa',
    name: 'Tríceps testa',
    equipment: 'barbell',
    type: 'isolation',
    primary: ['triceps_brachii'],
  },
  {
    slug: 'triceps_frances',
    name: 'Tríceps francês',
    equipment: 'dumbbell',
    type: 'isolation',
    primary: ['triceps_brachii'],
  },
  {
    slug: 'supino_fechado',
    name: 'Supino fechado',
    equipment: 'barbell',
    type: 'compound',
    primary: ['triceps_brachii'],
    secondary: ['pectoralis_major', 'anterior_deltoid'],
  },
  {
    slug: 'mergulho_banco',
    name: 'Mergulho no banco',
    equipment: 'bodyweight',
    type: 'isolation',
    primary: ['triceps_brachii'],
    secondary: ['anterior_deltoid'],
  },

  // Pernas
  {
    slug: 'agachamento_livre',
    name: 'Agachamento livre',
    equipment: 'barbell',
    type: 'compound',
    primary: ['quadriceps', 'gluteus_maximus'],
    secondary: ['hamstrings', 'erector_spinae', 'adductors'],
  },
  {
    slug: 'agachamento_frontal',
    name: 'Agachamento frontal',
    equipment: 'barbell',
    type: 'compound',
    primary: ['quadriceps'],
    secondary: ['gluteus_maximus', 'erector_spinae', 'rectus_abdominis'],
  },
  {
    slug: 'leg_press',
    name: 'Leg press',
    equipment: 'machine',
    type: 'compound',
    primary: ['quadriceps', 'gluteus_maximus'],
    secondary: ['hamstrings', 'adductors'],
  },
  {
    slug: 'cadeira_extensora',
    name: 'Cadeira extensora',
    equipment: 'machine',
    type: 'isolation',
    primary: ['quadriceps'],
  },
  {
    slug: 'mesa_flexora',
    name: 'Mesa flexora',
    equipment: 'machine',
    type: 'isolation',
    primary: ['hamstrings'],
    secondary: ['gastrocnemius'],
  },
  {
    slug: 'cadeira_flexora',
    name: 'Cadeira flexora',
    equipment: 'machine',
    type: 'isolation',
    primary: ['hamstrings'],
  },
  {
    slug: 'stiff',
    name: 'Stiff',
    equipment: 'barbell',
    type: 'compound',
    primary: ['hamstrings', 'gluteus_maximus'],
    secondary: ['erector_spinae'],
  },
  {
    slug: 'afundo',
    name: 'Afundo',
    equipment: 'dumbbell',
    type: 'compound',
    unilateral: true,
    primary: ['quadriceps', 'gluteus_maximus'],
    secondary: ['hamstrings', 'adductors'],
  },
  {
    slug: 'agachamento_bulgaro',
    name: 'Agachamento búlgaro',
    equipment: 'dumbbell',
    type: 'compound',
    unilateral: true,
    primary: ['quadriceps', 'gluteus_maximus'],
    secondary: ['hamstrings', 'gluteus_medius'],
  },
  {
    slug: 'elevacao_pelvica',
    name: 'Elevação pélvica',
    equipment: 'barbell',
    type: 'compound',
    primary: ['gluteus_maximus'],
    secondary: ['hamstrings'],
  },
  {
    slug: 'cadeira_adutora',
    name: 'Cadeira adutora',
    equipment: 'machine',
    type: 'isolation',
    primary: ['adductors'],
  },
  {
    slug: 'cadeira_abdutora',
    name: 'Cadeira abdutora',
    equipment: 'machine',
    type: 'isolation',
    primary: ['gluteus_medius'],
    secondary: ['gluteus_maximus'],
  },
  {
    slug: 'panturrilha_em_pe',
    name: 'Panturrilha em pé',
    equipment: 'machine',
    type: 'isolation',
    primary: ['gastrocnemius'],
    secondary: ['soleus'],
  },
  {
    slug: 'panturrilha_sentado',
    name: 'Panturrilha sentado',
    equipment: 'machine',
    type: 'isolation',
    primary: ['soleus'],
    secondary: ['gastrocnemius'],
  },

  // Core
  {
    slug: 'abdominal_supra',
    name: 'Abdominal supra',
    equipment: 'bodyweight',
    type: 'isolation',
    primary: ['rectus_abdominis'],
  },
  {
    slug: 'prancha',
    name: 'Prancha',
    equipment: 'bodyweight',
    type: 'isolation',
    primary: ['rectus_abdominis'],
    secondary: ['obliques', 'erector_spinae', 'serratus_anterior'],
  },
  {
    slug: 'elevacao_pernas_suspenso',
    name: 'Elevação de pernas suspenso',
    equipment: 'bodyweight',
    type: 'isolation',
    primary: ['rectus_abdominis'],
    secondary: ['obliques', 'forearm_flexors'],
  },
  {
    slug: 'rotacao_russa',
    name: 'Rotação russa',
    equipment: 'bodyweight',
    type: 'isolation',
    primary: ['obliques'],
    secondary: ['rectus_abdominis'],
  },
] as const;

/** Prefixo dos ids do catalogo, para distinguir de exercicios criados pelo usuario. */
export const CATALOG_ID_PREFIX = 'cat_';

export function catalogExerciseId(slug: string): string {
  return `${CATALOG_ID_PREFIX}${slug}`;
}
