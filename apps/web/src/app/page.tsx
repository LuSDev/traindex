import Link from 'next/link';
import { QrCode, Sliders, Dumbbell, ArrowRight } from 'lucide-react';
import { listExercises } from '@/lib/exercises';

export default async function HomePage() {
  const exercises = await listExercises();

  return (
    <main className="mx-auto min-h-screen max-w-4xl px-4 py-12">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xs">
        <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
          <Dumbbell className="h-3.5 w-3.5" />
          Traindex Exercise Guide · Monorepo PoC
        </div>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          Guía 3D de ejercicios por QR + Studio de Pipeline
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
          Arquitectura unificada con <strong>Next.js</strong> y{' '}
          <strong>React Three Fiber</strong>: el mismo motor 3D alimenta tanto
          el visor móvil que abre el socio en el gimnasio como la herramienta
          interna para etiquetar fases, músculos y cámaras.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Link
            href="/e/dumbbell-bench-press"
            className="group rounded-2xl border border-slate-200 bg-slate-50 p-5 transition hover:border-slate-900 hover:bg-white"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                <QrCode className="h-5 w-5" />
              </span>
              <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-slate-900" />
            </div>
            <h2 className="mt-4 text-base font-bold text-slate-900">
              Visor Público QR (/e/[id])
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Experiencia móvil sin fricción: rotación 360°, salto a posición
              inicial / excéntrica / concéntrica, cámara lenta y guía rápida.
            </p>
          </Link>

          <Link
            href="/studio"
            className="group rounded-2xl border border-slate-200 bg-slate-50 p-5 transition hover:border-slate-900 hover:bg-white"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500 text-white">
                <Sliders className="h-5 w-5" />
              </span>
              <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-slate-900" />
            </div>
            <h2 className="mt-4 text-base font-bold text-slate-900">
              Pipeline Studio (/studio)
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Herramienta interna para previsualizar archivos .glb locales,
              marcar fases biomecánicas, asignar músculos y exportar el JSON.
            </p>
          </Link>
        </div>
      </div>

      <section className="mt-8">
        <h2 className="text-sm font-bold tracking-wide text-slate-500 uppercase">
          Catálogo disponible ({exercises.length})
        </h2>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {exercises.map((ex) => (
            <div
              key={ex.id}
              className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4"
            >
              <div>
                <p className="text-xs font-medium text-slate-500">
                  {ex.machineName}
                </p>
                <p className="text-sm font-bold text-slate-900">{ex.name}</p>
              </div>
              <div className="flex gap-2">
                <Link
                  href={`/e/${ex.id}`}
                  className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  Abrir visor
                </Link>
                <Link
                  href={`/studio?exercise=${ex.id}`}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Editar
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
