import Link from 'next/link';

export default function AboutPage() {
  return (
    <div className="pt-40 pb-32 bg-bg-base min-h-screen">
      <div className="max-w-[1440px] mx-auto px-8 md:px-12">
        
        {/* Editorial Header */}
        <div className="max-w-4xl animate-fade-in-up">
          <p className="text-[14px] font-bold tracking-[0.2em] uppercase text-dm-blue mb-10">
            Nossa Visão
          </p>
          <h1 className="text-[64px] md:text-[96px] font-headline font-semibold text-text-primary leading-[0.95] tracking-[-0.05em] mb-12">
            Acelerando a inteligência <br/> <span className="italic font-light text-text-secondary">coletiva.</span>
          </h1>
          <p className="text-[22px] md:text-[28px] text-text-secondary font-light leading-[1.4] mb-20 tracking-tight max-w-2xl">
            A Synapso foi fundada na crença de que o potencial humano é limitado pelas ferramentas que usamos para organizá-lo. Estamos construindo um novo sistema operacional para o trabalho.
          </p>
        </div>

        {/* Dynamic Story Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-start border-t border-border-subtle pt-24 mb-40 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
           <div className="space-y-12">
              <h2 className="text-[32px] md:text-[40px] font-headline font-medium text-text-primary leading-tight">
                A intersecção entre pesquisa <br/> e produtividade.
              </h2>
              <p className="text-[18px] text-text-secondary leading-relaxed max-w-lg">
                Enquanto as ferramentas tradicionais de gestão de projetos focam em "marcar caixas", nós focamos em "conectar neurônios". A Synapso trata cada dado — uma tarefa, um doc, um chat — como parte de um gráfico semântico unificado.
              </p>
              <div className="flex gap-16 pt-4 border-t border-border-subtle max-w-lg">
                 <div>
                    <div className="text-[32px] font-bold text-text-primary">2.4M</div>
                    <p className="text-[13px] uppercase tracking-widest text-dm-blue font-bold">Neurônios de workspace</p>
                 </div>
                 <div>
                    <div className="text-[32px] font-bold text-text-primary">850k</div>
                    <p className="text-[13px] uppercase tracking-widest text-dm-blue font-bold">Colaboradores</p>
                 </div>
              </div>
           </div>
           
           <div className="relative w-full aspect-[4/3] bg-[#0A0B0E] rounded-[2rem] border border-border-subtle overflow-hidden flex items-center justify-center p-12 group">
              {/* DeepMind style organic light */}
              <div className="absolute inset-0 bg-gradient-to-tr from-[#2b62ff]/20 to-transparent opacity-60"></div>
              <div className="w-full h-full border border-white/5 bg-white/5 rounded-2xl backdrop-blur-3xl flex items-center justify-center p-8 text-center">
                 <div className="space-y-6">
                    <span className="material-symbols-outlined text-[64px] text-dm-blue/40 group-hover:scale-110 transition-transform duration-700">hub</span>
                    <h3 className="text-xl font-headline text-text-primary">Conectividade Universal</h3>
                    <p className="text-sm text-text-secondary max-w-xs mx-auto">Nosso backend é um gráfico de conhecimento massivo que aprende como seu time trabalha.</p>
                 </div>
              </div>
           </div>
        </div>

        {/* Global Mission Statement */}
        <div className="text-center py-40 border-t border-border-subtle animate-fade-in-up">
           <h2 className="text-[40px] md:text-[64px] font-headline font-light tracking-tight text-text-primary mb-12">
             Comprometidos com a segurança, <br/> <span className="italic font-light text-text-secondary">obcecados por design.</span>
           </h2>
           <Link 
             href="/signup" 
             className="px-10 py-4 bg-white text-black rounded-full font-bold hover:scale-105 transition-transform duration-500 shadow-xl"
           >
             Junte-se à nossa missão
           </Link>
        </div>

      </div>
    </div>
  );
}
