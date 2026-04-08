"use client";

import EditorialPage from '@/components/EditorialPage';
import { useState } from 'react';

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <EditorialPage 
      title="Como podemos ajudar?" 
      subtitle="Entre em contato com nossa equipe global para suporte, parcerias ou dúvidas gerais."
      category="EMPRESA // 03"
    >
      <div className="prose-custom max-w-xl">
        {!submitted ? (
          <form onSubmit={handleSubmit} className="space-y-8 animate-fade-in-up">
            <div className="space-y-2">
               <label className="text-[12px] font-bold text-text-primary uppercase tracking-widest">Nome Completo</label>
               <input 
                 required
                 type="text" 
                 placeholder="Seu nome"
                 className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-text-primary focus:border-dm-blue focus:ring-1 focus:ring-dm-blue outline-none transition-all"
               />
            </div>
            <div className="space-y-2">
               <label className="text-[12px] font-bold text-text-primary uppercase tracking-widest">Endereço de E-mail</label>
               <input 
                 required
                 type="email" 
                 placeholder="seu@email.com"
                 className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-text-primary focus:border-dm-blue focus:ring-1 focus:ring-dm-blue outline-none transition-all"
               />
            </div>
            <div className="space-y-2">
               <label className="text-[12px] font-bold text-text-primary uppercase tracking-widest">Mensagem</label>
               <textarea 
                 required
                 rows={5}
                 placeholder="Como podemos ajudar você a resolver o impossível?"
                 className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-text-primary focus:border-dm-blue focus:ring-1 focus:ring-dm-blue outline-none transition-all"
               />
            </div>
            <button 
              type="submit"
              className="w-full py-5 bg-white text-black font-bold rounded-full hover:scale-[1.02] active:scale-[0.98] transition-all shadow-[0_0_30px_rgba(255,255,255,0.15)]"
            >
              Enviar Mensagem
            </button>
          </form>
        ) : (
          <div className="bg-dm-blue/10 border border-dm-blue/20 p-12 rounded-3xl text-center space-y-6 animate-fade-in">
             <span className="material-symbols-outlined text-[64px] text-dm-blue">check_circle</span>
             <h3 className="text-2xl font-bold text-text-primary">Mensagem Enviada com Sucesso</h3>
             <p className="text-text-secondary">Um de nossos arquitetos entrará em contato com você em breve.</p>
             <button 
               onClick={() => setSubmitted(false)}
               className="text-dm-blue font-bold hover:underline"
             >
               Enviar outra mensagem
             </button>
          </div>
        )}
      </div>
    </EditorialPage>
  );
}
