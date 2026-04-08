import Link from 'next/link';

export default function SolutionsPage() {
  const caseStudies = [
    {
      team: "Equipes de Engenharia",
      title: "Entregue mais rápido, sem a dívida técnica de uma má gestão de projetos.",
      desc: "Integre a Synapso com GitHub, GitLab e Jira para sincronizar desenvolvimentos locais com roadmaps globais em tempo real.",
      icon: "code"
    },
    {
      team: "Design & Criativo",
      title: "Feedback contextual exatamente onde os pixels estão.",
      desc: "Incorpore protótipos do Figma diretamente nos Docs da Synapso e conecte cada iteração de design a um marco do projeto.",
      icon: "art_track"
    },
    {
      team: "Executivos & Ops",
      title: "Visibilidade estratégica em toda a organização.",
      desc: "Dashboards personalizados de alto nível para monitorar a capacidade da equipe e a alocação de orçamento em uma visão única.",
      icon: "leaderboard"
    }
  ];

  return (
    <div className="pt-40 pb-32 bg-bg-base min-h-screen font-editorial">
      <div className="max-w-[1440px] mx-auto px-8 md:px-12">
        
        {/* Solutions Header */}
        <div className="text-center mb-32 animate-fade-in-up">
           <p className="text-[14px] font-bold tracking-[0.2em] uppercase text-dm-blue mb-10">
             Soluções Sob Medida
           </p>
           <h1 className="text-[64px] md:text-[90px] font-headline font-semibold text-text-primary tracking-tight leading-[0.95] mb-12">
              Feito para o ritmo <br/> <span className="italic font-light text-text-secondary">único da sua equipe.</span>
           </h1>
           <p className="text-[20px] text-text-secondary max-w-2xl mx-auto font-light leading-relaxed">
             Pare de forçar sua equipe em um modelo rígido. A Synapso adapta sua interface seja você entregando código ou projetando a próxima grande inovação.
           </p>
        </div>

        {/* Vertical Case Sections */}
        <div className="space-y-40 mb-40 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
           {caseStudies.map((study, idx) => (
             <div key={idx} className={`flex flex-col lg:flex-row items-center gap-24 ${idx % 2 !== 0 ? 'lg:flex-row-reverse' : ''}`}>
                <div className="flex-1 space-y-8">
                   <h4 className="text-[12px] font-bold tracking-[0.15em] uppercase text-dm-blue">
                     Para {study.team}
                   </h4>
                   <h2 className="text-[36px] md:text-[48px] font-headline font-medium text-text-primary leading-tight tracking-tight">
                     {study.title}
                   </h2>
                   <p className="text-[18px] text-text-secondary leading-relaxed max-w-lg">
                      {study.desc}
                   </p>
                   <Link href="/signup" className="flex items-center gap-4 text-[16px] text-text-primary font-medium group py-4 border-b border-border-subtle w-fit hover:text-dm-blue hover:border-dm-blue transition-all">
                      Descobrir o workflow de {study.team}
                      <span className="material-symbols-outlined text-[18px] group-hover:translate-x-1 transition-transform">arrow_forward</span>
                   </Link>
                </div>
                
                <div className="flex-1 w-full aspect-square md:aspect-[16/10] bg-[#0A0B0E] border border-border-subtle rounded-[2rem] overflow-hidden p-12 flex items-center justify-center relative">
                    <div className="absolute inset-0 bg-gradient-to-br from-dm-blue/10 via-transparent to-transparent opacity-40"></div>
                    <span className="material-symbols-outlined text-[160px] text-text-secondary/10 opacity-30 select-none">{study.icon}</span>
                    <div className="absolute inset-x-8 bottom-8 h-32 backdrop-blur-3xl bg-white/5 border border-white/10 p-6 rounded-2xl flex flex-col gap-4">
                       <div className="flex justify-between">
                          <div className="w-1/4 h-2 bg-text-primary/50 rounded"></div>
                          <div className="w-8 h-2 bg-text-secondary/30 rounded"></div>
                       </div>
                       <div className="w-full h-2 bg-text-secondary/20 rounded"></div>
                       <div className="w-2/3 h-2 bg-text-secondary/20 rounded"></div>
                    </div>
                </div>
             </div>
           ))}
        </div>

        {/* Integration Bar */}
        <div className="py-24 border-y border-border-subtle text-center mb-40 animate-fade-in-up">
           <h3 className="text-xl font-headline text-text-primary mb-12">Conecte cada ferramenta da sua stack.</h3>
           <div className="flex flex-wrap justify-center gap-12 opacity-30 grayscale saturate-0 pointer-events-none select-none">
              <span className="text-2xl font-black italic tracking-tighter">Slack</span>
              <span className="text-2xl font-black italic tracking-tighter">Github</span>
              <span className="text-2xl font-black italic tracking-tighter">Figma</span>
              <span className="text-2xl font-black italic tracking-tighter">Jira</span>
              <span className="text-2xl font-black italic tracking-tighter">Notion</span>
           </div>
        </div>

      </div>
    </div>
  );
}
