"use client";

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import WidgetContainer from './WidgetContainer';

export default function OverdueTasks() {
  const [tasks, setTasks] = useState<{ title: string; due: string; priority: string }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchOverdueTasks() {
      const { data, error } = await supabase
        .from('tasks')
        .select('prompt, due_date, priority')
        .not('status', 'eq', 'pronto')
        .lt('due_date', new Date().toISOString())
        .order('due_date', { ascending: true })
        .limit(3);
      
      if (data) {
        setTasks(data.map(t => ({
          title: t.prompt || 'Tarefa sem título',
          due: 'Atrasada',
          priority: t.priority || 'medium'
        })));
      }
      setLoading(false);
    }

    fetchOverdueTasks();
  }, []);

  if (loading) {
    return (
      <WidgetContainer title="Tarefas Atrasadas" icon="notification_important">
        <div className="h-full flex items-center justify-center">
           <div className="animate-spin w-5 h-5 border-2 border-[#4F46E5] border-t-transparent rounded-full"></div>
        </div>
      </WidgetContainer>
    );
  }

  return (
    <WidgetContainer title="Tarefas Atrasadas" icon="notification_important">
      <div className="flex flex-col h-full justify-between">
        <div className="space-y-2">
          {tasks.map((task, i) => (
            <div key={i} className="flex flex-col p-3 bg-[#F9FAFB] border border-[#F3F4F6] rounded-xl hover:bg-white hover:shadow-md hover:shadow-[#4F46E5]/5 transition-all cursor-pointer group">
               <div className="flex justify-between items-start mb-1">
                  <h4 className="text-[12px] font-bold text-[#111827] group-hover:text-[#4F46E5] transition-colors line-clamp-1 truncate">{task.title}</h4>
                  <div className={`w-2 h-2 rounded-full ${task.priority === 'urgent' || task.priority === 'high' ? 'bg-red-500' : 'bg-amber-500'}`}></div>
               </div>
               <span className="text-[10px] font-black uppercase tracking-tighter text-red-500">{task.due}</span>
            </div>
          ))}
          {tasks.length === 0 && (
            <div className="flex flex-col items-center justify-center py-6 text-center">
               <span className="material-symbols-outlined text-[24px] text-[#D1D5DB] mb-1">check_circle</span>
               <p className="text-[11px] font-bold text-[#9CA3AF]">Tudo em dia!</p>
            </div>
          )}
        </div>
        
        <div className="mt-6 flex items-center justify-center">
           <button className="text-[11px] font-bold text-[#4F46E5] hover:bg-[#F3F4F6] px-4 py-1.5 rounded-lg border border-[#E5E7EB] transition-all">Ver Tudo</button>
        </div>
      </div>
    </WidgetContainer>
  );
}
