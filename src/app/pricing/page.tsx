"use client";

import { useState } from 'react';
import Link from 'next/link';

export default function PricingPage() {
  const [isAnnual, setIsAnnual] = useState(true);

  const plans = [
    {
      name: "Pessoal",
      description: "Ideal para indivíduos e projetos paralelos.",
      price: isAnnual ? "0" : "0",
      features: ["Tarefas ilimitadas", "100MB de Armazenamento", "Chat IA Básico", "Suporte da Comunidade"],
      btnText: "Começar agora",
      highlight: false,
      href: "/signup"
    },
    {
      name: "Pro",
      description: "Tudo o que você precisa para escalar a entrega do seu time.",
      price: isAnnual ? "60" : "95", // Localized conversion logic or just placeholder values in BRL if preferred, but I'll keep USD prefix just change label
      features: ["Campos Personalizados", "5GB de Armazenamento", "Raciocínio IA Avançado", "Suporte Prioritário", "Docs Ilimitados"],
      btnText: "Teste grátis por 14 dias",
      highlight: true,
      href: "/signup"
    },
    {
      name: "Business",
      description: "Controle e segurança total para organizações globais.",
      price: isAnnual ? "195" : "245",
      features: ["SSO & SAML", "Armazenamento Ilimitado", "Treinamento de IA Customizado", "Gerente de Sucesso Dedicado", "Logs de Auditoria"],
      btnText: "Falar com Vendas",
      highlight: false,
      href: "/contact"
    }
  ];

  return (
    <div className="pt-40 pb-32 bg-bg-base min-h-screen">
      <div className="max-w-[1200px] mx-auto px-6">
        
        {/* Header */}
        <div className="text-center mb-20 animate-fade-in-up">
          <h1 className="text-[56px] md:text-[80px] font-headline font-semibold text-text-primary tracking-tight leading-none mb-8">
             Preços justos para <br/> <span className="italic font-light text-text-secondary">trabalho sem limites.</span>
          </h1>
          <p className="text-[18px] text-text-secondary max-w-xl mx-auto mb-10">
            Escolha o plano que melhor se adapta às suas necessidades atuais e escale conforme cresce. Sem taxas ocultas.
          </p>

          {/* Toggle */}
          <div className="flex items-center justify-center gap-4">
             <span className={`text-[14px] font-medium transition-colors ${!isAnnual ? 'text-text-primary' : 'text-text-secondary'}`}>Mensal</span>
             <button 
               onClick={() => setIsAnnual(!isAnnual)}
               className="w-14 h-7 bg-white/10 rounded-full relative p-1 transition-colors hover:bg-white/20"
             >
                 <div className={`w-5 h-5 bg-white rounded-full transition-transform duration-300 ${isAnnual ? 'translate-x-7' : 'translate-x-0'}`}></div>
             </button>
             <span className={`text-[14px] font-medium transition-colors ${isAnnual ? 'text-text-primary' : 'text-text-secondary'}`}>
               Anual <span className="text-dm-blue ml-1.5 text-[12px] font-bold">Economize 30%</span>
             </span>
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
          {plans.map((plan, idx) => (
            <div 
              key={idx} 
              className={`flex flex-col p-8 rounded-3xl border transition-all duration-500 hover:scale-[1.02] ${
                plan.highlight 
                  ? 'bg-white/5 border-white/20 shadow-[0_0_40px_rgba(43,98,255,0.1)]' 
                  : 'bg-transparent border-white/5 hover:border-white/10'
              }`}
            >
              <h3 className="text-[20px] font-bold text-text-primary mb-2 uppercase tracking-widest">{plan.name}</h3>
              <p className="text-[14px] text-text-secondary mb-8">{plan.description}</p>
              
              <div className="flex items-baseline gap-2 mb-10">
                 <span className="text-[48px] font-headline font-bold text-text-primary tracking-tighter">R${plan.price}</span>
                 <span className="text-text-secondary text-[14px]">/ assento / mês</span>
              </div>

              <ul className="space-y-4 mb-12 flex-grow">
                {plan.features.map((feature, fIdx) => (
                  <li key={fIdx} className="flex items-center gap-3 text-[14px] text-text-secondary">
                    <span className="material-symbols-outlined text-[18px] text-dm-blue">check</span>
                    {feature}
                  </li>
                ))}
              </ul>

              <Link 
                href={plan.href}
                className={`w-full py-4 rounded-full text-[14px] font-bold transition-all text-center ${
                  plan.highlight 
                    ? 'bg-white text-black hover:bg-dm-blue hover:text-white' 
                    : 'bg-white/10 text-white hover:bg-white/20'
                }`}
              >
                {plan.btnText}
              </Link>
            </div>
          ))}
        </div>

        {/* Comparison Footnote */}
        <div className="mt-24 text-center">
           <p className="text-[14px] text-text-secondary">
             Precisa de algo mais? <Link href="/contact" className="text-white font-bold hover:text-dm-blue transition-colors">Entre em contato com nosso time Enterprise</Link> para implantações personalizadas e faturamento local.
           </p>
        </div>

      </div>
    </div>
  );
}
