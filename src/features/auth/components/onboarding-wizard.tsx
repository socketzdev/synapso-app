"use client";

import React, { useState } from "react";
import { useMutation as useConvexMutation } from "convex/react";
import { useTRPC } from "@/trpc/client";
import { useAuth } from "@workos-inc/authkit-nextjs/components";
import { api } from "../../../../convex/_generated/api";
import { toast } from "sonner";
import Image from "next/image";
import {
  ArrowLeft, Loader2, Check, Briefcase, User, GraduationCap,
  Sparkles, Building2, Code2, Megaphone, BarChart3, HeartHandshake,
  Settings, Rocket, Palette, DollarSign, Headphones, Users, LayoutGrid
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { WORKSPACE_TYPES, MANAGE_TYPES } from "@/features/auth/lib/utils";

export interface OnboardingWizardProps {
  userFirstName?: string | null;
  userLastName?: string | null;
}

const WORKSPACE_CONFIG: Record<string, { icon: React.ReactNode; description: string; accent: string }> = {
  work:     { icon: <Briefcase className="size-5" />,       description: "Times, empresas e projetos profissionais",  accent: "#4285F4" },
  personal: { icon: <User className="size-5" />,            description: "Uso próprio e projetos individuais",        accent: "#34A853" },
  school:   { icon: <GraduationCap className="size-5" />,   description: "Estudos, pesquisa e projetos acadêmicos",  accent: "#FBBC05" },
};

const MANAGE_ICONS: Record<string, React.ReactNode> = {
  professional_services: <HeartHandshake className="size-3.5" />,
  hr_recruiting:         <Users className="size-3.5" />,
  personal_use:          <User className="size-3.5" />,
  operations:            <Settings className="size-3.5" />,
  startup:               <Rocket className="size-3.5" />,
  support:               <Headphones className="size-3.5" />,
  software_development:  <Code2 className="size-3.5" />,
  creative_design:       <Palette className="size-3.5" />,
  sales_crm:             <BarChart3 className="size-3.5" />,
  finance_accounting:    <DollarSign className="size-3.5" />,
  pmo:                   <LayoutGrid className="size-3.5" />,
  it:                    <Building2 className="size-3.5" />,
  marketing:             <Megaphone className="size-3.5" />,
  other:                 <Sparkles className="size-3.5" />,
};

export const OnboardingWizard = ({
  userFirstName,
  userLastName,
}: OnboardingWizardProps) => {
  const [step, setStep] = useState(1);
  const [workspaceType, setWorkspaceType] = useState<string | null>(null);
  const [manageType, setManageType] = useState<string | null>(null);
  const [workspaceName, setWorkspaceName] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const { refreshAuth } = useAuth();
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  const startOnboarding = useConvexMutation(api.onboarding.startOnboarding);
  const createOrganization = useMutation(
    trpc.organization.createOrganization.mutationOptions({
      onSuccess: async (organization) => {
        await queryClient.invalidateQueries();
        await startOnboarding({
          organizationId: organization.id,
          workspaceType: workspaceType || "unknown",
          manageType: manageType || "unknown",
        });
        await refreshAuth({ organizationId: organization.id });
        window.location.href = "/dashboard";
      },
      onError: (error) => {
        console.error("Failed to create workspace:", error);
        toast.error("Falha ao criar workspace. Tente novamente.");
        setIsLoading(false);
      },
    }),
  );

  const handleBack = () => setStep((p) => p - 1);
  const handleNext = () => setStep((p) => p + 1);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!workspaceName.trim()) return;
    setIsLoading(true);
    createOrganization.mutate({ name: workspaceName });
  };

  const totalSteps = 3;
  const progress = (step / totalSteps) * 100;

  return (
    <div
      className="relative flex flex-col min-h-screen overflow-hidden font-sans"
      style={{ background: "#0a0c10", color: "#e8eaed" }}
    >
      {/* Subtle radial background glow — DeepMind style */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% -10%, rgba(66,133,244,0.08) 0%, transparent 70%), radial-gradient(ellipse 60% 50% at 80% 100%, rgba(52,168,83,0.05) 0%, transparent 60%)",
        }}
      />

      {/* Fine dot grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.025]"
        style={{
          backgroundImage: "radial-gradient(circle, #fff 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />

      {/* ── Header ── */}
      <header className="relative z-10 flex items-center justify-between px-8 py-5 border-b border-white/[0.06]">
        <div className="flex items-center gap-2.5">
          <Image src="/logo.svg" alt="Synapso" width={22} height={22} className="opacity-90" />
          <span className="font-semibold text-base tracking-tight text-white/90">Synapso</span>
        </div>

        <div />

        <p className="text-sm text-white/40">
          Olá, <span className="text-white/65 font-medium">{userFirstName}</span>
        </p>
      </header>

      {/* ── Main Content ── */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 py-16">

        {/* STEP 1 */}
        {step === 1 && (
          <div className="animate-in fade-in slide-in-from-bottom-6 duration-500 w-full max-w-2xl mx-auto text-center">

            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-white mb-3">
              Como você vai utilizar o Synapso?
            </h1>
            <p className="text-white/45 text-base mb-12">
              Isso nos ajuda a personalizar seu espaço de trabalho desde o início.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {WORKSPACE_TYPES.map((type) => {
                const cfg = WORKSPACE_CONFIG[type.id];
                const isSelected = workspaceType === type.id;
                return (
                  <button
                    key={type.id}
                    onClick={() => {
                      setWorkspaceType(type.id);
                      setTimeout(() => setStep(2), 320);
                    }}
                    className={cn(
                      "group relative flex flex-col items-start gap-5 p-6 rounded-2xl border text-left transition-all duration-250 cursor-pointer",
                      isSelected
                        ? "border-[#4285F4]/50 bg-[#4285F4]/8 shadow-[0_0_0_1px_rgba(66,133,244,0.25)]"
                        : "border-white/8 bg-white/[0.03] hover:border-white/15 hover:bg-white/[0.06]"
                    )}
                  >
                    <div
                      className="size-11 rounded-xl flex items-center justify-center transition-all duration-250"
                      style={{
                        background: isSelected
                          ? `${cfg.accent}22`
                          : "rgba(255,255,255,0.06)",
                        color: isSelected ? cfg.accent : "rgba(255,255,255,0.5)",
                        border: isSelected ? `1px solid ${cfg.accent}33` : "1px solid rgba(255,255,255,0.1)",
                      }}
                    >
                      {cfg.icon}
                    </div>
                    <div>
                      <p className={cn("font-semibold text-base mb-1 transition-colors", isSelected ? "text-white" : "text-white/75")}>
                        {type.label}
                      </p>
                      <p className="text-white/35 text-sm leading-relaxed">{cfg.description}</p>
                    </div>
                    {isSelected && (
                      <div
                        className="absolute top-4 right-4 size-5 rounded-full flex items-center justify-center"
                        style={{ background: "#4285F4" }}
                      >
                        <Check className="size-3 text-white" strokeWidth={2.5} />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <div className="animate-in fade-in slide-in-from-bottom-6 duration-500 w-full max-w-3xl mx-auto text-center">

            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-white mb-3">
              O que você precisa gerenciar?
            </h1>
            <p className="text-white/45 text-base mb-12">
              Selecione a área principal. Você poderá adicionar mais depois.
            </p>

            <div className="flex flex-wrap justify-center gap-2.5">
              {MANAGE_TYPES.map((type) => {
                const isSelected = manageType === type.id;
                return (
                  <button
                    key={type.id}
                    onClick={() => setManageType(type.id)}
                    className={cn(
                      "flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border transition-all duration-200 cursor-pointer",
                      isSelected
                        ? "border-[#4285F4]/50 bg-[#4285F4]/10 text-[#8ab4f8] shadow-[0_0_0_1px_rgba(66,133,244,0.2)]"
                        : "border-white/8 bg-white/[0.03] text-white/50 hover:border-white/15 hover:text-white/80 hover:bg-white/[0.06]"
                    )}
                  >
                    <span className={isSelected ? "text-[#4285F4]" : "text-white/30"}>
                      {MANAGE_ICONS[type.id]}
                    </span>
                    {type.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 3 */}
        {step === 3 && (
          <div className="animate-in fade-in slide-in-from-bottom-6 duration-500 w-full max-w-lg mx-auto text-center">


            <h1 className="text-3xl sm:text-[2.25rem] font-semibold tracking-tight text-white mb-2 leading-tight">
              Nomeie seu workspace
            </h1>
            <p className="text-white/40 text-[0.95rem] mb-10 leading-relaxed">
              Use o nome da sua empresa, equipe ou projeto.
            </p>

            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="relative">
                {/* Glow layer */}
                <div
                  className="absolute -inset-px rounded-2xl transition-opacity duration-500 pointer-events-none"
                  style={{
                    opacity: workspaceName ? 1 : 0,
                    background: "linear-gradient(135deg, rgba(66,133,244,0.25) 0%, rgba(52,168,83,0.15) 100%)",
                    filter: "blur(8px)",
                  }}
                />
                <input
                  autoFocus
                  type="text"
                  placeholder="Ex: Acme Inc., Squad Alpha..."
                  value={workspaceName}
                  onChange={(e) => setWorkspaceName(e.target.value)}
                  disabled={isLoading}
                  className="relative w-full h-[3.5rem] rounded-xl px-5 text-[1.05rem] text-white placeholder:text-white/20 outline-none transition-all duration-300 text-center tracking-wide"
                  style={{
                    background: "rgba(255,255,255,0.04)",
                    border: workspaceName
                      ? "1px solid rgba(66,133,244,0.45)"
                      : "1px solid rgba(255,255,255,0.09)",
                    boxShadow: workspaceName
                      ? "0 0 0 3px rgba(66,133,244,0.09)"
                      : "none",
                    letterSpacing: "0.01em",
                  }}
                />
              </div>

              {workspaceName.trim() ? (
                <p className="text-[0.8rem] text-white/30 animate-in fade-in duration-300 pt-1">
                  Seu workspace será{" "}
                  <span style={{ color: "#8ab4f8" }} className="font-medium">
                    "{workspaceName}"
                  </span>
                </p>
              ) : (
                <p className="text-[0.8rem] text-white/15 pt-1">
                  Pode alterar depois nas configurações
                </p>
              )}
            </form>
          </div>
        )}

      </main>

      {/* ── Footer ── */}
      <footer className="relative z-10 flex flex-col gap-5 px-8 pb-8">
        {/* Progress */}
        <div className="w-full h-[1.5px] rounded-full bg-white/[0.06] overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700 ease-out"
            style={{
              width: `${progress}%`,
              background: "linear-gradient(90deg, #4285F4, #34A853)",
            }}
          />
        </div>

        <div className="flex items-center justify-between">
          <div>
            {step > 1 && (
              <button
                onClick={handleBack}
                disabled={isLoading}
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm text-white/40 hover:text-white/70 hover:bg-white/5 border border-transparent hover:border-white/8 transition-all duration-200"
              >
                <ArrowLeft className="size-3.5" />
                Voltar
              </button>
            )}
          </div>

          <span className="text-xs text-white/20 tabular-nums">{step} / {totalSteps}</span>

          <div>
            {step === 2 && (
              <button
                onClick={handleNext}
                disabled={!manageType}
                className={cn(
                  "flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-medium transition-all duration-200",
                  manageType
                    ? "bg-[#4285F4] text-white hover:bg-[#5a9cf5] shadow-md shadow-[#4285F4]/25"
                    : "bg-white/5 text-white/25 cursor-not-allowed border border-white/8"
                )}
              >
                Continuar
                <svg className="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            )}

            {step === 3 && (
              <button
                onClick={handleSubmit as any}
                disabled={isLoading || !workspaceName.trim()}
                className={cn(
                  "flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-medium transition-all duration-200",
                  workspaceName.trim() && !isLoading
                    ? "bg-[#4285F4] text-white hover:bg-[#5a9cf5] shadow-md shadow-[#4285F4]/25"
                    : "bg-white/5 text-white/25 cursor-not-allowed border border-white/8"
                )}
              >
                {isLoading ? (
                  <><Loader2 className="size-3.5 animate-spin" /> Criando...</>
                ) : (
                  <><Check className="size-3.5" strokeWidth={2.5} /> Criar Workspace</>
                )}
              </button>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
};
