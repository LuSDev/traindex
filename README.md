# Traindex Exercise Guide

Plataforma web B2B para gimnasios con visor 3D interactivo accesible mediante códigos QR en máquinas y un **Pipeline Studio** interno para etiquetar fases biomecánicas, músculos activos y presets de cámara.

## Arquitectura del Monorepo

El proyecto está organizado como un monorepo con **pnpm workspaces**:

- **`packages/core` (`@traindex/core`)**: Contratos y tipos compartidos (`ExerciseDefinition`, `MuscleId`, `ExercisePhases`, `CameraPreset`), catálogo de músculos en español, helpers de fase y datos de ejemplo.
- **`packages/viewer` (`@traindex/viewer`)**: Visor 3D compartido construido con **Three.js** y **React Three Fiber**. Incluye:
  - `ExerciseCanvas`: escena con `OrbitControls`, transición suave entre presets de cámara, control de velocidad (`0.5x` / `1x`) y bucle por fase.
  - `ProceduralBenchPress`: maniquí anatómico estilizado en tiempo real realizando press de banca plano con mancuernas (con resaltado dinámico de músculos primarios y secundarios).
  - `GltfExerciseScene`: cargador desacoplado de modelos `.glb` (`dollUrl`, `machineUrl`, `animationUrl`).
- **`apps/web` (`@traindex/web`)**: Aplicación **Next.js (App Router)** + **Tailwind CSS**:
  - `/` — Hub principal y catálogo de ejercicios disponibles.
  - `/e/[id]` — Visor público móvil diseñado para escaneo por QR (sin login ni descargas): rotación 360°, salto o bucle a **Posición inicial**, **Fase excéntrica** y **Fase concéntrica**, músculos trabajados, pasos de ejecución y consejos de rutina.
  - `/studio` — Herramienta interna de pipeline para previsualizar archivos `.glb` locales, capturar tiempos de fase desde el scrubber, alternar músculos primarios/secundarios, guardar ángulos de cámara y exportar el JSON final vía `POST /api/studio/export`.

## Requisitos previos

- **Node.js** `>= 20`
- **pnpm** `>= 10`

## Instalación y comandos

```bash
# Instalar dependencias de todo el monorepo
pnpm install

# Levantar el servidor de desarrollo (http://localhost:3000)
pnpm dev

# Verificar tipos TypeScript en todos los paquetes
pnpm typecheck

# Generar build de producción
pnpm build
```

## Flujo desacoplado de assets 3D

Para minimizar el peso en redes móviles dentro del gimnasio, los assets se separan en tres capas independientes:

1. **Doll base (`doll.glb`)**: único modelo anatómico riggeado reutilizable en caché, con mallas/materiales nombrados según `MuscleId`.
2. **Máquinas (`machine.glb`)**: modelos genéricos livianos por tipo de equipo.
3. **Animación + Metadata (`animation.glb` + `public/exercises/<id>.json`)**: pistas de animación por ejercicio junto con el JSON generado desde `/studio` con fases, músculos y presets de cámara.
