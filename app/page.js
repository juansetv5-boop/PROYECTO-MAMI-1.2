'use client';

import Link from "next/link";
import {
  PlusCircle,
  History,
  Brain,
  ChevronRight,
  Activity,
  Calendar
} from "lucide-react";

export default function Home() {
  return (
    <div className="flex-1 flex flex-col bg-black-matte min-h-screen">
      <main className="flex-1 flex flex-col items-center justify-center px-4 md:px-8 py-12 relative z-10">

        {/* Simple Elite Branding */}
        <div className="mb-12 flex items-center gap-4">
          <div className="bg-gold p-2 rounded-xl">
            <Brain className="text-black" size={24} />
          </div>
          <h1 className="text-2xl font-serif italic text-white">NeuroSync</h1>
        </div>

        {/* Hero Text - Original Message */}
        <div className="text-center max-w-4xl mb-16">
          <h2 className="text-5xl md:text-6xl font-serif font-bold text-white mb-6">
            Gestión de Práctica <span className="text-gold italic">Neuropsicológica</span>
          </h2>
          <p className="text-lg text-muted font-light max-w-xl mx-auto">
            Plataforma clínica para la organización de expedientes y programación de tiempos terapéuticos.
          </p>
        </div>

        {/* Action Grid - Restored original component organization */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-5xl">

          <Link href="/pacientes" className="group">
            <div className="h-full bg-card-depth p-8 rounded-[2rem] border border-gold/30 hover:border-gold/80 transition-all duration-500 shadow-xl overflow-hidden relative metallic-plate">
              <div className="flex justify-between items-start mb-6">
                <PlusCircle className="text-gold" size={24} />
                <ArrowUpRight className="text-muted/20 group-hover:text-gold transition-colors" size={16} />
              </div>
              <h3 className="text-xl font-serif italic text-white mb-3">Nuevo Expediente</h3>
              <p className="text-muted text-sm font-light">Importar y procesar datos clínicos desde Excel.</p>
            </div>
          </Link>

          <Link href="/agenda" className="group">
            <div className="h-full bg-card-depth p-8 rounded-[2rem] border border-gold/30 hover:border-gold/80 transition-all duration-500 shadow-xl overflow-hidden relative metallic-plate">
              <div className="flex justify-between items-start mb-6">
                <Calendar className="text-gold" size={24} />
                <ArrowUpRight className="text-muted/20 group-hover:text-gold transition-colors" size={16} />
              </div>
              <h3 className="text-xl font-serif italic text-white mb-3">Agenda de Talleres</h3>
              <p className="text-muted text-sm font-light">Programación por bloques de 4 horas con control de cupos.</p>
            </div>
          </Link>

          <Link href="/pacientes" className="group">
            <div className="h-full bg-card-depth p-8 rounded-[2rem] border border-gold/30 hover:border-gold/80 transition-all duration-500 shadow-xl overflow-hidden relative metallic-plate">
              <div className="flex justify-between items-start mb-6">
                <History className="text-gold" size={24} />
                <ArrowUpRight className="text-muted/20 group-hover:text-gold transition-colors" size={16} />
              </div>
              <h3 className="text-xl font-serif italic text-white mb-3">Ver Historial</h3>
              <p className="text-muted text-sm font-light">Consulta de pacientes segmentados por institución.</p>
            </div>
          </Link>

        </div>
      </main>

      <footer className="py-12 border-t border-white/5 flex flex-col items-center gap-4 text-center">
        <Activity className="text-gold opacity-30" size={24} />
        <p className="text-[10px] font-mono font-bold text-muted uppercase tracking-[0.5em]">NeuroSync Intelligence • 2026</p>
      </footer>
    </div>
  );
}

function ArrowUpRight({ size, className }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <line x1="7" y1="17" x2="17" y2="7"></line>
      <polyline points="7 7 17 7 17 17"></polyline>
    </svg>
  );
}
