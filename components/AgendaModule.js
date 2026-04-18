'use client';

import React, { useState, useEffect } from 'react';
import { Clock, X, Sparkles, Activity, Calendar as CalendarIcon, AlertTriangle } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';
import WorkshopSelector from './WorkshopSelector';

const TIME_BLOCKS = [
    { id: '1', label: '2:00 PM - 3:00 PM' },
    { id: '2', label: '3:00 PM - 4:00 PM' },
    { id: '3', label: '4:00 PM - 5:00 PM' },
    { id: '4', label: '5:00 PM - 6:00 PM' }
];

export default function AgendaModule({ readyWorkshops }) {
    const [agenda, setAgenda] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchAgenda();
    }, []);

    const fetchAgenda = async () => {
        setLoading(true);
        console.log('--- FETCH AGENDA START ---');
        try {
            const { data, error: fetchError } = await supabase
                .from('agenda')
                .select('*');

            if (fetchError) throw fetchError;

            const agendaMap = {};
            data?.forEach(item => {
                agendaMap[item.block_id] = item;
            });
            setAgenda(agendaMap);
        } catch (err) {
            console.error('Error fetching agenda:', err);
            setError('No se pudo cargar la agenda.');
        } finally {
            setLoading(false);
            console.log('--- FETCH AGENDA END ---');
        }
    };

    const assignWorkshop = async (blockId, workshop) => {
        if (agenda[blockId]) {
            alert('¡Atención! Este bloque ya está ocupado.');
            return;
        }

        const assignment = {
            block_id: blockId,
            workshop_id: workshop.id,
            workshop_name: workshop.title,
            colegio: workshop.origin,
            count: `${workshop.children.length}/10`,
            diagnosis_color: workshop.isIntegral ? 'bg-blue-500' : (workshop.category?.color?.replace('text-', 'bg-') || 'bg-slate-500')
        };

        try {
            const { data: existing } = await supabase
                .from('agenda')
                .select('id')
                .eq('block_id', blockId)
                .maybeSingle();

            if (existing) {
                alert('¡Atención! Este bloque ya fue ocupado.');
                fetchAgenda();
                return;
            }

            const { error: insertError } = await supabase
                .from('agenda')
                .insert(assignment);

            if (insertError) throw insertError;
            fetchAgenda();
        } catch (err) {
            alert('Error al asignar: ' + err.message);
        }
    };

    const clearSlot = async (blockId) => {
        try {
            const { error: deleteError } = await supabase
                .from('agenda')
                .delete()
                .eq('block_id', blockId);

            if (deleteError) throw deleteError;
            setAgenda(prev => {
                const newAgenda = { ...prev };
                delete newAgenda[blockId];
                return newAgenda;
            });
        } catch (err) {
            alert('Error al liberar bloque: ' + err.message);
        }
    };

    const onDrop = (e, blockId) => {
        e.preventDefault();
        const workshopData = e.dataTransfer.getData('workshop');
        if (workshopData) {
            const workshop = JSON.parse(workshopData);
            assignWorkshop(blockId, workshop);
        }
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 animate-in fade-in duration-1000">
            {/* Sidebar Talleres - Uses Unified Design */}
            <div className="lg:col-span-3">
                <WorkshopSelector
                    workshops={readyWorkshops}
                    onSelect={(ws) => {
                        const availableBlock = TIME_BLOCKS.find(b => !agenda[b.id]);
                        if (availableBlock) assignWorkshop(availableBlock.id, ws);
                    }}
                />
            </div>

            {/* Timeline Agenda - Elites Layout */}
            <div className="lg:col-span-9">
                <div className="bg-black-matte rounded-[3rem] p-10 md:p-14 shadow-2xl border border-white/5 relative overflow-hidden">
                    {/* Subtle Radial Glow */}
                    <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gold/5 blur-[150px] rounded-full"></div>

                    <div className="relative z-10">
                        {/* Header Elite */}
                        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16 px-4">
                            <div>
                                <h3 className="text-4xl md:text-5xl font-serif text-white mb-4 tracking-tighter italic">
                                    Timeline <span className="text-gold not-italic">Agenda</span>
                                </h3>
                                <div className="flex items-center gap-4">
                                    <div className="h-[1px] w-16 bg-gold"></div>
                                    <p className="text-[10px] font-mono text-muted uppercase tracking-[0.5em]">Arquitectura de Información Clínica</p>
                                </div>
                            </div>
                            <div className="bg-card-depth px-6 py-3 rounded-2xl border border-white/5 flex items-center gap-4">
                                <CalendarIcon size={18} className="text-gold" />
                                <span className="text-xs font-mono font-bold text-white uppercase tracking-widest leading-none">
                                    {new Date().toLocaleDateString('es-ES', { day: 'numeric', month: 'long' })}
                                </span>
                            </div>
                        </div>

                        {error && (
                            <div className="mb-8 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center gap-3 text-red-500 text-[10px] font-bold uppercase tracking-widest">
                                <AlertTriangle size={16} />
                                {error}
                            </div>
                        )}

                        {/* Gap-8 Layout for Luxury Spacing */}
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-8">
                            {TIME_BLOCKS.map((block) => (
                                <div
                                    key={block.id}
                                    onDragOver={(e) => e.preventDefault()}
                                    onDrop={(e) => onDrop(e, block.id)}
                                    className={`group relative min-h-[280px] rounded-[2.5rem] border transition-all duration-700 p-8 flex flex-col justify-between overflow-hidden metallic-plate
                                        ${agenda[block.id]
                                            ? 'bg-card-depth border-gold/50 shadow-[0_20px_40px_-15px_rgba(197,160,89,0.1)]'
                                            : 'bg-white/[0.01] border-gold/20 border-dashed hover:border-gold/60 hover:bg-white/[0.03]'
                                        }`}
                                >
                                    {/* Action/Time Header */}
                                    <div className="flex justify-between items-start relative z-10 w-full">
                                        <div className={`px-4 py-2 rounded-xl text-[10px] font-mono font-bold uppercase tracking-widest flex items-center gap-2
                                            ${agenda[block.id] ? 'bg-gold/10 text-gold' : 'bg-white/5 text-muted'}`}>
                                            <Clock size={12} />
                                            {block.label.split(' - ')[0]}
                                        </div>

                                        {agenda[block.id] && (
                                            <button
                                                onClick={() => clearSlot(block.id)}
                                                className="bg-white/5 hover:bg-red-500/20 text-muted hover:text-red-500 border border-white/5 transition-all p-2 rounded-xl"
                                            >
                                                <X size={16} />
                                            </button>
                                        )}
                                    </div>

                                    {/* Card Content Rule of 3 */}
                                    <div className="relative z-10 mt-8">
                                        {agenda[block.id] ? (
                                            <div className="animate-in fade-in zoom-in-95 duration-700 h-full flex flex-col">
                                                {/* Hierarchy 1: School (Serif) */}
                                                <span className="text-[12px] font-serif italic text-gold uppercase tracking-[0.2em] mb-4 block leading-none">
                                                    {agenda[block.id].colegio}
                                                </span>

                                                {/* Hierarchy 2: Workshop Name (Sans Light) */}
                                                <h4 className="text-xl font-sans font-light text-white mb-8 leading-tight group-hover:text-gold transition-colors duration-500 line-clamp-2">
                                                    {agenda[block.id].workshop_name}
                                                </h4>

                                                {/* Hierarchy 3: Technical Data (Mono) */}
                                                <div className="mt-auto pt-6 border-t border-white/5 flex justify-between items-end">
                                                    <div className="flex items-center gap-3">
                                                        <div className={`w-1.5 h-1.5 rounded-full animate-pulse bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]`}></div>
                                                        <span className="text-[9px] font-mono text-muted uppercase tracking-[0.3em]">Asignado</span>
                                                    </div>
                                                    <span className="text-xs font-mono font-bold text-white tracking-[0.2em] opacity-80">
                                                        {agenda[block.id].count}
                                                    </span>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="flex flex-col items-center justify-center py-10 opacity-30 group-hover:opacity-80 transition-all duration-700">
                                                <div className="w-16 h-16 bg-white/5 rounded-[2rem] flex items-center justify-center mb-6 border border-white/5 group-hover:border-gold/40 transition-all scale-90 group-hover:scale-100">
                                                    <Sparkles size={28} className="text-muted group-hover:text-gold transition-colors duration-500" />
                                                </div>
                                                <p className="text-[10px] font-mono text-muted uppercase tracking-[0.5em]">Bloque Disponible</p>
                                            </div>
                                        )}
                                    </div>

                                    {/* Golden Glow Mask on Hover */}
                                    <div className="absolute inset-0 border border-gold/0 group-hover:border-gold/20 rounded-[2.5rem] transition-all duration-700 pointer-events-none"></div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
