import React, { useState } from 'react';
import { User, Trash2, Edit2, Check, X, School, Home } from 'lucide-react';
import { getStatusStyles, calculateStatus, calculateAgeRange } from '@/lib/utils';

export default function PatientTable({ patients, isEditable, onUpdate, onDelete }) {
    const [editingId, setEditingId] = useState(null);
    const [editData, setEditData] = useState({});

    const handleStartEdit = (patient) => {
        setEditingId(patient.id);
        setEditData({ ...patient });
    };

    const handleSave = async (id) => {
        await onUpdate(id, editData);
        setEditingId(null);
    };

    if (!patients || patients.length === 0) {
        return (
            <div className="p-20 text-center">
                <p className="text-slate-400 italic font-serif">No se encontraron expedientes con los filtros seleccionados.</p>
            </div>
        );
    }

    return (
        <div className="w-full">
            {/* Desktop & Tablet Table View */}
            <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="border-b border-slate-50 dark:border-slate-800">
                            <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Paciente</th>
                            <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Edad</th>
                            <th className="px-8 py-6 text-right text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Estado Diagnóstico</th>
                            {isEditable && <th className="px-8 py-6 text-right text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Acciones</th>}
                        </tr>
                    </thead>
                    <tbody>
                        {patients.map((patient, idx) => {
                            const isRowEditing = editingId === (patient.id || idx);
                            const currentPatient = isRowEditing ? editData : patient;
                            const status = calculateStatus(currentPatient.edad, currentPatient.sectores?.length || 0);
                            const styles = getStatusStyles(status);

                            // Dynamic Label Logic
                            const diagnosticLabel = currentPatient.sectores?.length > 0
                                ? currentPatient.sectores.join(' + ')
                                : styles.label;

                            const isParticular = !currentPatient.procedencia || currentPatient.procedencia.toLowerCase() === 'particular';

                            return (
                                <tr key={patient.id || idx} className="group hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-all duration-300">
                                    <td className="px-8 py-6">
                                        <div className="flex items-center gap-4">
                                            <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${styles.bg} ${styles.text} shadow-sm group-hover:scale-110 transition-transform`}>
                                                <User size={20} />
                                            </div>
                                            <div>
                                                {isRowEditing ? (
                                                    <input
                                                        type="text"
                                                        value={currentPatient.nombre || ''}
                                                        onChange={(e) => setEditData({ ...editData, nombre: e.target.value })}
                                                        className="font-bold text-slate-800 dark:text-white outline-none border-b-2 border-blue-200 focus:border-blue-500 bg-transparent w-full"
                                                    />
                                                ) : (
                                                    <div className="flex items-center gap-2">
                                                        <p className="font-bold text-slate-800 dark:text-slate-100 text-lg tracking-tight group-hover:text-blue-600 transition-colors uppercase">{currentPatient.nombre}</p>
                                                        <div className={`flex items-center gap-1 px-2 py-0.5 rounded-md text-[8px] font-black uppercase tracking-tighter ${isParticular ? 'bg-slate-50 dark:bg-slate-800 text-slate-400 dark:text-slate-500' : 'bg-blue-50 text-blue-600 border border-blue-100 dark:bg-blue-900/20 dark:border-blue-800 dark:text-blue-400'}`}>
                                                            {isParticular ? <Home size={8} /> : <School size={8} />}
                                                            {isParticular ? 'Particular' : `${currentPatient.procedencia}`}
                                                        </div>
                                                    </div>
                                                )}
                                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-0.5">
                                                    {currentPatient.rango_edad || 'Revisión Necesaria'}
                                                </p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6">
                                        {isRowEditing ? (
                                            <div className="flex flex-col gap-2">
                                                <input
                                                    type="number"
                                                    value={currentPatient.edad || ''}
                                                    onChange={(e) => {
                                                        const newEdad = e.target.value ? parseInt(e.target.value) : null;
                                                        setEditData({
                                                            ...editData,
                                                            edad: newEdad,
                                                            rango_edad: calculateAgeRange(newEdad)
                                                        });
                                                    }}
                                                    className="w-20 px-3 py-1.5 font-bold text-slate-800 dark:text-white bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 rounded-xl outline-none focus:border-blue-500"
                                                />
                                                <input
                                                    type="text"
                                                    placeholder="Colegio / Particular"
                                                    value={currentPatient.procedencia || ''}
                                                    onChange={(e) => setEditData({ ...editData, procedencia: e.target.value })}
                                                    className="w-40 px-3 py-1.5 text-xs text-slate-600 dark:text-slate-400 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-lg outline-none focus:border-blue-300"
                                                />
                                            </div>
                                        ) : (
                                            <span className="font-black text-slate-700 dark:text-slate-300 text-lg">
                                                {currentPatient.edad !== null ? currentPatient.edad : '--'} <span className="text-[10px] text-slate-400 dark:text-slate-600 uppercase ml-1">Años</span>
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-8 py-6 text-right">
                                        <div className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${styles.bg} ${styles.text} border ${styles.border} shadow-sm`}>
                                            <div className={`w-1.5 h-1.5 rounded-full ${styles.dot} animate-pulse`}></div>
                                            {diagnosticLabel}
                                        </div>
                                    </td>
                                    {isEditable && (
                                        <td className="px-8 py-6 text-right">
                                            <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                {isRowEditing ? (
                                                    <>
                                                        <button onClick={() => handleSave(patient.id)} className="p-2.5 bg-green-50 text-green-600 rounded-xl hover:bg-green-100 transition-colors shadow-sm">
                                                            <Check size={16} />
                                                        </button>
                                                        <button onClick={() => setEditingId(null)} className="p-2.5 bg-slate-50 text-slate-400 rounded-xl hover:bg-slate-100 transition-colors shadow-sm">
                                                            <X size={16} />
                                                        </button>
                                                    </>
                                                ) : (
                                                    <>
                                                        <button onClick={() => handleStartEdit(patient)} className="p-2.5 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-100 transition-colors shadow-sm">
                                                            <Edit2 size={16} />
                                                        </button>
                                                        <button onClick={() => onDelete(patient.id)} className="p-2.5 bg-rose-50 dark:bg-rose-900/20 text-rose-500 rounded-xl hover:bg-rose-100 dark:hover:bg-rose-900/40 transition-colors shadow-sm">
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </td>
                                    )}
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {/* Mobile Card View */}
            <div className="md:hidden space-y-4 p-4">
                {patients.map((patient, idx) => {
                    const isRowEditing = editingId === (patient.id || idx);
                    const currentPatient = isRowEditing ? editData : patient;
                    const status = calculateStatus(currentPatient.edad, currentPatient.sectores?.length || 0);
                    const styles = getStatusStyles(status);
                    const diagnosticLabel = currentPatient.sectores?.length > 0
                        ? currentPatient.sectores.join(' + ')
                        : styles.label;
                    const isParticular = !currentPatient.procedencia || currentPatient.procedencia.toLowerCase() === 'particular';

                    return (
                        <div key={patient.id || idx} className="bg-white dark:bg-slate-900/20 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm space-y-6">
                            <div className="flex items-start justify-between gap-4">
                                <div className="flex items-center gap-4">
                                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${styles.bg} ${styles.text} shadow-sm shrink-0`}>
                                        <User size={24} />
                                    </div>
                                    <div>
                                        {isRowEditing ? (
                                            <input
                                                type="text"
                                                value={currentPatient.nombre || ''}
                                                onChange={(e) => setEditData({ ...editData, nombre: e.target.value })}
                                                className="font-bold text-slate-800 outline-none border-b-2 border-blue-200 focus:border-blue-500 bg-transparent w-full mb-1"
                                            />
                                        ) : (
                                            <div className="flex flex-col gap-1">
                                                <p className="font-bold text-slate-800 dark:text-slate-100 text-lg uppercase tracking-tight leading-tight">{currentPatient.nombre}</p>
                                                <div className={`flex items-center gap-1.5 px-2 py-1 rounded-lg text-[8px] font-black uppercase tracking-widest w-fit ${isParticular ? 'bg-slate-50 dark:bg-slate-800 text-slate-400 dark:text-slate-500' : 'bg-blue-50 text-blue-600 border border-blue-100 dark:bg-blue-900/20 dark:border-blue-800 dark:text-blue-400'}`}>
                                                    {isParticular ? <Home size={10} /> : <School size={10} />}
                                                    {isParticular ? 'Particular' : currentPatient.procedencia}
                                                </div>
                                            </div>
                                        )}
                                        <div className="flex items-center gap-2 mt-2">
                                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                                                {currentPatient.rango_edad || 'Revisión'}
                                            </p>
                                            <div className="w-1 h-1 rounded-full bg-slate-200"></div>
                                            {isRowEditing ? (
                                                <input
                                                    type="number"
                                                    value={currentPatient.edad || ''}
                                                    onChange={(e) => {
                                                        const newEdad = e.target.value ? parseInt(e.target.value) : null;
                                                        setEditData({
                                                            ...editData,
                                                            edad: newEdad,
                                                            rango_edad: calculateAgeRange(newEdad)
                                                        });
                                                    }}
                                                    className="w-16 text-[9px] font-bold text-slate-800 border-b border-slate-200 outline-none"
                                                />
                                            ) : (
                                                <p className="text-[9px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-widest">
                                                    {currentPatient.edad} Años
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {isEditable && (
                                    <div className="flex flex-col gap-2">
                                        {isRowEditing ? (
                                            <>
                                                <button onClick={() => handleSave(patient.id)} className="w-11 h-11 flex items-center justify-center bg-green-50 text-green-600 rounded-2xl shadow-sm">
                                                    <Check size={20} />
                                                </button>
                                                <button onClick={() => setEditingId(null)} className="w-11 h-11 flex items-center justify-center bg-slate-50 text-slate-400 rounded-2xl shadow-sm">
                                                    <X size={20} />
                                                </button>
                                            </>
                                        ) : (
                                            <>
                                                <button onClick={() => handleStartEdit(patient)} className="w-11 h-11 flex items-center justify-center bg-blue-50 text-blue-600 rounded-2xl shadow-sm">
                                                    <Edit2 size={20} />
                                                </button>
                                                <button onClick={() => onDelete(patient.id)} className="w-11 h-11 flex items-center justify-center bg-rose-50 text-rose-500 rounded-2xl shadow-sm">
                                                    <Trash2 size={20} />
                                                </button>
                                            </>
                                        )}
                                    </div>
                                )}
                            </div>

                            <div className="pt-4 border-t border-slate-50 dark:border-slate-800">
                                {isRowEditing && (
                                    <input
                                        type="text"
                                        placeholder="Procedencia (Colegio / Particular)"
                                        value={currentPatient.procedencia || ''}
                                        onChange={(e) => setEditData({ ...editData, procedencia: e.target.value })}
                                        className="w-full text-xs p-3 bg-slate-50 border border-slate-100 rounded-xl mb-4"
                                    />
                                )}
                                <p className="text-[8px] font-black text-slate-300 uppercase tracking-[0.2em] mb-3">Diagnóstico Actual</p>
                                <div className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest ${styles.bg} ${styles.text} border ${styles.border} shadow-sm w-full justify-center`}>
                                    <div className={`w-1.5 h-1.5 rounded-full ${styles.dot} animate-pulse`}></div>
                                    {diagnosticLabel}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
