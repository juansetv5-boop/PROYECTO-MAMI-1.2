'use client';

import React, { useState } from 'react';
import {
    X, User, Trash2, AlertCircle, CheckCircle2,
    Calendar, School, Home, Sparkles, Clock, ArrowRight, Search
} from 'lucide-react';

export default function GroupDetailsModal({ group, onClose, onRemoveStudent, onAddStudent, allPatients }) {
    const [confirmDelete, setConfirmDelete] = useState(null); // stores student object to delete
    const [isRemoving, setIsRemoving] = useState(false);
    const [isAdding, setIsAdding] = useState(false);
    const [searchAvailable, setSearchAvailable] = useState('');
    const [isProcessingAdd, setIsProcessingAdd] = useState(false);

    if (!group) return null;

    // Extract keywords from the title for smart matching
    const extractKeywords = (title) => {
        if (!title) return [];
        const genericWords = ['taller', 'integral', 'de', 'y', 'en', 'con', 'para', 'el', 'la', 'los', 'las', 'del'];
        return title.toLowerCase()
            .split(/[:\-\s]+/)
            .map(word => word.trim())
            .filter(word => word.length > 2 && !genericWords.includes(word));
    };

    const groupKeywords = extractKeywords(group.title);

    // Smart Filter Logic for available students
    const availableStudents = allPatients.filter(p => {
        // 1. Same Age Range
        if (p.rango_edad !== group.range) return false;

        // 2. Not already in this group
        if (group.children.some(c => c.id === p.id)) return false;

        // 3. Filter by search term
        if (searchAvailable && !p.nombre.toLowerCase().includes(searchAvailable.toLowerCase())) return false;

        // 4. Keyword Match (Intersection with sectors)
        const patientSectors = (p.sectores || []).map(s => s.toLowerCase());

        // Check if any patient sector contains any group keyword
        const hasMatch = patientSectors.some(sector =>
            groupKeywords.some(keyword => sector.includes(keyword))
        );

        return hasMatch;
    });

    const handleConfirmDelete = async () => {
        if (!confirmDelete) return;
        setIsRemoving(true);
        try {
            await onRemoveStudent(confirmDelete.id, group);
            setConfirmDelete(null);
        } catch (error) {
            console.error('Error removing student:', error);
        } finally {
            setIsRemoving(false);
        }
    };

    const handleAddStudent = async (student) => {
        if (group.children.length >= 10) {
            alert('El grupo ya alcanzó el aforo máximo de 10 alumnos.');
            return;
        }
        setIsProcessingAdd(true);
        try {
            await onAddStudent(student.id, group);
            setIsAdding(false);
            setSearchAvailable('');
        } catch (error) {
            console.error('Error adding student:', error);
        } finally {
            setIsProcessingAdd(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-slate-950/60 backdrop-blur-md animate-in fade-in duration-500"
                onClick={onClose}
            ></div>

            {/* Modal Container */}
            <div className="relative w-full max-w-2xl bg-white dark:bg-[#050505] rounded-[3rem] shadow-2xl shadow-slate-950/20 overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-8 duration-700 flex flex-col max-h-[90vh]">

                {/* Gold Accent Bar */}
                <div className={`h-2 w-full bg-gradient-to-r from-amber-400 via-amber-500 to-amber-200`}></div>

                {/* Header */}
                <div className="p-8 md:p-12 pb-6 border-b border-slate-50 dark:border-slate-900 relative">
                    <button
                        onClick={onClose}
                        className="absolute top-8 right-8 p-3 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-full transition-colors text-slate-400 hover:text-slate-950 dark:hover:text-white"
                    >
                        <X size={24} />
                    </button>

                    <div className="flex flex-col md:flex-row md:items-center gap-6">
                        <div className={`p-5 rounded-[1.5rem] bg-slate-950 text-amber-400 shadow-xl shadow-amber-900/10`}>
                            {group.category ? <group.category.icon size={32} /> : (group.categoryA ? <group.categoryA.icon size={32} /> : <User size={32} />)}
                        </div>
                        <div>
                            <div className="flex items-center gap-3 mb-2">
                                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-amber-500">Ficha del Grupo Abierto</p>
                                <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${group.children.length >= 5 ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                                    <Sparkles size={10} className={group.children.length >= 5 ? 'animate-pulse' : ''} />
                                    {group.children.length >= 5 ? 'Listo' : 'Pendiente'}
                                </div>
                            </div>
                            <h2 className="text-3xl md:text-5xl font-serif italic text-slate-950 dark:text-white font-bold leading-none tracking-tight">{group.title}</h2>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 mt-8">
                        <div className="flex items-center gap-2 px-4 py-2 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800">
                            <Calendar size={14} className="text-slate-400 dark:text-slate-600" />
                            <span className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">{group.range}</span>
                        </div>
                        <div className="flex items-center gap-2 px-4 py-2 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800">
                            {group.origin === 'Particular' ? <Home size={14} className="text-slate-400 dark:text-slate-600" /> : <School size={14} className="text-slate-400 dark:text-slate-600" />}
                            <span className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest truncate max-w-[150px]">{group.origin}</span>
                        </div>
                        <div className={`flex items-center gap-2 px-4 py-2 rounded-xl border transition-all ${group.children.length >= 10 ? 'bg-rose-50 dark:bg-rose-950/20 text-rose-600 border-rose-100 dark:border-rose-900' : 'bg-amber-50 dark:bg-amber-950/20 text-amber-600 border-amber-100 dark:border-amber-900'}`}>
                            <Clock size={14} />
                            <span className="text-[10px] font-black uppercase tracking-widest">{group.children.length}/10 Alumnos</span>
                        </div>
                    </div>
                </div>

                {/* Student List */}
                <div className="flex-1 overflow-y-auto p-4 md:p-8 no-scrollbar bg-slate-50/30 dark:bg-[#050505]">
                    <div className="max-w-xl mx-auto space-y-3 pb-24">
                        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] mb-6 px-4">Lista de Alumnos</h3>

                        {group.children.map((child, idx) => (
                            <div
                                key={child.id}
                                className="group bg-white dark:bg-slate-900/40 p-5 rounded-[1.5rem] border border-slate-100 dark:border-slate-800 flex items-center justify-between hover:shadow-lg dark:hover:bg-slate-900/60 hover:border-amber-100 dark:hover:border-amber-900/50 transition-all duration-300 transform hover:-translate-y-1"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-2xl bg-slate-50 dark:bg-slate-950 text-slate-400 flex items-center justify-center border border-slate-100 dark:border-slate-800 group-hover:bg-amber-50 group-hover:text-amber-600 dark:group-hover:bg-amber-950 dark:group-hover:text-amber-400 group-hover:border-amber-100 transition-colors">
                                        <User size={24} />
                                    </div>
                                    <div>
                                        <p className="font-bold text-slate-900 dark:text-slate-100 uppercase tracking-tight leading-tight">{child.nombre}</p>
                                        <p className="text-[9px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest mt-1">ID: {child.id.substring(0, 8)}</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setConfirmDelete(child)}
                                    className="p-3 text-slate-200 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        ))}

                        {/* Add Student Button (Trigger) */}
                        {!isAdding && group.children.length < 10 && (
                            <button
                                onClick={() => setIsAdding(true)}
                                className="w-full mt-6 bg-slate-950 text-amber-400 p-6 rounded-[2rem] border-2 border-dashed border-amber-400/30 hover:border-amber-400 flex items-center justify-center gap-4 transition-all hover:shadow-2xl hover:shadow-amber-900/20 group"
                            >
                                <div className="p-3 bg-amber-400 text-slate-950 rounded-xl group-hover:scale-110 transition-transform">
                                    <Sparkles size={20} />
                                </div>
                                <span className="text-[12px] font-black uppercase tracking-[0.3em]">Agregar Alumno</span>
                            </button>
                        )}

                        {/* Add Student Form */}
                        {isAdding && (
                            <div className="mt-8 bg-white dark:bg-slate-900/40 p-8 rounded-[2.5rem] border-2 border-amber-400 shadow-2xl animate-in slide-in-from-bottom-4 duration-500">
                                <div className="flex items-center justify-between mb-6">
                                    <h4 className="text-sm font-black text-slate-950 dark:text-white uppercase tracking-widest">Selector Inteligente</h4>
                                    <button onClick={() => setIsAdding(false)} className="text-slate-400 hover:text-slate-950 dark:hover:text-white"><X size={18} /></button>
                                </div>

                                <div className="relative mb-6">
                                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                                    <input
                                        type="text"
                                        placeholder="Buscar niño disponible..."
                                        value={searchAvailable}
                                        onChange={(e) => setSearchAvailable(e.target.value)}
                                        className="w-full pl-12 pr-6 py-4 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-2xl outline-none focus:bg-white dark:focus:bg-slate-900 text-sm font-bold transition-all dark:text-white"
                                    />
                                </div>

                                <div className="max-h-[300px] overflow-y-auto space-y-2 pr-2 no-scrollbar">
                                    {availableStudents.length === 0 ? (
                                        <div className="text-center py-12 px-6">
                                            <div className="w-12 h-12 bg-slate-50 text-slate-300 rounded-full flex items-center justify-center mx-auto mb-4">
                                                <AlertCircle size={24} />
                                            </div>
                                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest leading-relaxed">
                                                No hay niños disponibles que cumplan <br /> con el rango etario y los intereses.
                                            </p>
                                        </div>
                                    ) : (
                                        availableStudents.map(student => (
                                            <button
                                                key={student.id}
                                                disabled={isProcessingAdd}
                                                onClick={() => handleAddStudent(student)}
                                                className="w-full p-4 bg-slate-50 dark:bg-slate-950 hover:bg-amber-50 dark:hover:bg-amber-950/20 border border-slate-100 dark:border-slate-800 hover:border-amber-200 dark:hover:border-amber-900 rounded-2xl flex items-center justify-between group transition-all text-left"
                                            >
                                                <div className="flex items-center gap-4">
                                                    <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-900 text-slate-400 flex items-center justify-center group-hover:text-amber-500 shadow-sm">
                                                        <User size={20} />
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-bold text-slate-950 dark:text-slate-100 uppercase leading-none">{student.nombre}</p>
                                                        <div className="flex flex-wrap gap-1 mt-2">
                                                            {student.sectores?.map(s => (
                                                                <span key={s} className="text-[8px] font-black uppercase tracking-tighter bg-white dark:bg-slate-800 px-2 py-0.5 rounded text-slate-400 dark:text-slate-500 border border-slate-100 dark:border-slate-700">{s}</span>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>
                                                <ArrowRight size={18} className="text-slate-300 group-hover:text-amber-500 transform group-hover:translate-x-1 transition-all" />
                                            </button>
                                        ))
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Footer / Actions */}
                <div className="p-8 md:p-10 bg-white dark:bg-[#050505] border-t border-slate-50 dark:border-slate-900 text-center transition-colors">
                    <p className="text-[10px] font-black text-slate-300 dark:text-slate-700 uppercase tracking-widest mb-2">NeuroSync Intelligence 💎</p>
                </div>

                {/* Integrated Deletion Confirmation Modal (Overlay) */}
                {confirmDelete && (
                    <div className="absolute inset-0 z-[110] flex items-center justify-center p-6 sm:p-12">
                        <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm animate-in fade-in" onClick={() => setConfirmDelete(null)}></div>
                        <div className="relative w-full max-w-sm bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 text-center animate-in zoom-in-95 duration-300 shadow-2xl">
                            <div className="w-16 h-16 bg-rose-50 dark:bg-rose-950/30 text-rose-500 rounded-full flex items-center justify-center mx-auto mb-6">
                                <AlertCircle size={32} />
                            </div>
                            <h4 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Confirmar Eliminación</h4>
                            <p className="text-sm text-slate-500 dark:text-slate-400 mb-8 px-4 leading-relaxed">
                                ¿Estás seguro de que quieres eliminar a <span className="font-bold text-slate-900 dark:text-white">"{confirmDelete.nombre}"</span> de este grupo? <br />
                                <span className="text-rose-500 font-bold mt-2 block">Esta acción es irreversible.</span>
                            </p>
                            <div className="grid grid-cols-2 gap-4">
                                <button
                                    onClick={() => setConfirmDelete(null)}
                                    className="py-4 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-[10px] font-black uppercase tracking-widest hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    onClick={handleConfirmDelete}
                                    disabled={isRemoving}
                                    className="py-4 rounded-xl bg-rose-500 text-white text-[10px] font-black uppercase tracking-widest hover:bg-rose-600 transition-colors shadow-lg shadow-rose-200 flex items-center justify-center gap-2"
                                >
                                    {isRemoving ? 'Eliminando...' : 'Eliminar'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <style jsx>{`
                .no-scrollbar::-webkit-scrollbar { display: none; }
                .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
            `}</style>
        </div>
    );
}
