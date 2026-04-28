'use client';

import React, { useState } from 'react';
import { Upload, FileSpreadsheet, Plus, Check, AlertCircle, Users, Activity } from 'lucide-react';
import ExcelImporter from '@/components/ExcelImporter';
import PatientTable from '@/components/PatientTable';
import { supabase } from '@/lib/supabaseClient';
import Link from 'next/link';

export default function Home() {
  const [patients, setPatients] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState({ type: null, message: '' });
  const [isSuccess, setIsSuccess] = useState(false);

  const validatePatient = (p) => {
    const errors = [];
    if (!p.nombre || p.nombre === 'Sin Nombre') errors.push('Falta Nombre');
    if (p.edad === null || p.edad === undefined || isNaN(p.edad)) errors.push('Falta Edad');
    if (!p.sectores || p.sectores.length === 0) errors.push('Falta Sectores/Intereses');

    return {
      isValid: errors.length === 0,
      errors
    };
  };

  const handleExcelData = (data) => {
    const processed = data.map(p => {
      const validation = validatePatient(p);
      return { ...p, ...validation };
    });
    setPatients(processed);
    setUploadStatus({ type: 'success', message: `${data.length} pacientes procesados. Revisa la validación.` });
    setIsSuccess(false);
  };

  const updateTempPatient = (id, field, value) => {
    setPatients(prev => prev.map(p => {
      if (p.id === id) {
        const updated = { ...p, [field]: value };
        if (field === 'edad') {
          updated.rango_edad = calculateAgeRange(value);
        }
        const validation = validatePatient(updated);
        return { ...updated, ...validation };
      }
      return p;
    }));
  };

  const saveToSupabase = async () => {
    const invalidCount = patients.filter(p => !p.isValid).length;
    if (invalidCount > 0) {
      alert(`Aún hay ${invalidCount} pacientes con errores. Por favor corrígelos antes de guardar.`);
      return;
    }

    setIsUploading(true);
    setUploadStatus({ type: 'info', message: 'Ejecutando Upsert masivo...' });

    try {
      const dataToInsert = patients.map(p => ({
        nombre: p.nombre,
        edad: p.edad,
        motivo_consulta: p.motivo_consulta || 'Importado desde Excel',
        sectores: p.sectores,
        rango_edad: p.rango_edad,
        nivel_lenguaje: p.nivel_lenguaje || 1,
        nivel_atencion: p.nivel_atencion || 1,
        nivel_emocion: p.nivel_emocion || 1,
      }));

      const { error } = await supabase
        .from('pacientes')
        .upsert(dataToInsert, { onConflict: 'nombre' }); // Using name as unique identifier for upsert if possible

      if (error) throw error;

      setIsSuccess(true);
      setPatients([]);
    } catch (error) {
      console.error('Error saving patients:', error);
      setUploadStatus({ type: 'error', message: 'Error al guardar: ' + error.message });
    } finally {
      setIsUploading(false);
    }
  };

  const resetUpload = () => {
    setIsSuccess(false);
    setPatients([]);
    setUploadStatus({ type: null, message: '' });
  };

  return (
    <div className="min-h-screen bg-[#050505] font-sans text-[#F8F8F8] transition-colors duration-500">
      {/* Header */}
      <header className="bg-[#050505]/80 backdrop-blur-md border-b border-slate-900 sticky top-0 z-50 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="bg-slate-950 p-2 rounded-lg text-white shadow-xl shadow-slate-950/20">
              <Activity size={24} />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-[#F8F8F8] font-serif italic">NeuroSync</h1>
          </Link>
          <div className="flex items-center gap-4">
            <Link
              href="/pacientes"
              className="text-sm font-black text-amber-500 hover:text-amber-400 flex items-center gap-2 bg-slate-900/50 px-4 py-2 rounded-xl transition-all border border-slate-800 uppercase tracking-widest"
            >
              <Users size={16} />
              Ver Historial
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isSuccess ? (
          /* Success View */
          <div className="max-w-2xl mx-auto mt-12 text-center bg-[#0C0C0C] p-12 rounded-[3rem] border border-slate-800 shadow-2xl">
            <div className="w-20 h-20 bg-emerald-950/30 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6 scale-110 border-4 border-emerald-900/20">
              <Check size={40} strokeWidth={3} />
            </div>
            <h2 className="text-3xl font-serif italic font-bold text-[#F8F8F8] mb-4">¡Carga Exitosa!</h2>
            <p className="text-slate-400 mb-10 text-lg">Los pacientes han sido registrados correctamente en el sistema.</p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/pacientes"
                className="bg-slate-950 text-white font-black py-4 px-8 rounded-2xl flex items-center justify-center gap-2 hover:bg-amber-500 transition-all shadow-xl shadow-slate-950/20 uppercase text-[10px] tracking-widest"
              >
                <Users size={20} />
                Historial de Pacientes
              </Link>
              <button
                onClick={resetUpload}
                className="bg-slate-900/50 text-slate-400 font-black py-4 px-8 rounded-2xl flex items-center justify-center gap-2 hover:bg-slate-800 transition-all border border-slate-800 uppercase text-[10px] tracking-widest"
              >
                <Upload size={20} />
                Nuevo Excel
              </button>
            </div>
          </div>
        ) : (
          /* Import View */
          <>
            <div className="mb-12 md:mb-20">
              <h2 className="text-4xl md:text-7xl font-serif leading-tight text-[#F8F8F8] mb-8 font-bold tracking-tight">Importación <br /><span className="italic text-blue-600 font-normal">Inteligente de Datos</span></h2>
              <p className="text-lg md:text-xl text-slate-400 font-light leading-relaxed max-w-2xl">Sube tu archivo de Excel para clasificar y registrar automáticamente a los niños con tecnología de segmentación clínica.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Import Area */}
              <div className="lg:col-span-4 flex flex-col gap-8">
                <div className="bg-[#0C0C0C] p-8 rounded-[2.5rem] border border-slate-800 shadow-2xl transition-all">
                  <h3 className="text-[10px] font-black mb-6 flex items-center gap-3 uppercase tracking-[0.3em] text-slate-400">
                    <FileSpreadsheet className="text-amber-500" size={18} />
                    Cargar Archivo
                  </h3>
                  <ExcelImporter onDataLoaded={handleExcelData} />

                  {uploadStatus.message && (
                    <div className={`mt-6 p-4 rounded-xl flex items-start gap-3 text-xs font-bold leading-relaxed ${uploadStatus.type === 'success' ? 'bg-emerald-950/20 text-emerald-400 border border-emerald-900/50' :
                      uploadStatus.type === 'error' ? 'bg-rose-950/20 text-rose-400 border border-rose-900/50' :
                        'bg-blue-950/20 text-blue-400 border border-blue-900/50'
                      }`}>
                      {uploadStatus.type === 'success' ? <CheckCircle2 size={16} className="shrink-0" /> : <AlertCircle size={16} className="shrink-0" />}
                      <span>{uploadStatus.message}</span>
                    </div>
                  )}
                </div>

                <div className="bg-slate-950 rounded-[2.5rem] p-8 text-white shadow-2xl border border-slate-800 relative overflow-hidden">
                  <div className="relative z-10">
                    <h3 className="text-[10px] font-black mb-6 flex items-center gap-3 uppercase tracking-[0.3em] text-slate-400">
                      <Users size={18} />
                      Resumen de Importación
                    </h3>
                    <div className="space-y-4 mt-6">
                      <div className="flex justify-between items-center border-b border-slate-800 pb-4">
                        <span className="text-slate-500 text-[10px] font-black uppercase tracking-widest">Total Pacientes</span>
                        <span className="text-3xl font-serif italic font-black text-amber-500">{patients.length}</span>
                      </div>
                      <div className="flex justify-between items-center border-b border-slate-800 pb-4">
                        <span className="text-slate-500 text-[10px] font-black uppercase tracking-widest">Listos (OK)</span>
                        <span className="text-xl font-black text-emerald-500">{patients.filter(p => p.isValid).length}</span>
                      </div>
                      <div className="flex justify-between items-center border-b border-slate-800 pb-4">
                        <span className="text-slate-500 text-[10px] font-black uppercase tracking-widest">Con Errores</span>
                        <span className="text-xl font-black text-rose-500">{patients.filter(p => !p.isValid).length}</span>
                      </div>

                      <button
                        disabled={patients.length === 0 || isUploading || patients.some(p => !p.isValid)}
                        onClick={saveToSupabase}
                        className="w-full mt-6 bg-amber-500 text-slate-950 font-black py-5 px-4 rounded-2xl flex items-center justify-center gap-2 hover:bg-amber-400 transition-all disabled:opacity-30 disabled:grayscale disabled:cursor-not-allowed shadow-xl shadow-amber-500/10 active:scale-95 uppercase text-[10px] tracking-widest"
                      >
                        {isUploading ? 'Procesando...' : (
                          <>
                            <Plus size={18} />
                            Guardar en Base de Datos
                          </>
                        )}
                      </button>
                      {patients.some(p => !p.isValid) && (
                        <p className="text-[8px] font-black text-rose-400 uppercase tracking-widest text-center mt-2 animate-pulse">Corrige los errores para activar el guardado</p>
                      )}
                    </div>
                  </div>
                  <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-amber-500/5 rounded-full blur-3xl"></div>
                </div>
              </div>

              {/* Preview Area */}
              <div className="lg:col-span-8">
                <div className="bg-[#0C0C0C] rounded-[2.5rem] md:rounded-[4rem] border border-slate-800 shadow-2xl overflow-hidden min-h-[500px] transition-all">
                  <div className="px-10 py-8 border-b border-slate-900 flex flex-col md:flex-row items-center justify-between gap-6 bg-slate-950/20">
                    <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Previsualización de Clasificación</h3>
                    <div className="flex gap-6 text-[8px] font-black uppercase tracking-[0.2em]">
                      <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-950/20 rounded-full border border-emerald-900/10">
                        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                        <span className="text-emerald-500">Normal</span>
                      </div>
                      <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-950/20 rounded-full border border-blue-900/10">
                        <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                        <span className="text-blue-500">Comorbilidad</span>
                      </div>
                      <div className="flex items-center gap-2 px-3 py-1.5 bg-rose-950/20 rounded-full border border-rose-900/10">
                        <div className="w-2 h-2 rounded-full bg-rose-500"></div>
                        <span className="text-rose-500">Revisión</span>
                      </div>
                    </div>
                  </div>
                  <div className="p-8 max-h-[800px] overflow-y-auto no-scrollbar space-y-4">
                    {patients.length === 0 ? (
                      <div className="py-32 text-center">
                        <p className="text-slate-600 italic font-serif text-lg">Sube un archivo para comenzar la validación...</p>
                      </div>
                    ) : (
                      patients.map(p => (
                        <div
                          key={p.id}
                          className={`p-6 rounded-[1.5rem] border transition-all duration-500 flex flex-col md:flex-row items-center justify-between gap-6 ${p.isValid
                              ? 'bg-emerald-950/10 border-emerald-900/30'
                              : 'bg-rose-950/10 border-rose-900/30 shadow-[0_0_20px_rgba(225,29,72,0.05)]'
                            }`}
                        >
                          <div className="flex-grow flex flex-col md:flex-row gap-6 w-full">
                            <div className="flex-grow">
                              <label className="text-[8px] font-black text-slate-600 uppercase tracking-widest ml-4 mb-2 block">Nombre del Paciente</label>
                              <input
                                type="text"
                                value={p.nombre}
                                onChange={(e) => updateTempPatient(p.id, 'nombre', e.target.value)}
                                className="w-full bg-slate-900/50 border border-slate-800 rounded-xl px-4 py-2.5 text-xs font-bold text-white focus:border-amber-500 transition-colors outline-none"
                              />
                            </div>
                            <div className="w-full md:w-24">
                              <label className="text-[8px] font-black text-slate-600 uppercase tracking-widest ml-4 mb-2 block">Edad</label>
                              <input
                                type="number"
                                value={p.edad || ''}
                                onChange={(e) => updateTempPatient(p.id, 'edad', parseInt(e.target.value))}
                                className="w-full bg-slate-900/50 border border-slate-800 rounded-xl px-4 py-2.5 text-xs font-bold text-white focus:border-amber-500 transition-colors outline-none"
                              />
                            </div>
                            <div className="w-full md:w-32 flex flex-col justify-center">
                              <label className="text-[8px] font-black text-slate-600 uppercase tracking-widest ml-1 mb-2 block">Rango (Auto)</label>
                              <span className="text-[10px] font-black text-slate-400 bg-slate-950 px-3 py-1 rounded-lg border border-slate-900 truncate">
                                {p.rango_edad}
                              </span>
                            </div>
                          </div>

                          <div className="shrink-0 flex flex-col items-end gap-2">
                            {p.isValid ? (
                              <div className="bg-emerald-500 text-slate-950 px-4 py-2 rounded-xl flex items-center gap-2">
                                <Check size={14} strokeWidth={3} />
                                <span className="text-[9px] font-black uppercase tracking-widest">Válido</span>
                              </div>
                            ) : (
                              <div className="flex flex-col gap-1 items-end">
                                {p.errors.map((err, i) => (
                                  <div key={i} className="bg-rose-500/20 text-rose-500 border border-rose-500/30 px-3 py-1.5 rounded-lg flex items-center gap-2">
                                    <AlertCircle size={12} />
                                    <span className="text-[8px] font-black uppercase tracking-widest">{err}</span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </main>

      <footer className="mt-24 py-20 bg-[#050505] border-t border-slate-900 text-center transition-colors">
        <Activity className="text-blue-600 mx-auto mb-8" size={32} />
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.5em] mb-4">NeuroSync Intelligence 💎</p>
        <p className="text-[8px] font-black text-slate-300 uppercase tracking-widest opacity-30">Elite Clinical Management v2.5</p>
      </footer>

      <style jsx global>{`
        .font-serif { font-family: var(--font-playfair), serif; }
      `}</style>
    </div>
  );
}
