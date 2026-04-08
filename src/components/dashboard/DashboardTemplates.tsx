"use client";

export default function DashboardTemplates() {
  const templates = [
    { title: 'Simple Dashboard', desc: 'Gerencie e priorize tarefas rapidamente.', icon: 'dashboard', color: 'text-blue-500' },
    { title: 'Team Reporting', desc: 'Veja o progresso da equipe em tempo real.', icon: 'bar_chart_4_bars', color: 'text-orange-400' },
    { title: 'Time Tracking', desc: 'Relatório de métricas de rastreamento de tempo.', icon: 'timer_3', color: 'text-emerald-500' },
  ];

  return (
    <div className="space-y-6 animate-fade-in-up mt-8">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-[14px] font-bold text-[#1F2937]">Comece com um template</h3>
        <button className="text-[16px] text-[#9CA3AF] hover:text-[#4B5563] transition-colors material-symbols-outlined">close</button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {templates.map((tpl, i) => (
          <div key={i} className="bg-white border border-[#E5E7EB] rounded-xl p-4 flex items-center gap-4 hover:shadow-lg hover:border-[#D1D5DB] transition-all cursor-pointer group">
             <div className="w-10 h-10 rounded-lg bg-gray-50 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <span className={`material-symbols-outlined text-[24px] ${tpl.color}`}>{tpl.icon}</span>
             </div>
             <div className="overflow-hidden">
                <h4 className="text-[13px] font-bold text-[#1F2937] leading-tight mb-0.5">{tpl.title}</h4>
                <p className="text-[11px] text-[#6B7280] leading-tight truncate">{tpl.desc}</p>
             </div>
          </div>
        ))}
      </div>
    </div>
  );
}
