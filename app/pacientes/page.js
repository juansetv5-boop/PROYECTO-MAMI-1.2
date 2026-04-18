'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
    Search,
    Filter,
    FileSpreadsheet,
    Users,
    ArrowLeft,
    Brain,
    Calendar,
    ChevronRight
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { supabase } from '@/lib/supabaseClient';

const DIAGNOSIS_COLORS = {
    'TDH': 'text-amber-500 bg-amber-500/10 border-amber-500/20',
    'TEA': 'text-blue-500 bg-blue-500/10 border-blue-500/20',
    'OTROS': 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20'
};

export default function PacientesPage() {
    const [pacientes, setPacientes] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterCategory, setFilterCategory] = useState('TODOS');
    const [loading, setLoading] = useState(true);
    const [importing, setImporting] = useState(false);

    useEffect(() => {
        fetchPacientes();
    }, []);

    const fetchPacientes = async () => {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('pacientes')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;
            setPacientes(data || []);
        } catch (error) {
            console.error('Error fetching patients:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleImport = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setImporting(true);
        const reader = new FileReader();
        reader.onload = async (evt) => {
            try {
                const bstr = evt.target.result;
                const wb = XLSX.read(bstr, { type: 'binary' });
                const wsname = wb.SheetNames[0];
                const ws = wb.Sheets[wsname];
                const data = XLSX.utils.sheet_to_json(ws);

                await Promise.all(data.map(async (row) => {
                    const { error } = await supabase
                        .from('pacientes')
                        .insert([{
                            nombre: row.nombre || row.Nombre,
                            edad: parseInt(row.edad || row.Edad),
                            colegio: row.colegio || row.Colegio || 'Particular',
                            diagnostico: row.diagnostico || row.Diagnostico || 'OTROS'
                        }]);
                    if (error) console.error('Insert error:', error);
                }));

                await fetchPacientes();
            } catch (error) {
                console.error('Import error:', error);
            } finally {
                setImporting(false);
            }
        };
        reader.readAsBinaryString(file);
    };

    const schools = useMemo(() => {
        const grouped = {};
        pacientes.forEach(p => {
            const school = p.colegio || 'Particular';
            if (!grouped[school]) grouped[school] = [];
            grouped[school].push(p);
        });
        return grouped;
    }, [pacientes]);

    const filteredSchools = useMemo(() => {
        const result = {};
        Object.keys(schools).forEach(schoolName => {
            const filteredPatients = schools[schoolName].filter(p => {
                const matchesSearch = p.nombre.toLowerCase().includes(searchTerm.toLowerCase());
                const matchesFilter = filterCategory === 'TODOS' || p.diagnostico === filterCategory;
                return matchesSearch && matchesFilter;
            });
            if (filteredPatients.length > 0) result[schoolName] = filteredPatients;
        });
        return result;
    }, [schools, searchTerm, filterCategory]);

    return (
        <div className="min-h-screen bg-black-matte text-muted flex flex-col">

            {/* Simple Navigation */}
            <nav className="bg-card-depth border-b border-gold/10 px-6 py-4 flex items-center justify-between sticky top-0 z-50">
                <div className="flex items-center gap-6">
                    <Link href="/" className="flex items-center gap-3">
                        <Brain className="text-gold" size={20} />
                        <h1 className="text-lg font-serif italic text-white leading-none">NeuroSync</h1>
                    </Link>
                    <div className="flex gap-4">
                        <Link href="/agenda" className="text-xs font-mono font-bold text-muted hover:text-gold uppercase tracking-widest px-3 py-1 rounded-md transition-colors">Agenda</Link>
                        <Link href="/pacientes" className="text-xs font-mono font-bold text-gold uppercase tracking-widest border-b border-gold px-3 py-1">Expedientes</Link>
                    </div>
                </div>

                <label className={`cursor-pointer group flex items-center gap-3 bg-white/5 px-4 py-2 rounded-xl border border-gold/30 hover:border-gold/80 transition-all ${importing ? 'opacity-50' : ''}`}>
                    <FileSpreadsheet size={16} className="text-gold" />
                    <span className="text-[10px] font-mono font-bold text-white uppercase tracking-widest">{importing ? 'Procesando...' : 'Importar Excel'}</span>
                    <input type="file" className="hidden" accept=".xlsx,.xls" onChange={handleImport} disabled={importing} />
                </label>
            </nav>

            <main className="max-w-[1400px] mx-auto px-6 w-full py-12 flex-grow">

                {/* Search Hub */}
                <div className="flex flex-col md:flex-row gap-4 mb-12 bg-card-depth p-6 rounded-3xl border border-gold/20 shadow-xl">
                    <div className="relative flex-grow">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={16} />
                        <input
                            type="text"
                            placeholder="Buscar expediente..."
                            className="w-full bg-black-matte border border-white/5 rounded-xl py-3 pl-12 pr-4 text-xs font-mono text-white focus:outline-none focus:border-gold/50 transition-all uppercase"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div className="flex gap-2">
                        {['TODOS', 'TDH', 'TEA', 'OTROS'].map(cat => (
                            <button
                                key={cat}
                                onClick={() => setFilterCategory(cat)}
                                className={`px-4 py-3 rounded-xl text-[10px] font-mono font-bold tracking-widest transition-all uppercase
                                    ${filterCategory === cat
                                        ? 'bg-gold text-black'
                                        : 'bg-white/5 text-muted hover:text-gold'
                                    }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                </div>

                {/* School Grouped List */}
                <div className="space-y-12">
                    {loading ? (
                        <div className="py-20 text-center text-muted font-mono animate-pulse">Cargando base de datos clínico...</div>
                    ) : Object.keys(filteredSchools).length > 0 ? (
                        Object.keys(filteredSchools).map(schoolName => (
                            <section key={schoolName}>
                                <h3 className="text-2xl font-serif italic text-white mb-6 flex items-center gap-4">
                                    <span className="w-8 h-[1px] bg-gold/50"></span>
                                    {schoolName}
                                    <span className="text-xs font-mono opacity-30 not-italic">({filteredSchools[schoolName].length})</span>
                                </h3>

                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                                    {filteredSchools[schoolName].map(paciente => (
                                        <div
                                            key={paciente.id}
                                            className="bg-card-depth p-6 rounded-2xl border border-gold/10 hover:border-gold/40 transition-all duration-300 group shadow-md"
                                        >
                                            <div className="flex justify-between items-start mb-4">
                                                <div className="w-10 h-10 bg-white/5 rounded-lg flex items-center justify-center border border-white/5">
                                                    <Users size={18} className="text-muted group-hover:text-gold transition-colors" />
                                                </div>
                                                <div className={`px-3 py-1 rounded-full text-[8px] font-mono font-bold uppercase tracking-widest border ${DIAGNOSIS_COLORS[paciente.diagnostico] || DIAGNOSIS_COLORS['OTROS']}`}>
                                                    {paciente.diagnostico}
                                                </div>
                                            </div>
                                            <h4 className="text-lg font-serif italic text-white group-hover:text-gold transition-colors mb-4 line-clamp-1">
                                                {paciente.nombre}
                                            </h4>
                                            <div className="flex items-center justify-between opacity-60">
                                                <span className="text-[10px] font-mono uppercase tracking-widest">{paciente.edad} Años</span>
                                                <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        ))
                    ) : (
                        <div className="py-20 text-center opacity-30 font-mono tracking-widest">No se encontraron expedientes.</div>
                    )}
                </div>
            </main>
        </div>
    );
}
