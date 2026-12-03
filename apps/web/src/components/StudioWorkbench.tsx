'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Camera,
  Download,
  ExternalLink,
  FolderOpen,
  Pause,
  Play,
  Plus,
  Save,
} from 'lucide-react';
import {
  MUSCLE_CATALOG,
  type ExerciseDefinition,
  type MuscleId,
} from '@traindex/core';
import type { CameraPose } from '@traindex/viewer';
import { DynamicExerciseCanvas } from './DynamicExerciseCanvas';

interface StudioWorkbenchProps {
  initialExercises: ExerciseDefinition[];
  initialSelectedId?: string;
}

type MuscleRole = 'none' | 'primary' | 'secondary';

function getMuscleRole(
  exercise: ExerciseDefinition,
  muscleId: MuscleId,
): MuscleRole {
  if (exercise.muscles.primary.includes(muscleId)) return 'primary';
  if (exercise.muscles.secondary.includes(muscleId)) return 'secondary';
  return 'none';
}

export function StudioWorkbench({
  initialExercises,
  initialSelectedId,
}: StudioWorkbenchProps) {
  const initialExercise =
    initialExercises.find((e) => e.id === initialSelectedId) ??
    initialExercises[0]!;

  const [exercise, setExercise] = useState<ExerciseDefinition>(initialExercise);
  const [currentTime, setCurrentTime] = useState(initialExercise.phases.initial);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<0.5 | 1>(1);
  const [activeCameraPresetId, setActiveCameraPresetId] = useState<string>(
    initialExercise.cameraPresets[0]?.id ?? 'threeQuarter',
  );
  const [liveCameraPose, setLiveCameraPose] = useState<CameraPose | null>(null);
  const [newPresetLabel, setNewPresetLabel] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleSelectExercise = (id: string) => {
    const found = initialExercises.find((e) => e.id === id);
    if (!found) return;
    setExercise(found);
    setCurrentTime(found.phases.initial);
    setIsPlaying(false);
    setActiveCameraPresetId(found.cameraPresets[0]?.id ?? '');
    setStatusMessage(null);
  };

  const cycleMuscle = (muscleId: MuscleId) => {
    setExercise((prev) => {
      const role = getMuscleRole(prev, muscleId);
      const nextPrimary = prev.muscles.primary.filter((m) => m !== muscleId);
      const nextSecondary = prev.muscles.secondary.filter((m) => m !== muscleId);

      if (role === 'none') {
        nextPrimary.push(muscleId);
      } else if (role === 'primary') {
        nextSecondary.push(muscleId);
      }

      return {
        ...prev,
        muscles: {
          primary: nextPrimary,
          secondary: nextSecondary,
        },
      };
    });
  };

  const stampPhaseTime = (
    target:
      | 'initial'
      | 'eccentricStart'
      | 'eccentricEnd'
      | 'concentricStart'
      | 'concentricEnd',
  ) => {
    const rounded = Number(currentTime.toFixed(2));
    setExercise((prev) => {
      const phases = { ...prev.phases };
      if (target === 'initial') {
        phases.initial = rounded;
      } else if (target === 'eccentricStart') {
        phases.eccentric = [rounded, Math.max(rounded, phases.eccentric[1])];
      } else if (target === 'eccentricEnd') {
        phases.eccentric = [Math.min(rounded, phases.eccentric[0]), rounded];
      } else if (target === 'concentricStart') {
        phases.concentric = [rounded, Math.max(rounded, phases.concentric[1])];
      } else if (target === 'concentricEnd') {
        phases.concentric = [Math.min(rounded, phases.concentric[0]), rounded];
      }
      return { ...prev, phases };
    });
  };

  const captureCurrentCameraToPreset = () => {
    if (!liveCameraPose) {
      setStatusMessage('Rotá primero la cámara en el visor 3D para capturar su posición.');
      return;
    }
    setExercise((prev) => ({
      ...prev,
      cameraPresets: prev.cameraPresets.map((preset) =>
        preset.id === activeCameraPresetId
          ? {
              ...preset,
              position: liveCameraPose.position,
              target: liveCameraPose.target,
            }
          : preset,
      ),
    }));
    setStatusMessage(`Ángulo "${activeCameraPresetId}" actualizado.`);
  };

  const addNewCameraPreset = () => {
    const label = newPresetLabel.trim();
    if (!label) return;
    const pose = liveCameraPose ?? {
      position: [2.4, 1.5, 2.6] as [number, number, number],
      target: [0, 0.72, 0] as [number, number, number],
    };
    const id = label
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    if (!id) return;

    setExercise((prev) => ({
      ...prev,
      cameraPresets: [
        ...prev.cameraPresets.filter((p) => p.id !== id),
        { id, label, position: pose.position, target: pose.target },
      ],
    }));
    setActiveCameraPresetId(id);
    setNewPresetLabel('');
    setStatusMessage(`Preset "${label}" agregado.`);
  };

  const handleLocalGlbPick = (
    field: 'dollUrl' | 'machineUrl' | 'animationUrl',
    file: File | undefined,
  ) => {
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    setExercise((prev) => ({
      ...prev,
      assets: {
        ...prev.assets,
        [field]: objectUrl,
      },
    }));
    setStatusMessage(`Cargado localmente ${file.name} (${(file.size / 1024).toFixed(0)} KB).`);
  };

  const handleSaveToProject = async () => {
    setIsSaving(true);
    setStatusMessage(null);
    try {
      const res = await fetch('/api/studio/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(exercise),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        path?: string;
        bytes?: number;
        error?: string;
      };
      if (!res.ok) {
        setStatusMessage(`Error: ${data.error ?? 'No se pudo guardar'}`);
      } else {
        setStatusMessage(
          `Guardado en ${data.path} (${((data.bytes ?? 0) / 1024).toFixed(2)} KB)`,
        );
      }
    } catch {
      setStatusMessage('Error de red al guardar en el proyecto.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(exercise, null, 2) + '\n'], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${exercise.id || 'exercise'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Studio Header */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-3">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <span className="inline-block rounded bg-slate-900 px-2 py-0.5 text-[10px] font-bold tracking-wider text-white uppercase">
              Pipeline Studio
            </span>
            <h1 className="text-base font-bold text-slate-900">
              Editor de Fases, Músculos y Cámaras
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={exercise.id}
            onChange={(e) => handleSelectExercise(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800"
            aria-label="Seleccionar ejercicio"
          >
            {initialExercises.map((ex) => (
              <option key={ex.id} value={ex.id}>
                {ex.name} ({ex.id})
              </option>
            ))}
          </select>

          <Link
            href={`/e/${exercise.id}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Ver QR público
          </Link>

          <button
            type="button"
            onClick={handleDownloadJson}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" />
            Descargar JSON
          </button>

          <button
            type="button"
            onClick={handleSaveToProject}
            disabled={isSaving}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
          >
            <Save className="h-3.5 w-3.5" />
            {isSaving ? 'Guardando...' : 'Guardar en proyecto'}
          </button>
        </div>
      </header>

      {statusMessage ? (
        <div className="border-b border-emerald-200 bg-emerald-50 px-5 py-2 text-xs font-medium text-emerald-900">
          {statusMessage}
        </div>
      ) : null}

      {/* Split-Screen Workbench */}
      <div className="grid grid-cols-1 gap-4 p-4 lg:grid-cols-12">
        {/* Left: 3D Viewport + Timeline Scrubber */}
        <div className="space-y-3 lg:col-span-7">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
            <DynamicExerciseCanvas
              exercise={exercise}
              currentTime={currentTime}
              isPlaying={isPlaying}
              speed={speed}
              activeCameraPresetId={activeCameraPresetId}
              onTimeUpdate={setCurrentTime}
              onCameraChange={setLiveCameraPose}
              className="h-[440px] w-full lg:h-[540px]"
            />

            {/* Timeline Bar */}
            <div className="border-t border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white hover:bg-slate-800"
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
                    step={0.01}
                    value={currentTime}
                    onChange={(e) => {
                      setIsPlaying(false);
                      setCurrentTime(Number(e.target.value));
                    }}
                    className="h-2 w-full cursor-pointer accent-slate-900"
                  />
                  <div className="mt-1 flex justify-between text-xs font-medium text-slate-600">
                    <span>Tiempo actual: {currentTime.toFixed(2)}s</span>
                    <span>Duración total: {exercise.phases.duration}s</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSpeed((s) => (s === 1 ? 0.5 : 1))}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700"
                >
                  {speed}x
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Authoring Controls */}
        <div className="space-y-4 lg:col-span-5">
          {/* Metadata */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <h2 className="text-sm font-bold text-slate-900">
              1. Metadatos y Assets (.glb)
            </h2>
            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <label className="text-xs font-medium text-slate-600">
                ID (slug QR)
                <input
                  type="text"
                  value={exercise.id}
                  onChange={(e) =>
                    setExercise((prev) => ({ ...prev, id: e.target.value }))
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-slate-900"
                />
              </label>
              <label className="text-xs font-medium text-slate-600">
                Máquina
                <input
                  type="text"
                  value={exercise.machineName}
                  onChange={(e) =>
                    setExercise((prev) => ({
                      ...prev,
                      machineName: e.target.value,
                    }))
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-slate-900"
                />
              </label>
              <label className="text-xs font-medium text-slate-600 sm:col-span-2">
                Nombre del ejercicio
                <input
                  type="text"
                  value={exercise.name}
                  onChange={(e) =>
                    setExercise((prev) => ({ ...prev, name: e.target.value }))
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-slate-900"
                />
              </label>
            </div>

            {/* Local GLB Drop/Pickers */}
            <div className="mt-3 grid grid-cols-3 gap-2 border-t border-slate-100 pt-3">
              {(
                [
                  ['dollUrl', 'Doll .glb'],
                  ['machineUrl', 'Máquina .glb'],
                  ['animationUrl', 'Anim .glb'],
                ] as const
              ).map(([field, label]) => (
                <label
                  key={field}
                  className="flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 px-2 py-2 text-center text-[11px] font-medium text-slate-600 hover:bg-slate-100"
                >
                  <FolderOpen className="mb-1 h-3.5 w-3.5 text-slate-500" />
                  <span>{label}</span>
                  <input
                    type="file"
                    accept=".glb,.gltf"
                    className="hidden"
                    onChange={(e) =>
                      handleLocalGlbPick(field, e.target.files?.[0])
                    }
                  />
                </label>
              ))}
            </div>
          </div>

          {/* Phases Marker */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <h2 className="text-sm font-bold text-slate-900">
              2. Marcador de Fases Biomecánicas
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Mové el timeline y apretá un botón para capturar el segundo exacto.
            </p>
            <div className="mt-3 space-y-2 text-xs">
              <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
                <span>
                  Inicial: <strong>{exercise.phases.initial}s</strong>
                </span>
                <button
                  type="button"
                  onClick={() => stampPhaseTime('initial')}
                  className="rounded bg-slate-900 px-2 py-1 text-[11px] font-semibold text-white"
                >
                  Fijar actual
                </button>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-amber-50 px-3 py-2">
                <span>
                  Excéntrica:{' '}
                  <strong>
                    {exercise.phases.eccentric[0]}s –{' '}
                    {exercise.phases.eccentric[1]}s
                  </strong>
                </span>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => stampPhaseTime('eccentricStart')}
                    className="rounded bg-amber-600 px-2 py-1 text-[11px] font-semibold text-white"
                  >
                    Inicio
                  </button>
                  <button
                    type="button"
                    onClick={() => stampPhaseTime('eccentricEnd')}
                    className="rounded bg-amber-600 px-2 py-1 text-[11px] font-semibold text-white"
                  >
                    Fin
                  </button>
                </div>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-emerald-50 px-3 py-2">
                <span>
                  Concéntrica:{' '}
                  <strong>
                    {exercise.phases.concentric[0]}s –{' '}
                    {exercise.phases.concentric[1]}s
                  </strong>
                </span>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => stampPhaseTime('concentricStart')}
                    className="rounded bg-emerald-600 px-2 py-1 text-[11px] font-semibold text-white"
                  >
                    Inicio
                  </button>
                  <button
                    type="button"
                    onClick={() => stampPhaseTime('concentricEnd')}
                    className="rounded bg-emerald-600 px-2 py-1 text-[11px] font-semibold text-white"
                  >
                    Fin
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Muscle Selector */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <h2 className="text-sm font-bold text-slate-900">
              3. Músculos Activos (clic para alternar)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Inactivo → <span className="font-semibold text-red-600">Principal</span> →{' '}
              <span className="font-semibold text-orange-600">Secundario</span>
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {MUSCLE_CATALOG.map((muscle) => {
                const role = getMuscleRole(exercise, muscle.id);
                const style =
                  role === 'primary'
                    ? 'bg-red-600 text-white border-red-600'
                    : role === 'secondary'
                      ? 'bg-orange-500 text-white border-orange-500'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100';
                return (
                  <button
                    key={muscle.id}
                    type="button"
                    onClick={() => cycleMuscle(muscle.id)}
                    className={`rounded-full border px-2.5 py-1 text-xs font-medium transition ${style}`}
                  >
                    {muscle.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Camera Presets */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <h2 className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
              <Camera className="h-4 w-4" />
              4. Presets de Cámara
            </h2>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {exercise.cameraPresets.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setActiveCameraPresetId(preset.id)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                    preset.id === activeCameraPresetId
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={captureCurrentCameraToPreset}
                className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100"
              >
                Capturar vista actual en preset
              </button>
            </div>

            <div className="mt-2.5 flex gap-2">
              <input
                type="text"
                value={newPresetLabel}
                onChange={(e) => setNewPresetLabel(e.target.value)}
                placeholder="Nuevo ángulo (ej. Detalle codo)"
                className="flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
              />
              <button
                type="button"
                onClick={addNewCameraPreset}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
              >
                <Plus className="h-3.5 w-3.5" />
                Agregar
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
