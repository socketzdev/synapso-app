"use client";

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

interface Task {
  id: string;
  prompt: string;
  status: 'pendente' | 'fazendo' | 'pronto';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  workflow_tag?: string;
}

export default function ProjectBoard() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);

  const fetchTasks = async () => {
    const { data } = await supabase
      .from('tasks')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (data) {
      setTasks(data.map(t => ({
        id: t.id,
        prompt: t.prompt || 'Sem título',
        status: t.status as any,
        priority: t.priority as any || 'medium',
        workflow_tag: t.workflow_tag
      })));
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const onDragStart = (e: React.DragEvent, id: string) => {
    setDraggedTaskId(id);
    e.dataTransfer.setData('taskId', id);
  };

  const onDragEnd = (e: React.DragEvent) => {
    setDraggedTaskId(null);
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const onDrop = async (e: React.DragEvent, status: Task['status']) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('taskId');
    
    // Update local state for immediate feedback
    setTasks((prev) => 
      prev.map((t) => (t.id === taskId ? { ...t, status } : t))
    );

    // Update Supabase
    await supabase
      .from('tasks')
      .update({ status })
      .eq('id', taskId);
  };

  const columns: { id: Task['status']; label: string; icon: string; color: string }[] = [
    { id: 'pendente', label: 'A Fazer', icon: 'circle', color: 'text-gray-400' },
    { id: 'fazendo', label: 'Em Progresso', icon: 'pending', color: 'text-indigo-500' },
    { id: 'pronto', label: 'Concluído', icon: 'check_circle', color: 'text-emerald-500' },
  ];

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center h-full">
         <div className="animate-spin w-8 h-8 border-4 border-[#4F46E5] border-t-transparent rounded-full font-black"></div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-x-auto selection:bg-[#EDE9FE]/50 h-full">
      
      <div className="flex gap-8 min-w-[1000px] h-full pb-10">
        {columns.map((col) => (
          <div 
            key={col.id}
            onDragOver={onDragOver}
            onDrop={(e) => onDrop(e, col.id)}
            className="flex-1 flex flex-col bg-[#F9FAFB]/50 border border-[#E5E7EB] rounded-2xl p-4 transition-all hover:bg-[#F3F4F6]/50"
          >
            {/* Column Header */}
            <div className="flex items-center justify-between mb-6 px-2">
              <div className="flex items-center gap-2">
                 <span className={`material-symbols-outlined text-[18px] ${col.color}`}>{col.icon}</span>
                 <h3 className="text-[13px] font-bold uppercase tracking-widest text-[#4B5563]">{col.label}</h3>
              </div>
              <span className="text-[11px] font-black bg-white px-2.5 py-1 rounded-full text-[#9CA3AF] border border-[#E5E7EB] shadow-sm">
                 {tasks.filter(t => t.status === col.id).length}
              </span>
            </div>

            {/* Column Content */}
            <div className="flex-1 space-y-4 overflow-y-auto pr-1">
              {tasks.filter(t => t.status === col.id).map((task) => (
                <div 
                  key={task.id}
                  draggable
                  onDragStart={(e) => onDragStart(e, task.id)}
                  onDragEnd={onDragEnd}
                  className={`p-5 bg-white border border-[#E5E7EB] rounded-xl cursor-grab active:cursor-grabbing hover:border-[#4F46E5]/40 hover:shadow-xl hover:shadow-indigo-500/5 transition-all group ${draggedTaskId === task.id ? 'opacity-40 scale-95' : ''}`}
                >
                   <div className="flex justify-between items-start mb-4">
                      <span className={`text-[9px] font-black tracking-widest uppercase px-2 py-1 rounded bg-[#F3F4F6] text-[#6B7280] border border-[#E5E7EB]`}>
                        {task.workflow_tag || 'TASK'}
                      </span>
                      <div className={`w-2 h-2 rounded-full ${
                        task.priority === 'urgent' || task.priority === 'high' ? 'bg-red-500' :
                        task.priority === 'medium' ? 'bg-amber-400' : 'bg-emerald-400'
                      }`}></div>
                   </div>
                   
                   <h4 className="text-[14px] font-bold text-[#1F2937] mb-5 line-clamp-2 leading-snug group-hover:text-[#4F46E5] transition-colors">
                      {task.prompt}
                   </h4>
                   
                   <div className="flex items-center justify-between border-t border-[#F3F4F6] pt-4">
                      <div className="flex -space-x-1.5">
                         <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-[9px] font-black text-white border-2 border-white shadow-sm uppercase">
                            {task.prompt?.[0] || 'T'}
                         </div>
                      </div>
                      <div className="flex items-center gap-1.5 opacity-40 group-hover:opacity-100 transition-opacity">
                         <span className="material-symbols-outlined text-[16px] text-[#9CA3AF]">chat_bubble_outline</span>
                         <span className="material-symbols-outlined text-[16px] text-[#9CA3AF]">attach_file</span>
                      </div>
                   </div>
                </div>
              ))}
              
              {/* Add Task Placeholder */}
              <button className="w-full py-3 border-2 border-dashed border-[#E5E7EB] rounded-xl text-[#9CA3AF] text-[12px] font-bold hover:bg-white hover:border-[#4F46E5]/40 hover:text-[#4F46E5] transition-all flex items-center justify-center gap-2">
                 <span className="material-symbols-outlined text-[18px]">add</span> Adicionar Tarefa
              </button>
            </div>

          </div>
        ))}

        {/* Add Column Button */}
        <button className="w-14 h-full flex flex-col items-center pt-8 text-[#9CA3AF] hover:text-[#4F46E5] transition-colors group">
           <span className="material-symbols-outlined text-[20px] bg-white border border-[#E5E7EB] p-3 rounded-2xl group-hover:bg-[#4F46E5] group-hover:text-white group-hover:border-[#4F46E5] transition-all shadow-sm">add</span>
        </button>
      </div>

    </div>
  );
}
