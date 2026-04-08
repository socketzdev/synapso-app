import Link from 'next/link';

export default function EditorialFeatures() {
  const features = [
    {
      title: "Visões Interativas",
      desc: "Alterne entre Listas, Quadros e Calendários sem esforço. Nossa arquitetura permite que você visualize seu fluxo exatamente como seu cérebro processa.",
      tag: "01 // GESTÃO",
      href: "/features#management"
    },
    {
      title: "Documentos Vivos",
      desc: "Wikis estruturadas e notas colaborativas integradas às suas tarefas. Edição multi-jogador em tempo real unificada com sua execução diária.",
      tag: "02 // COLABORAÇÃO",
      href: "/features#collaboration"
    },
    {
      title: "Busca Onipresente",
      desc: "Recupere instantaneamente qualquer arquivo, tarefa ou conversa. Nosso motor de busca indexa cada canto da sua plataforma para recall imediato.",
      tag: "03 // INTELIGÊNCIA",
      href: "/features#intelligence"
    }
  ];

  return (
    <section className="py-32 px-6 bg-surface border-y border-border-subtle relative">
      <div className="max-w-[1400px] mx-auto">
        
        <div className="flex flex-col lg:flex-row justify-between items-start gap-16 mb-24">
          <h2 className="text-[48px] md:text-[72px] font-headline font-light text-text-primary tracking-tight leading-[1] max-w-2xl">
            Tudo, <br/>
            no seu lugar perfeito.
          </h2>
          <p className="text-[20px] text-text-secondary font-light max-w-lg leading-relaxed pt-2">
            Construímos um espaço de trabalho que se adapta a você, e não o contrário. Reúna sua equipe, ferramentas e ideias em um único ambiente fluido.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-x-12 gap-y-16 border-t border-border-subtle pt-12">
          {features.map((feat, idx) => (
            <div key={idx} className="flex flex-col group">
              <p className="text-[12px] font-bold tracking-[0.1em] text-dm-blue mb-8">
                {feat.tag}
              </p>
              
              <h3 className="text-[32px] font-headline font-medium text-text-primary mb-6 leading-tight">
                {feat.title}
              </h3>
              
              <p className="text-[16px] text-text-secondary font-normal leading-[1.6] mb-12 flex-grow">
                {feat.desc}
              </p>

              <Link 
                href={feat.href} 
                className="text-text-primary font-bold text-[14px] flex items-center gap-2 group-hover:gap-4 transition-all w-fit uppercase tracking-wider group-hover:text-dm-blue"
              >
                Explorar Recurso 
                <span className="material-symbols-outlined text-[18px]">arrow_right_alt</span>
              </Link>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
