"use client";

import { useEffect, useState } from 'react';
import WidgetContainer from './WidgetContainer';

export default function QuickNotes() {
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('synapso_quick_notes');
    if (saved) setNote(saved);
  }, []);

  const handleChange = (val: string) => {
    setNote(val);
    setSaving(true);
    localStorage.setItem('synapso_quick_notes', val);
    setTimeout(() => setSaving(false), 800);
  };

  return (
    <WidgetContainer title="Notas Rápidas" icon="edit_note">
      <div className="flex flex-col h-full">
        <textarea 
          value={note}
          onChange={(e) => handleChange(e.target.value)}
          placeholder="Anote suas ideias mais brilhantes aqui..."
          className="flex-1 bg-transparent border-none outline-none text-[14px] text-[#1F2937] placeholder:text-[#9CA3AF] resize-none font-serif min-h-[140px] leading-relaxed selection:bg-[#EDE9FE]"
        />
        
        <div className="mt-4 pt-3 border-t border-[#F3F4F6] flex items-center justify-between">
           <div className="flex items-center gap-2">
              <div className={`w-1.5 h-1.5 rounded-full ${saving ? 'bg-amber-400 animate-pulse' : 'bg-emerald-500'}`}></div>
              <span className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider">
                {saving ? 'Auto-salvando...' : 'Sincronizado'}
              </span>
           </div>
           <span className="material-symbols-outlined text-[16px] text-[#D1D5DB]">cloud_done</span>
        </div>
      </div>
    </WidgetContainer>
  );
}
