import Link from 'next/link';

export default function Hero() {
  return (
    <section className="relative min-h-[95vh] flex items-center justify-center bg-bg-base overflow-hidden pt-24">
      {/* DeepMind Style Dark Fluid Organic Gradient */}
      <div className="absolute inset-0 z-0 flex items-center justify-center opacity-40 pointer-events-none">
        <div className="w-[800px] h-[800px] bg-gradient-to-tr from-[#1A3B8B] via-[#2B62FF] to-[#0A0B0E] animate-fluid-gradient blur-[120px]"></div>
        <div className="absolute w-[600px] h-[600px] bg-gradient-to-bl from-[#211a3f] via-[#2B62FF] to-[#000000] animate-fluid-gradient blur-[100px] delay-1000"></div>
      </div>

      {/* Bottom Smoother Transition to match next section (surface) */}
      <div className="absolute bottom-0 left-0 right-0 h-80 bg-gradient-to-t from-surface to-transparent z-[5]"></div>

      <div className="relative z-10 max-w-[1200px] mx-auto px-6 text-center animate-fade-in-up">
        
        {/* Subtitle tag */}
        <p className="text-[12px] md:text-[14px] font-bold tracking-[0.2em] uppercase text-dm-blue mb-8">
          O Espaço de Trabalho Definitivo
        </p>

        {/* Massive deeply tracked typography */}
        <h1 className="text-[60px] md:text-[90px] lg:text-[130px] font-headline font-semibold text-text-primary leading-[0.95] tracking-[-0.05em] mb-10">
          Foco. <br/>
          <span className="italic font-light text-text-secondary">sem limites.</span>
        </h1>
        
        <p className="text-[20px] md:text-[26px] text-text-secondary max-w-3xl mx-auto font-light leading-[1.4] mb-16 tracking-tight">
          Uma plataforma para explorar o seu melhor trabalho. Conecte tarefas, documentos e equipes em um só lugar imersivo. Resolvendo os gargalos da realidade.
        </p>
        
        {/* Functional CTAs */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
          <Link 
            href="/signup" 
            className="px-10 py-4 bg-white text-black rounded-full text-[16px] font-bold hover:scale-105 active:scale-95 transition-all shadow-xl"
          >
            Começar grátis
          </Link>
          <Link 
            href="/features" 
            className="px-10 py-4 border border-white/20 text-white rounded-full text-[16px] font-bold hover:bg-white/10 transition-colors"
          >
            Veja como funciona
          </Link>
        </div>

      </div>
    </section>
  );
}
