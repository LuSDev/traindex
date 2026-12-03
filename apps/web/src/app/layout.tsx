import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Traindex — Guía 3D de Ejercicios',
  description:
    'Plataforma web con visor 3D interactivo para ejecución biomecánica y guías por QR en gimnasio.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className="min-h-screen bg-slate-50 text-slate-900">
        {children}
      </body>
    </html>
  );
}
