'use client';

import React from 'react';
import { Sparkles, Heart, Brain } from 'lucide-react';

export default function WorkshopSelector({ workshops, onSelect }) {
    return (
        <div className="bg-black-matte border-r border-gold/10 p-8 h-full flex flex-col relative overflow-hidden group/sidebar">
            {/* Minimalist Sidebar Glow */}
            <div className="absolute top-0 left-0 w-32 h-32 bg-gold/5 blur-[80px] rounded-full"></div>

            <h3 className="text-[10px] font-mono font-bold text-muted uppercase tracking-[0.5em] mb-10 flex items-center gap-4 relative z-10">
                <div className="w-1.5 h-1.5 rounded-full bg-gold shadow-[0_0_10px_rgba(197,160,89,0.4)] animate-pulse"></div>
                Talleres Disponibles
            </h3>

            <div className="space-y-6 overflow-y-auto no-scrollbar flex-grow pr-3 relative z-10">
                {workshops.length > 0 ? (
                    workshops.map((ws) => {
                        // Neon Subtle Logic
                        let neonColor = 'bg-amber-600/50';
                        if (ws.children.length >= 8) neonColor = 'bg-emerald-600/50';
                        if (ws.children.length < 5) neonColor = 'bg-red-900/50';

                        return (
                            <div
                                key={ws.id}
                                draggable
                                onDragStart={(e) => {
                                    e.dataTransfer.setData('workshop', JSON.stringify(ws));
                                }}
                                onClick={() => onSelect(ws)}
                                className="bg-card-depth p-6 rounded-[2rem] border border-gold/20 hover:border-gold transition-all duration-700 cursor-grab active:cursor-grabbing group relative overflow-hidden metallic-plate"
                            >
                                {/* Active Indicator Hint (Tiny Gold Dot on right side when hovering side block) */}
                                <div className="absolute right-3 top-1/2 -translate-y-1/2 w-1 h-1 rounded-full bg-gold opacity-0 group-hover:opacity-100 transition-all duration-500 scale-0 group-hover:scale-100 shadow-[0_0_8px_rgba(197,160,89,0.8)]"></div>

                                {/* Neon Subtle Line (Left Edge) */}
                                <div className={`absolute left-0 top-0 bottom-0 w-0.5 ${neonColor} transition-all duration-700 group-hover:w-1 group-hover:opacity-100 opacity-60`}></div>

                                <div className="pl-2">
                                    <div className="flex items-center gap-3 mb-4">
                                        <span className="text-[10px] font-mono text-gold/60 uppercase tracking-widest leading-none">
                                            {ws.origin}
                                        </span>
                                    </div>

                                    {/* H1-style Titling (Serif) */}
                                    <h4 className="text-xl font-serif italic text-white mb-4 line-clamp-2 leading-tight group-hover:text-gold transition-colors duration-500">
                                        {ws.title}
                                    </h4>

                                    {/* Sub-info (Sans Light) */}
                                    <div className="flex items-center gap-3 mb-6">
                                        <p className="text-[9px] font-sans font-medium text-muted uppercase tracking-wider">
                                            {ws.isIntegral ? 'Programa Integral Elite' : ws.range}
                                        </p>
                                    </div>

                                    {/* Technical Footer (Mono) */}
                                    <div className="flex items-center justify-between pt-5 border-t border-white/5 opacity-80">
                                        <div className="flex items-center gap-3">
                                            {ws.isIntegral ? (
                                                <div className="flex -space-x-1">
                                                    <Brain size={12} className="text-muted group-hover:text-gold transition-colors" />
                                                    <Heart size={12} className="text-muted group-hover:text-gold transition-colors" />
                                                </div>
                                            ) : (
                                                <Sparkles size={12} className="text-muted group-hover:text-gold transition-colors" />
                                            )}
                                            <span className="text-[8px] font-mono text-muted/60 tracking-[0.3em] uppercase">ID:{ws.id.split('-')[0]}</span>
                                        </div>
                                        <div className="bg-white/5 px-2.5 py-1 rounded-lg">
                                            <span className="text-xs font-mono font-bold text-white tracking-widest">
                                                {ws.children.length}/10
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Professional Glass/Hover Layer */}
                                <div className="absolute inset-0 bg-gold/[0.01] opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
                            </div>
                        );
                    })
                ) : (
                    <div className="py-24 text-center opacity-40">
                        <Sparkles size={24} className="mx-auto mb-4 text-muted" />
                        <p className="text-[10px] font-mono text-muted uppercase tracking-[0.5em] leading-relaxed">Arquitectura en Espera...</p>
                    </div>
                )}
            </div>
        </div>
    );
}
