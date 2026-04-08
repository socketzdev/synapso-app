"use client";

import { ReactNode } from 'react';

interface WidgetContainerProps {
  title: string;
  icon: string;
  children: ReactNode;
  className?: string;
  onDragStart?: (e: React.DragEvent) => void;
  onDragEnd?: (e: React.DragEvent) => void;
}

export default function WidgetContainer({ 
  title, 
  icon, 
  children, 
  className = "",
  onDragStart,
  onDragEnd
}: WidgetContainerProps) {
  return (
    <div 
      draggable={!!onDragStart}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      className={`bg-white border border-[#E5E7EB] rounded-2xl flex flex-col overflow-hidden transition-all hover:shadow-lg hover:shadow-[#4F46E5]/5 group h-full ${className}`}
    >
      {/* Widget Header */}
      <div className="px-4 py-3 border-b border-[#F3F4F6] flex items-center justify-between bg-white">
         <div className="flex items-center gap-2 cursor-grab active:cursor-grabbing">
            <span className="material-symbols-outlined text-[18px] text-[#4F46E5] font-black">{icon}</span>
            <h3 className="text-[11px] font-black uppercase tracking-[0.10em] text-[#6B7280] group-hover:text-[#111827] transition-colors">
              {title}
            </h3>
         </div>
         <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <button className="p-1 hover:bg-[#F3F4F6] rounded text-[#9CA3AF] hover:text-[#4F46E5] transition-colors">
               <span className="material-symbols-outlined text-[14px]">refresh</span>
            </button>
            <button className="p-1 hover:bg-[#F3F4F6] rounded text-[#9CA3AF] hover:text-[#4F46E5] transition-colors">
               <span className="material-symbols-outlined text-[14px]">more_vert</span>
            </button>
         </div>
      </div>

      {/* Widget Content */}
      <div className="flex-1 p-4 relative overflow-hidden bg-white">
        {children}
      </div>
    </div>
  );
}
