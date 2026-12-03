'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  ListChecks,
  Pause,
  Play,
  RotateCcw,
  Sliders,
} from 'lucide-react';
import {
  getPhaseAtTime,
  MUSCLE_MAP,
  type ExerciseDefinition,
  type ExercisePhaseKey,
} from '@traindex/core';
import { DynamicExerciseCanvas } from './DynamicExerciseCanvas';

interface PublicExerciseViewProps {
  exercise: ExerciseDefinition;
}

const PHASE_LABELS: Record<ExercisePhaseKey, string> = {
  initial: 'Posición inicial',
  eccentric: 'Fase excéntrica',
  concentric: 'Fase concéntrica',
};

const PHASE_BADGE_STYLES: Record<ExercisePhaseKey, string> = {
  initial: 'bg-slate-800 text-white',
  eccentric: 'bg-amber-500 text-white',
  concentric: 'bg-emerald-600 text-white',
};

export function PublicExerciseView({ exercise }: PublicExerciseViewProps) {
  const [currentTime, setCurrentTime] = useState(exercise.phases.initial);
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState<0.5 | 1>(1);
  const [activePhaseLoop, setActivePhaseLoop] =
    useState<ExercisePhaseKey | null>(null);
  const [activeCameraPresetId, setActiveCameraPresetId] = useState<string>(
    exercise.cameraPresets[0]?.id ?? 'threeQuarter',
  );

  const currentPhase = getPhaseAtTime(exercise.phases, currentTime);

  const handlePhaseSelect = (phase: ExercisePhaseKey | null) => {
    setActivePhaseLoop(phase);
    if (phase === 'initial') {
      setCurrentTime(exercise.phases.initial);
      setIsPlaying(false);
    } else if (phase === 'eccentric') {
      setCurrentTime(exercise.phases.eccentric[0]);
      setIsPlaying(true);
    } else if (phase === 'concentric') {
      setCurrentTime(exercise.phases.concentric[0]);
      setIsPlaying(true);
    } else {
      setIsPlaying(true);
    }
  };

  return (
    <div className="mx-auto min-h-screen max-w-2xl bg-slate-50 pb-12">
      {/* Compact Sticky Header */}
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            aria-label="Volver al inicio"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">
              {exercise.machineName}
            </p>
            <h1 className="text-base font-bold text-slate-900 sm:text-lg">
              {exercise.name}
            </h1>
          </div>
        </div>
        <Link
          href={`/studio?exercise=${exercise.id}`}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
        >
          <Sliders className="h-3.5 w-3.5" />
          Studio
        </Link>
      </header>

      {/* 3D Viewport */}
      <section className="relative border-b border-slate-200 bg-slate-100">
        <DynamicExerciseCanvas
          exercise={exercise}
          currentTime={currentTime}
          isPlaying={isPlaying}
          speed={speed}
          activePhaseLoop={activePhaseLoop}
          activeCameraPresetId={activeCameraPresetId}
          onTimeUpdate={setCurrentTime}
          className="h-[360px] w-full sm:h-[430px]"
        />

        {/* Floating Live Phase Indicator */}
        <div className="pointer-events-none absolute top-3 left-3 flex items-center gap-2">
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold shadow-sm ${PHASE_BADGE_STYLES[currentPhase]}`}
          >
            {PHASE_LABELS[currentPhase]}
          </span>
          <span className="rounded-full bg-white/90 px-2.5 py-1 text-xs font-medium text-slate-600 shadow-sm">
            Rotá 360° con el dedo
          </span>
        </div>

        {/* Floating Camera Presets */}
        <div className="absolute right-3 bottom-3 left-3 flex flex-wrap items-center justify-center gap-1.5">
          <span className="mr-1 hidden items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-xs font-medium text-slate-500 shadow-sm sm:inline-flex">
            <Camera className="h-3.5 w-3.5" />
            Ángulos
          </span>
          {exercise.cameraPresets.map((preset) => {
            const selected = preset.id === activeCameraPresetId;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => setActiveCameraPresetId(preset.id)}
                className={`rounded-full px-3 py-1 text-xs font-semibold shadow-sm transition ${
                  selected
                    ? 'bg-slate-900 text-white'
                    : 'bg-white/95 text-slate-700 hover:bg-white'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Playback & Phase Controls */}
      <section className="border-b border-slate-200 bg-white px-4 py-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setIsPlaying((prev) => !prev)}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white hover:bg-slate-800"
            aria-label={isPlaying ? 'Pausar' : 'Reproducir'}
          >
            {isPlaying ? (
              <Pause className="h-4 w-4" />
            ) : (
              <Play className="h-4 w-4 translate-x-0.5" />
            )}
          </button>

          <div className="flex-1">
            <input
              type="range"
              min={0}
              max={exercise.phases.duration}
              step={0.02}
              value={currentTime}
              onChange={(e) => {
                setIsPlaying(false);
                setActivePhaseLoop(null);
                setCurrentTime(Number(e.target.value));
              }}
              className="h-2 w-full cursor-pointer accent-slate-900"
              aria-label="Línea de tiempo del ejercicio"
            />
            <div className="mt-1 flex justify-between text-[11px] font-medium text-slate-500">
              <span>{currentTime.toFixed(2)}s</span>
              <span>Duración: {exercise.phases.duration.toFixed(1)}s</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSpeed((prev) => (prev === 1 ? 0.5 : 1))}
            className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold transition ${
              speed === 0.5
                ? 'border-amber-500 bg-amber-50 text-amber-700'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
            }`}
          >
            {speed}x
          </button>
        </div>

        {/* Phase Loop / Jump Buttons */}
        <div className="mt-3 grid grid-cols-4 gap-1.5">
          <button
            type="button"
            onClick={() => handlePhaseSelect(null)}
            className={`inline-flex items-center justify-center gap-1 rounded-lg px-2 py-2 text-xs font-semibold transition ${
              activePhaseLoop === null
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Ciclo
          </button>
          <button
            type="button"
            onClick={() => handlePhaseSelect('initial')}
            className={`rounded-lg px-2 py-2 text-xs font-semibold transition ${
              activePhaseLoop === 'initial'
                ? 'bg-slate-800 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Inicial
          </button>
          <button
            type="button"
            onClick={() => handlePhaseSelect('eccentric')}
            className={`rounded-lg px-2 py-2 text-xs font-semibold transition ${
              activePhaseLoop === 'eccentric'
                ? 'bg-amber-500 text-white'
                : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
            }`}
          >
            Excéntrica
          </button>
          <button
            type="button"
            onClick={() => handlePhaseSelect('concentric')}
            className={`rounded-lg px-2 py-2 text-xs font-semibold transition ${
              activePhaseLoop === 'concentric'
                ? 'bg-emerald-600 text-white'
                : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
            }`}
          >
            Concéntrica
          </button>
        </div>
      </section>

      {/* Scannable Exercise Guide (20-30s between sets) */}
      <div className="space-y-4 px-4 pt-5">
        <p className="text-sm leading-relaxed text-slate-700">
          {exercise.summary}
        </p>

        {/* Muscles Worked */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <h2 className="text-sm font-bold text-slate-900">
            Músculos trabajados
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {exercise.muscles.primary.map((muscleId) => (
              <span
                key={muscleId}
                className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700 ring-1 ring-red-200"
              >
                <span className="h-2 w-2 rounded-full bg-red-600" />
                {MUSCLE_MAP[muscleId]?.label ?? muscleId} (Principal)
              </span>
            ))}
            {exercise.muscles.secondary.map((muscleId) => (
              <span
                key={muscleId}
                className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-700 ring-1 ring-orange-200"
              >
                <span className="h-2 w-2 rounded-full bg-orange-500" />
                {MUSCLE_MAP[muscleId]?.label ?? muscleId} (Secundario)
              </span>
            ))}
          </div>
        </div>

        {/* Execution Cues */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            Cómo ejecutarlo
          </h2>
          <ul className="mt-3 space-y-2.5 text-sm text-slate-700">
            {exercise.executionCues.map((cue, index) => (
              <li key={index} className="flex gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-700">
                  {index + 1}
                </span>
                <span>{cue}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Routine Orchestration */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <ListChecks className="h-4 w-4 text-slate-700" />
            Cómo orquestarlo en tu rutina
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-slate-700">
            {exercise.routineTips.map((tip, index) => (
              <li key={index} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
