"use client";

import { useState } from 'react';

export default function DashboardSidebar() {
  const [activeItem, setActiveItem] = useState('home');

  const railItems = [
    { id: 'home', icon: 'home', label: 'Início' },
    { id: 'search', icon: 'search', label: 'Busca' },
    { id: 'notifications', icon: 'notifications', label: 'Alertas' },
    { id: 'dashboards', icon: 'grid_view', label: 'Painéis' },
    { id: 'docs', icon: 'description', label: 'Docs' },
  ];

  return (
    <aside className="w-[72px] h-screen bg-[#111111] border-r border-[#1a1a1a] flex flex-col items-center py-4 shrink-0 sticky top-0 left-0 z-[100] font-sans selection:bg-purple-500/30 overflow-hidden">
      
      {/* Rail Items */}
      <div className="flex flex-col gap-4 w-full px-2">
        {railItems.map((item) => {
          const isActive = item.id === activeItem;
          return (
            <button
              key={item.id}
              onClick={() => setActiveItem(item.id)}
              className="flex flex-col items-center group relative cursor-pointer"
            >
              <div className={`w-[44px] h-[44px] rounded-xl flex items-center justify-center transition-all ${
                isActive ? 'bg-[#5F55EE] text-white shadow-lg' : 'text-[#888] hover:bg-[#222] hover:text-white'
              }`}>
                <span className="material-symbols-outlined text-[24px]">
                  {item.icon}
                </span>
                
                {/* Active Indicator Dot */}
                {isActive && (
                  <div className="absolute -left-1 w-1 h-6 bg-white rounded-r-full"></div>
                )}
              </div>
              <span className={`text-[10px] mt-1 font-medium truncate w-full text-center ${
                isActive ? 'text-white' : 'text-[#666] group-hover:text-[#aaa]'
              }`}>
                {item.id === 'home' ? 'Início' : item.label}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-auto flex flex-col gap-4 pb-4">
          <button className="w-10 h-10 rounded-full bg-[#222] border border-[#333] flex items-center justify-center text-white hover:bg-[#333] transition-all">
             <span className="material-symbols-outlined text-[20px]">add</span>
          </button>
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-600 to-pink-500 flex items-center justify-center text-[10px] text-white font-bold cursor-pointer">
             S
          </div>
      </div>
    </aside>
  );
}
