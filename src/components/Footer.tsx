"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Footer() {
  const pathname = usePathname();
  
  // Hide Footer on Auth Pages
  const isAuthPage = pathname === '/login' || pathname === '/signup';
  if (isAuthPage) return null;
  const sections = [
    {
      title: "Produto",
      links: [
        { label: "Visão Geral", href: "/" },
        { label: "Recursos", href: "/features" },
        { label: "Soluções", href: "/solutions" },
        { label: "Preços", href: "/pricing" }
      ]
    },
    {
      title: "Pesquisa",
      links: [
        { label: "IA & Produtividade", href: "/research/productivity" },
        { label: "Ética & Segurança", href: "/research/safety" },
        { label: "Estudos de Caso", href: "/research/cases" },
        { label: "Base de Dados", href: "/research/database" }
      ]
    },
    {
      title: "Empresa",
      links: [
        { label: "Sobre Nós", href: "/about" },
        { label: "Carreiras", href: "/careers" },
        { label: "Imprensa", href: "/press" },
        { label: "Contato", href: "/contact" }
      ]
    },
    {
      title: "Legal",
      links: [
        { label: "Privacidade", href: "/privacy" },
        { label: "Termos", href: "/terms" },
        { label: "Cookies", href: "/cookies" }
      ]
    }
  ];

  return (
    <footer className="bg-bg-base pt-32 pb-20 border-t border-border-subtle overflow-hidden relative">
      <div className="max-w-[1600px] mx-auto px-8 md:px-12 relative z-10">
        
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-y-16 gap-x-8 mb-24">
          
          {/* Logo & Slogan Column */}
          <div className="col-span-2 lg:col-span-1">
             <div className="text-2xl font-headline font-bold tracking-tighter text-text-primary mb-6">
                Synapso
             </div>
             <p className="text-[14px] text-text-secondary leading-relaxed max-w-[200px]">
                Construindo a interface para o próximo século de inteligência coletiva.
             </p>
          </div>

          {/* Links Columns */}
          {sections.map((section, idx) => (
             <div key={idx} className="flex flex-col space-y-6">
                <h4 className="text-[12px] font-bold tracking-[0.15em] uppercase text-text-primary">
                  {section.title}
                </h4>
                <ul className="space-y-4">
                  {section.links.map((link, lIdx) => (
                    <li key={lIdx}>
                      <Link 
                        href={link.href}
                        className="text-[14px] text-text-secondary hover:text-text-primary transition-colors duration-300"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
             </div>
          ))}

        </div>

        {/* Global Bottom Bar */}
        <div className="flex flex-col md:flex-row justify-between items-center border-t border-border-subtle pt-12 gap-8 text-[13px] font-medium text-text-secondary">
          
          <div className="flex items-center gap-8">
            <span className="flex items-center gap-2 hover:text-text-primary cursor-pointer transition-colors">
              <span className="material-symbols-outlined text-[18px]">language</span>
              Português (Brasil)
            </span>
            <div className="flex items-center gap-6">
               <a href="#" className="hover:text-text-primary transition-colors">Twitter (X)</a>
               <a href="#" className="hover:text-text-primary transition-colors">LinkedIn</a>
               <a href="#" className="hover:text-text-primary transition-colors">GitHub</a>
            </div>
          </div>

          <div className="opacity-40">
             © 2026 Synapso Labs. Todos os direitos reservados.
          </div>

        </div>

      </div>
    </footer>
  );
}
