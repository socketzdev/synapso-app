"use client";

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import WidgetContainer from './WidgetContainer';

export default function GoalProgress() {
  const [stats, setStats] = useState({ total: 0, completed: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      const { data, count } = await supabase
        .from('tasks')
        .select('status', { count: 'exact' });
      
      if (data) {
        const completed = data.filter(t => t.status === 'pronto').length;
        setStats({ total: data.length, completed });
      }
      setLoading(false);
    }
    fetchStats();
  }, []);

  const percentage = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  return (
    <WidgetContainer title="Metas & OKRs" icon="flag">
      <div className="flex flex-col h-full justify-between">
        <div className="space-y-6">
           <div className="space-y-3 group cursor-default">
              <div className="flex justify-between items-center text-[12px] font-bold">
                 <span className="text-[#1F2937] group-hover:text-[#4F46E5] transition-colors">Progresso de Projetos</span>
                 <span className="text-[#9CA3AF]">{percentage}%</span>
              </div>
              <div className="h-2.5 w-full bg-[#F3F4F6] rounded-full overflow-hidden p-[2px]">
                 <div 
                   className="h-full bg-gradient-to-r from-[#818CF8] to-[#4F46E5] rounded-full transition-all duration-1000 shadow-sm" 
                   style={{ width: `${percentage}%` }}
                 ></div>
              </div>
              <p className="text-[10px] text-[#9CA3AF] font-medium">{stats.completed} de {stats.total} tarefas concluídas</p>
           </div>
        </div>

        <div className="mt-8 flex items-center justify-between border-t border-[#F3F4F6] pt-4">
           <div className="flex -space-x-1 font-bold text-[9px]">
              <span className="px-2 py-1 bg-[#F9FAFB] text-[#6B7280] rounded-l border border-[#E5E7EB] uppercase tracking-tighter shadow-sm">OKR v1</span>
              <span className="px-2 py-1 bg-[#EEF2FF] text-[#4F46E5] rounded-r border border-[#C7D2FE] uppercase tracking-tighter shadow-sm">Foco</span>
           </div>
           <button className="text-[10px] uppercase font-black text-[#9CA3AF] hover:text-[#4F46E5] transition-colors flex items-center gap-1 group">
             Detalhes <span className="material-symbols-outlined text-[16px] group-hover:translate-x-0.5 transition-transform">arrow_forward</span>
           </button>
        </div>
      </div>
    </WidgetContainer>
  );
}
