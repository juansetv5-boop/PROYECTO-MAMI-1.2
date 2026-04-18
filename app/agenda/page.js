'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, Brain, Calendar } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';
import { generateWorkshops } from '@/lib/workshopUtils';
import AgendaModule from '@/components/AgendaModule';

export default function AgendaPage() {
    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchPatients();
    }, []);

    const fetchPatients = async () => {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('pacientes')
                .select('*');

            if (error) throw error;
            setPatients(data);
        } catch (error) {
            console.error('Error fetching patients:', error);
        } finally {
            setLoading(false);
        }
    };

    const { ready: readyWorkshops } = generateWorkshops(patients);

    return (
        <div className="min-h-screen bg-black-matte text-muted selection:bg-gold/30 selection:text-gold flex flex-col">
            {/* Simple Navigation */}
            <nav className="bg-card-depth border-b border-gold/10 px-6 py-4 flex items-center justify-between sticky top-0 z-50">
                <div className="flex items-center gap-6">
                    <Link href="/" className="flex items-center gap-3">
                        <Brain className="text-gold" size={20} />
                        <h1 className="text-lg font-serif italic text-white leading-none">NeuroSync</h1>
                    </Link>
                    <div className="flex gap-4">
                        <Link href="/agenda" className="text-xs font-mono font-bold text-gold uppercase tracking-widest border-b border-gold px-3 py-1">Agenda</Link>
                        <Link href="/pacientes" className="text-xs font-mono font-bold text-muted hover:text-gold uppercase tracking-widest px-3 py-1 rounded-md transition-colors">Expedientes</Link>
                    </div>
                </div>
            </nav>

            <main className="max-w-[1700px] mx-auto w-full px-6 py-12 flex-grow">
                <div className="mb-12">
                    <h2 className="text-4xl font-serif italic text-white mb-2">Agenda de <span className="text-gold not-italic">Talleres</span></h2>
                    <p className="text-sm font-light opacity-60">Programación de tiempos terapéuticos por bloques horarios.</p>
                </div>

                <AgendaModule readyWorkshops={readyWorkshops} />
            </main>

            <footer className="py-12 border-t border-white/5 text-center mt-auto">
                <p className="text-[10px] font-mono text-muted uppercase tracking-[0.5em]">NeuroSync Intelligence • 2026</p>
            </footer>
        </div>
    );
}
