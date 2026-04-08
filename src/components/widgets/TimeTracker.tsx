"use client";

import WidgetContainer from './WidgetContainer';

export default function TimeTracker() {
  const data = [
    { label: 'Planejado', hours: 40, color: 'bg-[#F3F4F6]' },
    { label: 'Rastreado', hours: 32, color: 'bg-[#4F46E5] shadow-sm' },
  ];

  return (
    <WidgetContainer title="Rastreamento de Tempo" icon="schedule">
      <div className="flex flex-col h-full justify-between">
        <div className="space-y-6 py-2">
          {data.map((d, i) => (
            <div key={i} className="space-y-2">
               <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-[#9CA3AF]">
                  <span>{d.label}</span>
                  <span className="text-[#1F2937]">{d.hours}h</span>
               </div>
               <div className="h-2 w-full bg-[#F3F4F6] rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-[1500ms] ${d.color}`}
                    style={{ width: `${(d.hours / 60) * 100}%` }} // Baseline is 60h/week
                  ></div>
               </div>
            </div>
          ))}
        </div>

        <div className="mt-4 p-4 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl flex items-center justify-between">
           <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px] text-[#4F46E5] animate-pulse">timer</span>
              <span className="text-[11px] font-bold text-[#1F2937]">Eficiência Semanal</span>
           </div>
           <span className="text-[12px] font-mono font-black text-[#4F46E5] italic">80%</span>
        </div>
      </div>
    </WidgetContainer>
  );
}
