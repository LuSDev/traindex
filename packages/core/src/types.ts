export type MuscleId =
  | 'pectoralis_major'
  | 'triceps_brachii'
  | 'anterior_deltoid'
  | 'lateral_deltoid'
  | 'posterior_deltoid'
  | 'latissimus_dorsi'
  | 'biceps_brachii'
  | 'abdominals'
  | 'quadriceps'
  | 'hamstrings'
  | 'gluteus_maximus'
  | 'calves'
  | 'trapezius';

export interface MuscleInfo {
  id: MuscleId;
  label: string;
  region: 'upper' | 'core' | 'lower';
}

export type ExercisePhaseKey = 'initial' | 'eccentric' | 'concentric';

export interface ExercisePhases {
  duration: number;
  initial: number;
  eccentric: [number, number];
  concentric: [number, number];
}

export interface CameraPreset {
  id: string;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

export interface ExerciseAssets {
  dollUrl?: string;
  machineUrl?: string;
  animationUrl?: string;
  posterUrl?: string;
}

export interface ExerciseDefinition {
  id: string;
  name: string;
  machineId: string;
  machineName: string;
  summary: string;
  muscles: {
    primary: MuscleId[];
    secondary: MuscleId[];
  };
  phases: ExercisePhases;
  cameraPresets: CameraPreset[];
  assets: ExerciseAssets;
  executionCues: string[];
  routineTips: string[];
}
