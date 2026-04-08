"use client";

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import WidgetContainer from './WidgetContainer';

export default function PriorityBarChart() {
  const [priorities, setPriorities] = useState([
    { label: 'Urgente', value: 0, color: '#ef4444', key: 'urgent' },
    { label: 'Alta', value: 0, color: '#f97316', key: 'high' },
    { label: 'Média', value: 0, color: '#eab308', key: 'medium' },
    { label: 'Baixa', value: 0, color: '#10b981', key: 'low' },
  ]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchPriorityData() {
      const { data: tasks, error } = await supabase
        .from('tasks')
        .select('priority');
      
      if (tasks) {
        const counts = {
          urgent: tasks.filter(t => t.priority === 'urgent').length,
          high: tasks.filter(t => t.priority === 'high').length,
          medium: tasks.filter(t => (t.priority === 'medium' || !t.priority)).length,
          low: tasks.filter(t => t.priority === 'low').length,
        };

        const totalTasks = tasks.length || 1;

        setPriorities([
          { label: 'Urgente', value: counts.urgent, color: '#ef4444', key: 'urgent' },
          { label: 'Alta', value: counts.high, color: '#f97316', key: 'high' },
          { label: 'Média', value: counts.medium, color: '#eab308', key: 'medium' },
          { label: 'Baixa', value: counts.low, color: '#10b981', key: 'low' },
        ]);
      }
      setLoading(false);
    }

    fetchPriorityData();
  }, []);

  const maxValue = Math.max(...priorities.map(p => p.value)) || 1;

  if (loading) {
    return (
      <WidgetContainer title="Distribuição de Prioridades" icon="bar_chart">
        <div className="h-full flex items-center justify-center">
           <div className="animate-spin w-5 h-5 border-2 border-[#4F46E5] border-t-transparent rounded-full"></div>
        </div>
      </WidgetContainer>
    );
  }

  return (
    <WidgetContainer title="Distribuição de Prioridades" icon="bar_chart">
      <div className="flex flex-col h-full justify-between">
        <div className="space-y-4">
          {priorities.map((p, i) => (
            <div key={i} className="space-y-1.5 group cursor-pointer">
              <div className="flex justify-between items-center px-1">
                <span className="text-[10px] font-black text-[#6B7280] group-hover:text-[#111827] transition-colors uppercase tracking-widest">{p.label}</span>
                <span className="text-[10px] font-black text-[#94A3B8] group-hover:text-[#4F46E5]">{p.value} tarefas</span>
              </div>
              <div className="h-1.5 w-full bg-[#F3F4F6] rounded-full overflow-hidden">
                <div 
                  className="h-full transition-all duration-[1200ms] ease-out group-hover:brightness-125"
                  style={{ 
                    width: `${(p.value / maxValue) * 100}%`, 
                    backgroundColor: p.color,
                    boxShadow: `0 0 10px ${p.color}33`
                  }}
                ></div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 pt-4 border-t border-[#F3F4F6] flex items-center justify-between text-[10px] text-[#94A3B8] uppercase font-black tracking-widest leading-none">
           <div className="flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px]">warning</span> Monitoramento Crítico
           </div>
           <span className="material-symbols-outlined text-[16px] animate-pulse text-[#4F46E5]">sensors</span>
        </div>
      </div>
    </WidgetContainer>
  );
}
