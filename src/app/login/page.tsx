"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

export default function LoginPage() {
  const [currentMessage, setCurrentMessage] = useState(0);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const messages = [
    "Centralize suas tarefas, documentos e insights em um único sistema neural.",
    "Potencialize sua produtividade com a orquestração inteligente da Synapso.",
    "Construa projetos complexos com a clareza e a velocidade da próxima geração.",
    "Sua equipe em total sintonia, eliminando o caos e focando no que importa.",
    "A interface definitiva para o futuro da colaboração humana e tecnológica."
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentMessage((prev) => (prev + 1) % messages.length);
    }, 16000);
    return () => clearInterval(timer);
  }, []);

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(error.message === 'Invalid login credentials' ? 'E-mail ou senha incorretos.' : error.message);
    } else {
      setSuccess('Login realizado com sucesso!');
      // Redirecionamento futuro aqui
    }
    setLoading(false);
  };

  const handleSocialLogin = async (provider: 'google' | 'github') => {
    setError(null);
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) setError(error.message);
  };

  return (
    <div className="min-h-screen bg-bg-base flex flex-col lg:grid lg:grid-cols-12 overflow-hidden selection:bg-dm-blue/30 relative">
      
      {/* Background Ambient Effects */}
      <div className="absolute inset-0 z-0 pointer-events-none opacity-40">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-dm-blue/20 rounded-full blur-[120px] animate-pulse"></div>
        <div className="absolute bottom-[-10%] right-[10%] w-[30%] h-[30%] bg-purple-500/10 rounded-full blur-[100px]"></div>
        <div className="absolute inset-0 opacity-[0.03] mix-blend-overlay bg-[url('https://grainy-gradients.vercel.app/noise.svg')]"></div>
      </div>
      
      {/* Form Area (Left) */}
      <div className="flex flex-col items-center justify-center px-6 py-12 lg:py-0 lg:col-span-5 bg-bg-base/80 backdrop-blur-md z-20 border-r border-white/5">
        
        <div className="w-full max-w-[340px] animate-fade-in-up duration-700 ease-out">
          
          {/* Header */}
          <div className="mb-8">
            <Link href="/" className="inline-block text-xl font-headline font-bold tracking-tighter text-text-primary hover:opacity-70 transition-opacity mb-10">
              Synapso
            </Link>
            <h1 className="text-[32px] font-headline font-medium text-text-primary leading-tight tracking-tight mb-2">
              Bem-vindo de volta.
            </h1>
            <p className="text-[14px] text-text-secondary leading-relaxed opacity-60">
              Acesse seu espaço de trabalho inteligente.
            </p>
          </div>

          {/* Messages */}
          {error && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-500 text-xs font-medium animate-shake">
              {error}
            </div>
          )}
          {success && (
            <div className="mb-6 p-4 bg-green-500/10 border border-green-500/20 rounded-xl text-green-500 text-xs font-medium animate-fade-in">
              {success}
            </div>
          )}

          {/* Form */}
          <form className="space-y-4" onSubmit={handleEmailLogin}>
             <div className="space-y-1.5">
                <label className="text-[10px] font-bold tracking-widest uppercase text-text-secondary/50 ml-1">E-mail Corporativo</label>
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nome@empresa.com" 
                  required
                  className="w-full h-11 bg-white/[0.02] border border-white/10 rounded-xl px-4 text-text-primary placeholder:text-text-secondary/20 focus:border-dm-blue/50 focus:ring-4 focus:ring-dm-blue/5 outline-none transition-all duration-300 text-sm shadow-inner"
                />
             </div>
             
             <div className="space-y-1.5">
               <div className="flex justify-between items-center px-1">
                  <label className="text-[10px] font-bold tracking-widest uppercase text-text-secondary/50">Sua Senha</label>
                  <a href="#" className="text-[10px] font-bold text-dm-blue/80 hover:text-white transition-colors">Esqueceu?</a>
               </div>
               <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••" 
                  required
                  className="w-full h-11 bg-white/[0.02] border border-white/10 rounded-xl px-4 text-text-primary placeholder:text-text-secondary/20 focus:border-dm-blue/50 focus:ring-4 focus:ring-dm-blue/5 outline-none transition-all duration-300 text-sm shadow-inner"
                />
             </div>

             <button 
               type="submit"
               disabled={loading}
               className="w-full h-11 bg-white text-black font-bold rounded-xl hover:bg-dm-blue hover:text-white active:scale-[0.98] transition-all duration-500 shadow-lg mt-2 text-sm group relative overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed"
             >
               <span className="relative z-10">{loading ? 'Conectando...' : 'Acessar Workspace'}</span>
               <div className="absolute inset-0 bg-dm-blue opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
             </button>

             {/* Social Login Separator */}
             <div className="relative py-3">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/5"></div></div>
                <div className="relative flex justify-center text-[8px] uppercase tracking-[0.2em] font-black text-text-secondary/20">
                   <span className="bg-bg-base px-3">Ou via</span>
                </div>
             </div>

             <div className="grid grid-cols-2 gap-3">
                <button 
                  type="button"
                  onClick={() => handleSocialLogin('google')}
                  className="h-11 bg-white/[0.02] border border-white/10 text-white font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-white/[0.08] transition-all duration-300 text-[12px] group"
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4 group-hover:text-dm-blue transition-colors"><path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-1 .67-2.28 1.07-3.71 1.07-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/><path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                  Google
                </button>
                <button 
                  type="button"
                  onClick={() => handleSocialLogin('github')}
                  className="h-11 bg-white/[0.02] border border-white/10 text-white font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-white/[0.08] transition-all duration-300 text-[12px] group"
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4 group-hover:text-dm-blue transition-colors"><path fill="currentColor" d="M12 1.27a11 11 0 00-3.48 21.46c.55.09.73-.24.73-.53v-1.84c-3.03.66-3.67-1.46-3.67-1.46-.5-1.27-1.21-1.61-1.21-1.61-1-.68.08-.66.08-.66 1.1.08 1.68 1.13 1.68 1.13.98 1.68 2.58 1.19 3.21.91.1-.71.38-1.19.69-1.46-2.42-.27-4.96-1.21-4.96-5.38a4.2 4.2 0 011.12-2.92c-.11-.25-.49-1.36.1-2.88 0 0 .86-.27 2.81 1.05a9.7 9.7 0 015.5 0c1.95-1.32 2.81-1.05 2.81-1.05.59 1.52.21 2.63.1 2.88a4.2 4.2 0 011.12 2.92c0 4.18-2.55 5.11-4.97 5.38.39.34.74 1 .74 2.03v3.01c0 .29.18.62.74.52a11 11 0 00-3.49-21.46z"/></svg>
                  GitHub
                </button>
             </div>
          </form>

          {/* Footer Link */}
          <div className="mt-10 pt-6 border-t border-white/5 text-center">
            <p className="text-[13px] text-text-secondary opacity-60">
              Ainda não tem conta? <Link href="/signup" className="text-white font-bold hover:text-dm-blue transition-colors border-b border-transparent hover:border-dm-blue pb-0.5">Criar agora</Link>
            </p>
          </div>

        </div>
      </div>

      {/* Visual Area (Right) */}
      <div className="relative h-[50vh] lg:h-screen lg:col-span-7 bg-bg-base overflow-hidden flex flex-col justify-center px-12 md:px-24">
        
        {/* Background Art */}
        <div 
          className="absolute inset-0 z-0 bg-cover bg-center transition-transform duration-[8s] ease-out grayscale-[0.3] opacity-40 scale-110"
          style={{ backgroundImage: "url('/login-art.png')" }}
        ></div>

        {/* Grid Pattern Background */}
        <div 
          className="absolute inset-0 z-1 opacity-[0.35]" 
          style={{ 
            backgroundImage: `linear-gradient(#ffffff05 1px, transparent 1px), linear-gradient(90deg, #ffffff05 1px, transparent 1px)`,
            backgroundSize: '48px 48px'
          }}
        ></div>
        
        {/* Artistic Overlay / Gradients */}
        <div className="absolute inset-0 z-10 bg-gradient-to-t from-bg-base via-transparent to-transparent lg:bg-gradient-to-l lg:from-transparent lg:via-bg-base/20 lg:to-bg-base"></div>
        
        {/* Message Slider (Swapped Hierarchy) */}
        <div className="relative z-20 max-w-2xl">
           <div className="h-[400px] flex items-center relative">
             {messages.map((msg, index) => (
               <div 
                 key={index}
                 className={`absolute transition-all duration-[1500ms] ease-in-out transform ${
                   index === currentMessage 
                     ? 'opacity-100 translate-y-0 scale-100' 
                     : 'opacity-0 translate-y-16 scale-95'
                 }`}
               >
                 {/* Description (The large, main message now) */}
                 <h2 className="text-[42px] lg:text-[64px] font-headline font-bold text-text-primary leading-[1.05] tracking-[-0.04em] max-w-2xl">
                   {msg}
                 </h2>
                 
                 <div className="w-20 h-[2px] bg-white/10 mt-12 rounded-full overflow-hidden">
                    <div 
                      className={`h-full bg-dm-blue transition-all duration-[16000ms] linear ${index === currentMessage ? 'w-full' : 'w-0'}`}
                    ></div>
                 </div>
               </div>
             ))}
           </div>
        </div>

      </div>

    </div>
  );
}
