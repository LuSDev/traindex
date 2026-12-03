import type { ExerciseDefinition } from './types';

export const SAMPLE_EXERCISES: Record<string, ExerciseDefinition> = {
  'dumbbell-bench-press': {
    id: 'dumbbell-bench-press',
    name: 'Press de banca plano con mancuernas',
    machineId: 'flat-bench-dumbbells',
    machineName: 'Banco plano + Mancuernas',
    summary:
      'Empuje horizontal libre para desarrollar fuerza e hipertrofia en el pectoral mayor, con asistencia de tríceps y deltoides anterior.',
    muscles: {
      primary: ['pectoralis_major', 'triceps_brachii'],
      secondary: ['anterior_deltoid'],
    },
    phases: {
      duration: 3.6,
      initial: 0,
      eccentric: [0, 2.0],
      concentric: [2.0, 3.6],
    },
    cameraPresets: [
      {
        id: 'threeQuarter',
        label: '3/4',
        position: [2.4, 1.5, 2.6],
        target: [0, 0.72, 0],
      },
      {
        id: 'side',
        label: 'Lateral',
        position: [3.1, 0.95, 0],
        target: [0, 0.72, 0],
      },
      {
        id: 'front',
        label: 'Frontal',
        position: [0, 1.25, 3.1],
        target: [0, 0.72, 0],
      },
      {
        id: 'top',
        label: 'Superior',
        position: [0, 3.4, 0.45],
        target: [0, 0.65, 0],
      },
    ],
    assets: {},
    executionCues: [
      'Apoyá firme ambos pies en el piso y retraé las escápulas contra el banco antes de iniciar.',
      'Mantené los codos a unos 45° respecto al torso (evitá abrirlos a 90°) durante toda la bajada.',
      'Controlá la fase excéntrica en ~2 segundos hasta que las mancuernas queden al nivel del pecho medio.',
      'Empujá hacia arriba de forma explosiva pero controlada, sin chocar las mancuernas arriba.',
    ],
    routineTips: [
      'Ubicalo al inicio de tu día de empuje o torso (3–4 series de 8–12 repeticiones).',
      'Si ya hiciste press con barra pesado, usalo como segundo ejercicio en rango de 10–15 reps.',
      'Dejá 1–2 repeticiones en reserva (RIR 1–2) y descansá 2 a 3 minutos entre series.',
    ],
  },
};
