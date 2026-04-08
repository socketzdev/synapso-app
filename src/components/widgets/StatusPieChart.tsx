"use client";

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import WidgetContainer from './WidgetContainer';

export default function StatusPieChart() {
  const [data, setData] = useState<{ label: string; value: number; color: string; percent?: number }[]>([
    { label: 'Concluído', value: 0, color: '#4F46E5', percent: 0 }, // Indigo
    { label: 'Andamento', value: 0, color: '#F59E0B', percent: 0 }, // Amber
    { label: 'Pendente', value: 0, color: '#94A3B8', percent: 0 },   // Slate
  ]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStatusData() {
      const { data: tasks, error } = await supabase
        .from('tasks')
        .select('status');
      
      if (tasks) {
        const counts = {
          pronto: tasks.filter(t => t.status === 'pronto').length,
          processando: tasks.filter(t => t.status === 'processando').length,
          pendente: tasks.filter(t => t.status === 'pendente').length,
        };

        const totalTasks = tasks.length || 1; // avoid div by zero

        setData([
          { label: 'Concluído', value: counts.pronto, color: '#4F46E5', percent: Math.round((counts.pronto / totalTasks) * 100) },
          { label: 'Andamento', value: counts.processando, color: '#F59E0B', percent: Math.round((counts.processando / totalTasks) * 100) },
          { label: 'Pendente', value: counts.pendente, color: '#94A3B8', percent: Math.round((counts.pendente / totalTasks) * 100) },
        ]);
      }
      setLoading(false);
    }

    fetchStatusData();
  }, []);

  const total = data.reduce((acc, d) => acc + d.value, 0);
  let cumulativePercent = 0;

  function getCoordinatesForPercent(percent: number) {
    const x = Math.cos(2 * Math.PI * percent);
    const y = Math.sin(2 * Math.PI * percent);
    return [x, y];
  }

  if (loading) {
    return (
      <WidgetContainer title="Status das Tarefas" icon="pie_chart">
        <div className="h-full flex items-center justify-center">
           <div className="animate-spin w-5 h-5 border-2 border-[#4F46E5] border-t-transparent rounded-full"></div>
        </div>
      </WidgetContainer>
    );
  }

  return (
    <WidgetContainer title="Status das Tarefas" icon="pie_chart">
      <div className="flex flex-col h-full justify-center">
        <div className="flex items-center gap-6">
          {/* SVG Pie */}
          <div className="relative w-24 h-24">
            <svg viewBox="-1 -1 2 2" className="transform -rotate-90">
              {data.map((slice, i) => {
                if (total === 0) return null;
                const slicePercent = slice.value / total;
                if (slicePercent === 0) return null;

                const [startX, startY] = getCoordinatesForPercent(cumulativePercent);
                cumulativePercent += slicePercent;
                const [endX, endY] = getCoordinatesForPercent(cumulativePercent);
                const largeArcFlag = slicePercent > 0.5 ? 1 : 0;
                
                const pathData = [
                  `M ${startX} ${startY}`,
                  `A 1 1 0 ${largeArcFlag} 1 ${endX} ${endY}`,
                  `L 0 0`,
                ].join(' ');

                return <path key={i} d={pathData} fill={slice.color} className="opacity-90 hover:opacity-100 transition-opacity cursor-pointer" />;
              })}
              {total === 0 && <circle cx="0" cy="0" r="1" fill="#F3F4F6" />}
              {/* Inner Hole for Donut Style */}
              <circle cx="0" cy="0" r="0.7" fill="#FFFFFF" />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center flex-col">
               <span className="text-[14px] font-black text-[#111827]">{total}</span>
               <span className="text-[8px] uppercase tracking-widest text-[#9CA3AF] font-black">Totais</span>
            </div>
          </div>

          {/* Legend */}
          <div className="flex-1 space-y-2">
            {data.map((slice, i) => (
              <div key={i} className="flex items-center justify-between group cursor-default">
                 <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: slice.color }}></div>
                    <span className="text-[12px] font-bold text-[#4B5563] group-hover:text-[#111827] transition-colors">{slice.label}</span>
                 </div>
                 <span className="text-[10px] font-black text-[#94A3B8]">{(slice as any).percent || 0}%</span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-[#F3F4F6] flex items-center justify-between">
           <span className="text-[10px] font-bold text-emerald-500 flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px]">trending_up</span> Real-time
           </span>
           <button className="text-[10px] font-black text-[#4F46E5] uppercase tracking-tighter hover:underline">Detalhes</button>
        </div>
      </div>
    </WidgetContainer>
  );
}
