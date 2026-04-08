"use client";

import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';

export default function Navbar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Hide Navbar on Auth Pages
  const isAuthPage = pathname === '/login' || pathname === '/signup';
  if (isAuthPage) return null;

  return (
    <>
      <nav className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-500 ${
        scrolled ? 'bg-bg-base/80 backdrop-blur-2xl py-4 border-b border-white/5' : 'bg-transparent py-6'
      }`}>
        <div className="max-w-[1600px] mx-auto px-8 md:px-12 flex items-center justify-between">
          
          {/* Logo */}
          <Link href="/" className="text-2xl font-headline font-bold tracking-tighter text-text-primary hover:opacity-70 transition-opacity">
            Synapso
          </Link>

          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center gap-10">
            <Link href="/about" className="text-[13px] font-bold tracking-widest text-text-primary hover:text-dm-blue transition-colors uppercase">
              Sobre
            </Link>
            <Link href="/features" className="text-[13px] font-bold tracking-widest text-text-primary hover:text-dm-blue transition-colors uppercase">
              Recursos
            </Link>
            <Link href="/solutions" className="text-[13px] font-bold tracking-widest text-text-primary hover:text-dm-blue transition-colors uppercase">
              Soluções
            </Link>
            <Link href="/pricing" className="text-[13px] font-bold tracking-widest text-text-primary hover:text-dm-blue transition-colors uppercase">
              Preços
            </Link>
          </div>

          {/* Right Nav */}
          <div className="flex items-center gap-6">
            <Link href="/login" className="hidden md:block text-[14px] font-bold text-text-secondary hover:text-text-primary transition-all">
              Entrar
            </Link>
            <Link 
              href="/signup" 
              className="hidden sm:flex items-center gap-2 bg-white text-black px-6 py-2.5 rounded-full text-[14px] font-bold hover:scale-105 active:scale-95 transition-all shadow-[0_0_20px_rgba(255,255,255,0.1)]"
            >
              Começar agora
              <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
            </Link>

            {/* Mobile Toggle */}
            <button 
              onClick={() => setIsOpen(!isOpen)}
              className="lg:hidden w-10 h-10 flex items-center justify-center text-text-primary"
            >
              <span className="material-symbols-outlined text-[32px]">
                {isOpen ? 'close' : 'menu'}
              </span>
            </button>
          </div>

        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      <div className={`fixed inset-0 z-[90] bg-bg-base/95 backdrop-blur-3xl transition-all duration-700 lg:hidden ${
        isOpen ? 'opacity-100 pointer-events-auto translate-y-0' : 'opacity-0 pointer-events-none -translate-y-10'
      }`}>
        <div className="flex flex-col items-center justify-center h-full space-y-10 p-8">
           {[
             { label: 'Sobre', href: 'about' },
             { label: 'Recursos', href: 'features' },
             { label: 'Soluções', href: 'solutions' },
             { label: 'Preços', href: 'pricing' }
           ].map((item) => (
             <Link 
               key={item.label} 
               href={`/${item.href}`}
               onClick={() => setIsOpen(false)}
               className="text-4xl font-headline font-bold text-text-primary hover:text-dm-blue transition-colors"
             >
               {item.label}
             </Link>
           ))}
           <div className="w-full h-px bg-white/10 max-w-xs"></div>
           <div className="flex flex-col items-center gap-6 w-full max-w-xs">
              <Link 
                href="/login" 
                onClick={() => setIsOpen(false)}
                className="text-xl font-bold text-text-secondary"
              >
                Entrar
              </Link>
              <Link 
                href="/signup" 
                onClick={() => setIsOpen(false)}
                className="w-full py-4 bg-white text-black rounded-full text-center font-bold text-lg"
              >
                Começar agora
              </Link>
           </div>
        </div>
      </div>
    </>
  );
}
