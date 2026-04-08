"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

export default function SignupPage() {
  const router = useRouter();
  const [currentMessage, setCurrentMessage] = useState(0);
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [isFinalizing, setIsFinalizing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Step 1: Account
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Step 2: Profile
  const [role, setRole] = useState('');
  const [useCase, setUseCase] = useState('');

  // Step 3: Scope
  const [teamSize, setTeamSize] = useState('');
  const [workflow, setWorkflow] = useState('');

  // Step 4: Workspace
  const [workspaceName, setWorkspaceName] = useState('');
  const [importData, setImportData] = useState<boolean | null>(null);

  const messages = [
    "Centralize suas tarefas, documentos e insights em um único sistema neural.",
    "Potencialize sua produtividade com a orquestração inteligente da Synapso.",
    "Construa projetos complexos com a clareza e a velocidade da próxima geração.",
    "Sua equipe em total sintonia, eliminando o caos e focando no que importa."
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentMessage((prev) => (prev + 1) % messages.length);
    }, 16000);
    return () => clearInterval(timer);
  }, []);

  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !email || !password) {
      setError("Preencha todos os campos da conta.");
      return;
    }
    setError(null);
    setStep(2);
  };

  const finalizeRegistration = async () => {
    if (!workspaceName || importData === null) {
      setError("Dê um nome à sua workspace e escolha se quer importar dados.");
      return;
    }
    
    setLoading(true);
    setIsFinalizing(true); // Trigger loading screen
    setError(null);

    const { error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          role,
          use_case: useCase,
          team_size: teamSize,
          workflow,
          workspace_name: workspaceName,
          import_data: importData,
        },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (signUpError) {
      setError(signUpError.message);
      setIsFinalizing(false);
      setLoading(false);
    } else {
      // Simulate real setup/syncing time for effect
      setTimeout(() => {
        router.push('/dashboard');
      }, 3500);
    }
  };

  // --- UI Renders ---

  // Loading Screen (Logo Synapso)
  if (isFinalizing) {
    return (
      <div className="min-h-screen bg-bg-base flex flex-col items-center justify-center relative overflow-hidden">
        {/* Ambient Glow */}
        <div className="absolute inset-0 z-0">
           <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-dm-blue/20 rounded-full blur-[100px] animate-pulse"></div>
        </div>
        
        <div className="relative z-10 flex flex-col items-center animate-fade-in">
           <div className="mb-8 relative">
              <div className="text-4xl font-headline font-bold tracking-tighter text-white animate-pulse">
                Synapso
              </div>
              <div className="absolute -inset-4 bg-dm-blue/10 blur-xl rounded-full"></div>
           </div>
           
           <div className="flex gap-1.5 mb-6">
              <div className="w-1.5 h-1.5 rounded-full bg-dm-blue animate-bounce [animation-delay:-0.3s]"></div>
              <div className="w-1.5 h-1.5 rounded-full bg-dm-blue animate-bounce [animation-delay:-0.15s]"></div>
              <div className="w-1.5 h-1.5 rounded-full bg-dm-blue animate-bounce"></div>
           </div>
           
           <p className="text-[12px] uppercase tracking-[0.25em] font-black text-text-secondary animate-fade-in">
             Sincronizando Ambiente Neural...
           </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-base flex flex-col lg:grid lg:grid-cols-12 overflow-hidden selection:bg-dm-blue/30 relative">
      
      {/* Background Ambient Effects */}
      <div className="absolute inset-0 z-0 pointer-events-none opacity-40">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-dm-blue/20 rounded-full blur-[120px] animate-pulse"></div>
        <div className="absolute bottom-[-10%] right-[10%] w-[30%] h-[30%] bg-purple-500/10 rounded-full blur-[100px]"></div>
        <div className="absolute inset-0 opacity-[0.03] mix-blend-overlay bg-[url('https://grainy-gradients.vercel.app/noise.svg')]"></div>
      </div>

      {/* Form Area (Left) */}
      <div className="flex flex-col items-center justify-center px-6 py-12 lg:py-0 lg:col-span-5 bg-bg-base/80 backdrop-blur-md z-20 border-r border-white/5 relative">
        
        {/* Header / Brand */}
        <div className="absolute top-10 left-10 flex items-center gap-4">
           <Link href="/" className="text-xl font-headline font-bold tracking-tighter text-text-primary hover:opacity-70 transition-opacity">Synapso</Link>
           <div className="h-4 w-[1px] bg-white/10"></div>
           <div className="flex gap-1.5 items-center">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className={`h-1.5 transition-all duration-500 rounded-full ${step >= i ? 'bg-dm-blue w-6' : 'bg-white/10 w-4'}`}></div>
              ))}
           </div>
        </div>

        <div className="w-full max-w-[380px]">
          
          {/* STEP 1: ACCOUNT */}
          {step === 1 && (
            <div className="animate-fade-in-up">
              <h1 className="text-[32px] font-headline font-medium text-text-primary mb-2">Criar conta.</h1>
              <p className="text-[14px] text-text-secondary opacity-60 mb-8">Comece sua jornada inteligente.</p>
              
              <form className="space-y-4" onSubmit={handleCreateAccount}>
                 <div className="space-y-1">
                    <label className="text-[10px] font-bold tracking-widest uppercase text-text-secondary/50 ml-1">Seu Nome</label>
                    <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} required placeholder="Ex: Silvio Soares" className="w-full h-11 bg-white/[0.02] border border-white/10 rounded-xl px-4 text-text-primary placeholder:text-text-secondary/20 focus:border-dm-blue/50 outline-none transition-all text-sm"/>
                 </div>
                 <div className="space-y-1">
                    <label className="text-[10px] font-bold tracking-widest uppercase text-text-secondary/50 ml-1">E-mail Corporativo</label>
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="email@synapso.com" className="w-full h-11 bg-white/[0.02] border border-white/10 rounded-xl px-4 text-text-primary placeholder:text-text-secondary/20 focus:border-dm-blue/50 outline-none transition-all text-sm"/>
                 </div>
                 <div className="space-y-1">
                    <label className="text-[10px] font-bold tracking-widest uppercase text-text-secondary/50 ml-1">Senha</label>
                    <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="••••••••" className="w-full h-11 bg-white/[0.02] border border-white/10 rounded-xl px-4 text-text-primary placeholder:text-text-secondary/20 focus:border-dm-blue/50 outline-none transition-all text-sm"/>
                 </div>
                 <button type="submit" className="w-full h-11 bg-white text-black font-bold rounded-xl hover:bg-dm-blue hover:text-white transition-all shadow-xl mt-4">Próximo</button>
              </form>
            </div>
          )}

          {/* STEP 2: PROFILE */}
          {step === 2 && (
            <div className="animate-fade-in-up">
              <h1 className="text-[28px] font-headline font-medium text-text-primary mb-2 leading-tight">Como planeja usar <br/>o Synapso?</h1>
              <p className="text-[13px] text-text-secondary opacity-60 mb-6">Ajuda a personalizar suas ferramentas.</p>
              
              <div className="space-y-6">
                 <div className="space-y-3">
                   <div className="grid grid-cols-1 gap-2">
                      {[
                        { id: 'projects', label: 'Gerenciar Projetos', icon: 'account_tree' },
                        { id: 'crm', label: 'CRM (Vendas)', icon: 'leaderboard' },
                        { id: 'marketing', label: 'Marketing', icon: 'campaign' },
                        { id: 'dev', label: 'Desenvolvimento (Dev)', icon: 'terminal' },
                        { id: 'personal', label: 'Uso Pessoal / Tarefas', icon: 'person' }
                      ].map((item) => (
                        <button 
                          key={item.id}
                          onClick={() => setUseCase(item.id)}
                          className={`h-11 px-4 border rounded-xl flex items-center gap-3 transition-all text-[13px] font-bold ${useCase === item.id ? 'bg-dm-blue/10 border-dm-blue text-white' : 'bg-white/[0.02] border-white/10 text-text-secondary'}`}
                        >
                          <span className="material-symbols-outlined text-[18px] opacity-40">{item.icon}</span>
                          {item.label}
                        </button>
                      ))}
                   </div>
                 </div>

                 <div className="space-y-4 pt-2">
                    <label className="text-[10px] font-bold tracking-widest uppercase text-text-secondary/50 ml-1">Seu Cargo / Função</label>
                    <select 
                      value={role} 
                      onChange={(e) => setRole(e.target.value)} 
                      className="w-full h-11 bg-bg-base border border-white/10 rounded-xl px-4 text-text-primary outline-none focus:border-dm-blue/50 text-[13px] appearance-none"
                    >
                       <option value="">Selecione seu cargo...</option>
                       <option value="student">Estudante</option>
                       <option value="dev">Desenvolvedor</option>
                       <option value="pm">Gerente de Projeto</option>
                       <option value="ceo">CEO / Fundador</option>
                       <option value="marketing">Marketing</option>
                       <option value="other">Outro</option>
                    </select>
                 </div>

                 <div className="flex gap-3">
                    <button onClick={() => setStep(1)} className="flex-1 h-11 border border-white/10 rounded-xl font-bold text-text-secondary hover:text-white transition-colors">Voltar</button>
                    <button disabled={!useCase || !role} onClick={() => setStep(3)} className="flex-[2] h-11 bg-white text-black font-bold rounded-xl hover:bg-dm-blue hover:text-white transition-all disabled:opacity-50">Próximo</button>
                 </div>
              </div>
            </div>
          )}

          {/* STEP 3: SCOPE */}
          {step === 3 && (
            <div className="animate-fade-in-up">
              <h1 className="text-[28px] font-headline font-medium text-text-primary mb-2 leading-tight">Configurando seu <br/>fluxo de trabalho.</h1>
              <p className="text-[13px] text-text-secondary opacity-60 mb-8">Escopo e dinâmica da equipe.</p>
              
              <div className="space-y-6">
                 <div className="space-y-3">
                    <label className="text-[10px] font-bold tracking-widest uppercase text-text-secondary/50 ml-1">Quantas pessoas com você?</label>
                    <div className="grid grid-cols-2 gap-2">
                       {['Só você', '2–10 pessoas', '10–50', '50+'].map((size) => (
                         <button key={size} onClick={() => setTeamSize(size)} className={`h-11 rounded-xl border text-[12px] font-bold transition-all ${teamSize === size ? 'bg-dm-blue/10 border-dm-blue text-white' : 'bg-white/[0.02] border-white/10 text-text-secondary'}`}>{size}</button>
                       ))}
                    </div>
                 </div>

                 <div className="space-y-3 pt-2">
                    <label className="text-[10px] font-bold tracking-widest uppercase text-text-secondary/50 ml-1">No que está trabalhando agora?</label>
                    <div className="grid grid-cols-1 gap-2">
                       {[
                         { id: 'plan', label: 'Planejamento de Projetos' },
                         { id: 'sales', label: 'Pipeline de Vendas' },
                         { id: 'tasks', label: 'Tarefas Diárias' },
                         { id: 'roadmap', label: 'Roadmap de Produto' }
                       ].map((w) => (
                         <button key={w.id} onClick={() => setWorkflow(w.id)} className={`h-11 px-4 border rounded-xl text-left text-[12px] font-bold transition-all ${workflow === w.id ? 'bg-dm-blue/10 border-dm-blue text-white px-6' : 'bg-white/[0.02] border-white/10 text-text-secondary'}`}>{w.label}</button>
                       ))}
                    </div>
                 </div>

                 <div className="flex gap-3 mt-4">
                    <button onClick={() => setStep(2)} className="flex-1 h-11 border border-white/10 rounded-xl font-bold text-text-secondary hover:text-white transition-colors">Voltar</button>
                    <button disabled={!teamSize || !workflow} onClick={() => setStep(4)} className="flex-[2] h-11 bg-white text-black font-bold rounded-xl hover:bg-dm-blue hover:text-white transition-all disabled:opacity-50">Próximo</button>
                 </div>
              </div>
            </div>
          )}

          {/* STEP 4: WORKSPACE & IMPORT */}
          {step === 4 && (
            <div className="animate-fade-in-up">
              <h1 className="text-[28px] font-headline font-medium text-text-primary mb-2 leading-tight">Últimos detalhes.</h1>
              <p className="text-[13px] text-text-secondary opacity-60 mb-8">Batize sua nova workspace.</p>
              
              <div className="space-y-8">
                 <div className="space-y-2">
                    <label className="text-[10px] font-bold tracking-widest uppercase text-text-secondary/50 ml-1">Nome da Workspace / Equipe</label>
                    <input type="text" value={workspaceName} onChange={(e) => setWorkspaceName(e.target.value)} placeholder="Ex: Synapso HQ" className="w-full h-11 bg-white/[0.02] border border-white/10 rounded-xl px-4 text-text-primary outline-none focus:border-dm-blue/50 text-[13px]"/>
                 </div>

                 <div className="space-y-3">
                    <label className="text-[10px] font-bold tracking-widest uppercase text-text-secondary/50 ml-1">Quer importar dados existentes?</label>
                    <div className="grid grid-cols-2 gap-3">
                       <button onClick={() => setImportData(true)} className={`h-24 rounded-2xl border flex flex-col items-center justify-center gap-2 transition-all ${importData === true ? 'bg-dm-blue/10 border-dm-blue text-white ring-4 ring-dm-blue/5' : 'bg-white/[0.02] border-white/10 text-text-secondary'}`}>
                          <span className="material-symbols-outlined">upload_file</span>
                          <span className="text-[11px] font-bold">Sim, importar</span>
                       </button>
                       <button onClick={() => setImportData(false)} className={`h-24 rounded-2xl border flex flex-col items-center justify-center gap-2 transition-all ${importData === false ? 'bg-dm-blue/10 border-dm-blue text-white ring-4 ring-dm-blue/5' : 'bg-white/[0.02] border-white/10 text-text-secondary'}`}>
                          <span className="material-symbols-outlined">add_circle</span>
                          <span className="text-[11px] font-bold">Não, do zero</span>
                       </button>
                    </div>
                 </div>

                 {error && <p className="text-red-500 text-[11px] font-bold text-center">{error}</p>}

                 <div className="flex gap-3">
                    <button onClick={() => setStep(3)} className="flex-1 h-11 border border-white/10 rounded-xl font-bold text-text-secondary hover:text-white transition-colors">Voltar</button>
                    <button disabled={!workspaceName || importData === null || loading} onClick={finalizeRegistration} className="flex-[2] h-11 bg-white text-black font-bold rounded-xl hover:bg-dm-blue hover:text-white transition-all disabled:opacity-50">Finalizar e Criar</button>
                 </div>
              </div>
            </div>
          )}

        </div>
      </div>

      {/* Visual Area (Right) */}
      <div className="relative h-[50vh] lg:h-screen lg:col-span-7 bg-bg-base overflow-hidden flex flex-col justify-center px-12 md:px-24">
        <div className="absolute inset-0 z-0 bg-cover bg-center opacity-40 grayscale-[0.3]" style={{ backgroundImage: "url('/login-art.png')" }}></div>
        <div className="absolute inset-0 z-1 opacity-[0.35]" style={{ backgroundImage: `linear-gradient(#ffffff05 1px, transparent 1px), linear-gradient(90deg, #ffffff05 1px, transparent 1px)`, backgroundSize: '48px 48px' }}></div>
        <div className="absolute inset-0 z-10 bg-gradient-to-t from-bg-base via-transparent to-transparent lg:bg-gradient-to-l lg:from-transparent lg:via-bg-base/20 lg:to-bg-base"></div>
        
         <div className="relative z-20 max-w-2xl">
           <div className="h-[400px] flex items-center relative">
             {messages.map((msg, index) => (
               <div key={index} className={`absolute transition-all duration-[1500ms] ease-in-out transform ${index === currentMessage ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-16 scale-95'}`}>
                 <h2 className="text-[42px] lg:text-[64px] font-headline font-bold text-text-primary leading-[1.05] tracking-[-0.04em] max-w-2xl">{msg}</h2>
                 <div className="w-20 h-[2px] bg-white/10 mt-12 rounded-full overflow-hidden">
                    <div className={`h-full bg-dm-blue transition-all duration-[16000ms] linear ${index === currentMessage ? 'w-full' : 'w-0'}`}></div>
                 </div>
               </div>
             ))}
           </div>
        </div>
      </div>

    </div>
  );
}
