import React from 'react';

interface EditorialPageProps {
  title: string;
  subtitle?: string;
  category: string;
  children: React.ReactNode;
}

export default function EditorialPage({ title, subtitle, category, children }: EditorialPageProps) {
  return (
    <main className="min-h-screen bg-bg-base pt-40 pb-32 overflow-hidden selection:bg-dm-blue/30">
      
      {/* Background Ambience */}
      <div className="fixed inset-0 z-0 pointer-events-none opacity-20">
         <div className="absolute top-[10%] left-[20%] w-[600px] h-[600px] bg-dm-blue/40 blur-[150px] animate-fluid-gradient"></div>
         <div className="absolute bottom-[10%] right-[10%] w-[500px] h-[500px] bg-purple-600/20 blur-[130px] animate-fluid-gradient delay-1000"></div>
      </div>

      <div className="max-w-[1400px] mx-auto px-8 md:px-12 relative z-10">
        
        {/* Editorial Header */}
        <div className="border-b border-border-subtle pb-20 mb-20">
           <p className="text-[14px] font-bold tracking-[0.2em] text-dm-blue uppercase mb-8">
             {category}
           </p>
           <h1 className="text-[56px] md:text-[88px] font-headline font-semibold text-text-primary leading-[1] tracking-[-0.05em] mb-10 max-w-4xl">
             {title}
           </h1>
           {subtitle && (
             <p className="text-[20px] md:text-[24px] text-text-secondary font-light max-w-2xl leading-relaxed">
               {subtitle}
             </p>
           )}
        </div>

        {/* Content Section: 12-column Grid style */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
           
           {/* Sidebar: Navigation/Author */}
           <aside className="lg:col-span-3 space-y-12">
              <div>
                 <h4 className="text-[12px] font-bold text-text-primary uppercase tracking-widest mb-6 border-b border-white/10 pb-2">Atualizado</h4>
                 <p className="text-[14px] text-text-secondary font-medium">Abril 2026</p>
              </div>
              <div className="hidden lg:block">
                 <h4 className="text-[12px] font-bold text-text-primary uppercase tracking-widest mb-6 border-b border-white/10 pb-2">Tempo de Leitura</h4>
                 <p className="text-[14px] text-text-secondary font-medium">12 Minutos</p>
              </div>
              <div className="pt-8">
                 <button className="w-full py-4 border border-white/10 rounded-full text-[13px] font-bold text-text-primary hover:bg-white/5 transition-all">
                   Inscrever-se para Atualizações
                 </button>
              </div>
           </aside>

           {/* Main Content */}
           <div className="lg:col-span-9 prose-custom text-text-secondary text-[18px] leading-[1.6]">
              {children}
           </div>

        </div>

      </div>
    </main>
  );
}
