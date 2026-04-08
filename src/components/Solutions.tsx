import Link from 'next/link';

export default function EditorialSolutions() {
  return (
    <section className="py-24 bg-bg-base overflow-hidden">
      <div className="max-w-[1600px] mx-auto px-6">
        
        <div className="flex flex-col lg:flex-row items-center gap-20">
          
          {/* Abstract SaaS Immersive Graphic (DeepMind style: Dark Glass, Glowing Dashboard wireframes) */}
          <div className="flex-1 w-full relative group">
            <div className="w-full aspect-[4/5] md:aspect-square lg:aspect-[3/4] bg-[#0A0B0E] rounded-3xl overflow-hidden relative border border-border-subtle group-hover:scale-[1.01] transition-transform duration-700">
              {/* Animated soft orbs inside mask - Dark mode glows */}
              <div className="absolute top-[-10%] left-[-20%] w-[120%] h-[120%] bg-gradient-to-tr from-[#2b62ff] via-[#1A3B8B] to-transparent opacity-40 mix-blend-screen blur-[80px] animate-float-slow"></div>
              <div className="absolute bottom-[-10%] right-[-20%] w-[120%] h-[120%] bg-gradient-to-bl from-[#000000] via-[#5D47CD] to-transparent opacity-50 mix-blend-screen blur-[100px] animate-float-slow" style={{ animationDelay: '3s' }}></div>
              
              {/* Glass overlay text & Dashboard Wireframes */}
              <div className="absolute inset-0 flex items-center justify-center p-8 md:p-12">
                 
                 <div className="w-full h-full max-h-[400px] flex gap-4">
                    {/* Left Sidebar Mockup */}
                    <div className="w-1/3 h-full rounded-2xl bg-white/5 border border-white/10 p-4 backdrop-blur-md flex flex-col gap-3">
                       <div className="w-8 h-8 rounded-full bg-dm-blue/20 mb-4 animate-pulse"></div>
                       <div className="w-3/4 h-2 bg-text-secondary/30 rounded"></div>
                       <div className="w-1/2 h-2 bg-text-secondary/30 rounded"></div>
                       <div className="w-full h-2 bg-text-secondary/30 rounded mt-4"></div>
                       <div className="w-full h-2 bg-text-secondary/30 rounded"></div>
                       <div className="w-2/3 h-2 bg-dm-blue/40 rounded mt-auto"></div>
                    </div>
                    
                    {/* Main List Mockup */}
                    <div className="flex-1 h-full rounded-2xl bg-white/5 border border-white/10 p-6 backdrop-blur-md flex flex-col gap-6">
                       <div className="flex justify-between items-center border-b border-text-secondary/20 pb-4">
                          <div className="w-1/2 h-3 bg-text-primary/70 rounded"></div>
                          <div className="w-8 h-3 bg-text-secondary/40 rounded"></div>
                       </div>
                       <div className="flex flex-col gap-4">
                          {/* Task Items */}
                          <div className="w-full h-10 border border-text-secondary/20 rounded flex items-center px-4 gap-3">
                             <div className="w-3 h-3 rounded-full border border-dm-blue"></div>
                             <div className="w-1/2 h-2 bg-text-secondary/50 rounded"></div>
                          </div>
                          <div className="w-full h-10 border border-text-secondary/20 rounded flex items-center px-4 gap-3 bg-white/5">
                             <div className="w-3 h-3 rounded-full bg-dm-blue animate-pulse"></div>
                             <div className="w-2/3 h-2 bg-text-primary/70 rounded"></div>
                          </div>
                          <div className="w-full h-10 border border-text-secondary/20 rounded flex items-center px-4 gap-3">
                             <div className="w-3 h-3 rounded-full border border-text-secondary/40"></div>
                             <div className="w-1/3 h-2 bg-text-secondary/40 rounded"></div>
                          </div>
                       </div>
                    </div>
                 </div>

              </div>
            </div>
          </div>

          {/* Minimal Text Container */}
          <div className="flex-1 space-y-10 lg:pr-20">
            <p className="text-[14px] font-bold tracking-[0.2em] text-dm-blue mb-[-20px] uppercase">Dashboards</p>
            <h2 className="text-[40px] md:text-[56px] font-headline font-light text-text-primary tracking-tight leading-[1.1]">
              Clareza acima do <br/> ruído constante.
            </h2>
            
            <p className="text-[20px] text-text-secondary font-light leading-[1.6]">
              Ao combinar bancos de dados de alta performance com uma interface obsessivamente limpa, sua equipe vê o que realmente importa. Meça a capacidade, acompanhe o progresso e elimine reuniões de status intermináveis.
            </p>

            <div className="pt-8">
              <Link 
                href="/solutions" 
                className="flex items-center gap-4 text-[16px] text-text-primary font-bold hover:text-dm-blue transition-colors group"
              >
                <div className="w-10 h-10 border border-border-subtle rounded-full flex items-center justify-center group-hover:border-dm-blue group-hover:bg-dm-blue/10 transition-colors">
                   <span className="material-symbols-outlined text-[16px]">play_arrow</span>
                </div>
                Faça um tour pela plataforma
              </Link>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
