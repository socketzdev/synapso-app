import Link from 'next/link';

export default function CallToAction() {
  return (
    <section className="py-40 bg-[#000000] text-white relative overflow-hidden">
      {/* Imposing dark gradient background */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#0A0B0E] to-transparent z-0"></div>
      
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1200px] h-[400px] bg-gradient-to-r from-dm-blue/20 to-transparent blur-[120px] rounded-full pointer-events-none"></div>

      <div className="relative z-10 max-w-[1400px] mx-auto px-6 text-center">
        
        <h2 className="text-[60px] md:text-[100px] font-headline font-semibold tracking-[-0.04em] leading-none mb-10">
          Construa o <br/>
          <span className="italic font-light text-text-secondary">impossível.</span>
        </h2>
        
        <p className="text-[20px] md:text-[24px] text-white/60 font-light max-w-2xl mx-auto mb-16">
          Junte-se a mais de 200.000 equipes de alta performance em todo o mundo que usam a Synapso para moldar o futuro do trabalho.
        </p>
        
        <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
          <Link 
            href="/signup" 
            className="px-10 py-4 bg-white text-black rounded-full text-[16px] font-bold hover:scale-105 active:scale-95 transition-transform duration-300 shadow-[0_0_40px_rgba(255,255,255,0.15)]"
          >
            Começar gratuitamente
          </Link>
          <Link 
            href="/about" 
            className="px-10 py-4 border border-white/20 text-white rounded-full text-[16px] font-bold hover:bg-white/10 transition-colors duration-300"
          >
            Falar com vendas
          </Link>
        </div>

      </div>
    </section>
  );
}
