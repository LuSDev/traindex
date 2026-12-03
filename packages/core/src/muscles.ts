import type { MuscleId, MuscleInfo } from './types';

export const MUSCLE_CATALOG: MuscleInfo[] = [
  { id: 'pectoralis_major', label: 'Pectoral mayor', region: 'upper' },
  { id: 'triceps_brachii', label: 'Tríceps braquial', region: 'upper' },
  { id: 'anterior_deltoid', label: 'Deltoides anterior', region: 'upper' },
  { id: 'lateral_deltoid', label: 'Deltoides lateral', region: 'upper' },
  { id: 'posterior_deltoid', label: 'Deltoides posterior', region: 'upper' },
  { id: 'latissimus_dorsi', label: 'Dorsal ancho', region: 'upper' },
  { id: 'trapezius', label: 'Trapecio', region: 'upper' },
  { id: 'biceps_brachii', label: 'Bíceps braquial', region: 'upper' },
  { id: 'abdominals', label: 'Abdominales', region: 'core' },
  { id: 'quadriceps', label: 'Cuádriceps', region: 'lower' },
  { id: 'hamstrings', label: 'Isquiotibiales', region: 'lower' },
  { id: 'gluteus_maximus', label: 'Glúteo mayor', region: 'lower' },
  { id: 'calves', label: 'Gemelos', region: 'lower' },
];

export const MUSCLE_MAP: Record<MuscleId, MuscleInfo> = Object.fromEntries(
  MUSCLE_CATALOG.map((m) => [m.id, m]),
) as Record<MuscleId, MuscleInfo>;
