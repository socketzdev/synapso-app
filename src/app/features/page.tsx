export default function FeaturesPage() {
  const sections = [
    {
      title: "Gestão de Tarefas",
      desc: "Visualize sua produtividade com Listas, Quadros e gráficos de Gantt. Sincronize cada sub-tarefa com os objetivos globais da sua equipe.",
      icon: "task_alt"
    },
    {
      title: "Colaboração em Equipe",
      desc: "Docs e wikis que não vivem no vácuo. Conecte cada frase a um item de ação específico ou projeto.",
      icon: "group"
    },
    {
      title: "Automação IA",
      desc: "Poupe horas toda semana com uma IA que resume tópicos longos e automatiza tarefas administrativas repetitivas.",
      icon: "auto_awesome"
    }
  ];

  return (
    <div className="pt-40 pb-32 bg-bg-base min-h-screen font-editorial">
      <div className="max-w-[1440px] mx-auto px-8 md:px-12">
        
        {/* Editorial Title */}
        <div className="max-w-4xl mb-32 animate-fade-in-up">
           <h1 className="text-[64px] md:text-[96px] font-headline font-semibold text-text-primary leading-[0.95] tracking-[-0.05em] mb-12">
              Ferramentas para <br/> <span className="italic font-light text-text-secondary">construir o impossível.</span>
           </h1>
           <p className="text-[20px] md:text-[24px] text-text-secondary leading-[1.5] max-w-xl font-light">
             Desde o acompanhamento profundo de projetos até visões estratégicas de alto nível, unificamos cada fluxo de trabalho em um único ambiente fluido e elegante.
           </p>
        </div>

        {/* Feature Sections */}
        <div className="space-y-40 mb-40 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
          
           {/* Section 01: Views */}
           <div className="flex flex-col lg:flex-row items-center gap-24">
              <div className="flex-1 space-y-8">
                 <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/5 border border-white/10 rounded-full text-[12px] font-bold tracking-widest text-[#2B62FF]">
                    01 // INTERFACE
                 </div>
                 <h2 className="text-[40px] md:text-[56px] font-headline font-medium text-text-primary tracking-tight leading-none">
                    Visões de projeto <br/> multidimensionais.
                 </h2>
                 <p className="text-[18px] text-text-secondary max-w-md leading-relaxed">
                   Alterne entre visões de Lista, Quadro, Calendário e Caixa com um único clique. Cada visão é uma lente personalizada para o cérebro global da sua equipe.
                 </p>
                 <ul className="space-y-4 pt-4">
                    {["Sincronização de Gantt & Timeline", "Campos personalizados de status e metadados", "Fluidez de quadros drag & drop"].map((item, idx) => (
                      <li key={idx} className="flex items-center gap-3 text-[14px] text-text-primary border-b border-border-subtle pb-3">
                         <span className="material-symbols-outlined text-[18px] text-[#2B62FF]">check</span>
                         {item}
                      </li>
                    ))}
                 </ul>
              </div>
              <div className="flex-1 w-full aspect-[16/10] bg-[#0A0B0E] rounded-3xl border border-border-subtle p-1 overflow-hidden">
                 <div className="w-full h-full bg-white/5 rounded-2xl flex items-center justify-center relative">
                    <div className="absolute inset-x-0 bottom-[-10%] h-[60%] bg-gradient-to-t from-[#2B62FF]/10 to-transparent blur-3xl"></div>
                    <span className="material-symbols-outlined text-[120px] text-text-secondary/10">view_kanban</span>
                 </div>
              </div>
           </div>

           {/* Section 02: Docs */}
           <div className="flex flex-col lg:flex-row-reverse items-center gap-24">
              <div className="flex-1 space-y-8">
                 <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/5 border border-white/10 rounded-full text-[12px] font-bold tracking-widest text-[#2B62FF]">
                    02 // COLABORAÇÃO
                 </div>
                 <h2 className="text-[40px] md:text-[56px] font-headline font-medium text-text-primary tracking-tight leading-none">
                    Docs como cidadão de <br/> primeira classe.
                 </h2>
                 <p className="text-[18px] text-text-secondary max-w-md leading-relaxed">
                   Pare de alternar abas. Nosso motor de documentos integrado permite que você escreva wikis, resumos de projetos e notas de reuniões exatamente onde o trabalho acontece.
                 </p>
                 <ul className="space-y-4 pt-4">
                    {["Edição multi-jogador em tempo real", "Tarefas incorporadas no texto", "Links semânticos globais de documentos"].map((item, idx) => (
                      <li key={idx} className="flex items-center gap-3 text-[14px] text-text-primary border-b border-border-subtle pb-3">
                         <span className="material-symbols-outlined text-[18px] text-[#2B62FF]">check</span>
                         {item}
                      </li>
                    ))}
                 </ul>
              </div>
              <div className="flex-1 w-full aspect-[16/10] bg-[#0A0B0E] rounded-3xl border border-border-subtle p-1 overflow-hidden">
                 <div className="w-full h-full bg-white/5 rounded-2xl flex items-center justify-center relative">
                    <div className="absolute inset-x-0 top-[-10%] h-[60%] bg-gradient-to-b from-[#2B62FF]/10 to-transparent blur-3xl"></div>
                    <span className="material-symbols-outlined text-[120px] text-text-secondary/10">border_color</span>
                 </div>
              </div>
           </div>

        </div>

        {/* Global Floating Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 py-32 border-t border-border-subtle animate-fade-in-up">
           {sections.map((s, idx) => (
             <div key={idx} className="space-y-6">
                <span className="material-symbols-outlined text-[32px] text-dm-blue">{s.icon}</span>
                <h4 className="text-xl font-headline font-medium text-text-primary">{s.title}</h4>
                <p className="text-[14px] text-text-secondary leading-relaxed">{s.desc}</p>
             </div>
           ))}
        </div>

      </div>
    </div>
  );
}
