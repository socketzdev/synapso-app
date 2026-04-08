"use client";

import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const BrandIcons = {
  ClickUp: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z" fill="#FF2E5B"/>
      <path d="M7 11h10v2H7z" fill="#FF2E5B"/>
    </svg>
  ),
  GoogleDrive: () => (
    <svg width="20" height="20" viewBox="0 0 24 24">
      <path d="M7.71 3.5L1.15 15l3.43 6 6.55-11.5H23l-3.43-6H7.71z" fill="#0066DA"/>
      <path d="M1.15 15l3.43 6 6.55-11.5H4.58L1.15 15z" fill="#00A85D"/>
      <path d="M19.57 9L13.02 20.5h6.86L23 9h-3.43z" fill="#FFD042"/>
    </svg>
  ),
  GitHub: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>
    </svg>
  ),
  Gmail: () => (
    <svg width="20" height="20" viewBox="0 0 24 24">
      <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" fill="#EA4335"/>
    </svg>
  ),
  SharePoint: () => (
    <svg width="20" height="20" viewBox="0 0 24 24">
      <path d="M12.5 2L10 4.5l2.5 2.5L15 4.5 12.5 2zm-5 5L5 9.5 7.5 12 10 9.5 7.5 7zm10 0l-2.5 2.5 2.5 2.5 2.5-2.5L17.5 7zm-5 5L10 14.5l2.5 2.5 2.5-2.5L12.5 12zm-5 5L5 19.5 7.5 22 10 19.5 7.5 17zm10 0l-2.5 2.5 2.5 2.5 2.5-2.5L17.5 17z" fill="#0078D4"/>
    </svg>
  ),
  OneDrive: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path d="M17.5 19c-2.485 0-4.5-2.015-4.5-4.5s2.015-4.5 4.5-4.5c.21 0 .415.015.615.045C17.485 8.78 15.46 7.5 13.1 7.5c-3.185 0-5.83 2.37-6.265 5.435C5.035 13.065 3.5 14.595 3.5 16.5c0 1.935 1.565 3.5 3.5 3.5h10.5z" fill="#1E90FF"/>
    </svg>
  )
};

const FileIcons = {
  Folder: ({ color = "#FFD042" }) => (
    <div className="relative flex items-center justify-center p-0.5">
       <svg width="22" height="22" viewBox="0 0 24 24" fill={color}>
         <path d="M10 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z"/>
       </svg>
       <div className="absolute top-[8px] left-[4px] scale-[0.4]">
          <BrandIcons.GoogleDrive />
       </div>
    </div>
  ),
  PDF: () => (
    <div className="relative flex items-center justify-center p-0.5">
       <svg width="22" height="22" viewBox="0 0 24 24" fill="#5F6368">
         <path d="M20 2H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-8.5 7.5c0 .83-.67 1.5-1.5 1.5H9v2H7.5V7H10c.83 0 1.5.67 1.5 1.5v1zm5 2c0 .83-.67 1.5-1.5 1.5h-2.5V7H15c.83 0 1.5.67 1.5 1.5v3zm4-3.5h-3v1.5h2V11h-2v2H15V7h4v1.5zM15 8.5h-1v3h1v-3zm-5 0H9v1.5h1v-1.5z"/>
       </svg>
       <div className="absolute bottom-[2px] right-[-2px] scale-[0.4]">
          <BrandIcons.GoogleDrive />
       </div>
    </div>
  ),
  Video: () => (
    <div className="relative flex items-center justify-center p-0.5">
       <svg width="22" height="22" viewBox="0 0 24 24" fill="#5F6368">
         <path d="M18 3v2h-2V3H8v2H6V3H4v18h2v-2h2v2h8v-2h2v2h2V3h-2zM8 17H6v-2h2v2zm0-4H6v-2h2v2zm0-4H6V7h2v2zm10 8h-2v-2h2v2zm0-4h-2v-2h2v2zm0-4h-2V7h2v2z"/>
       </svg>
       <div className="absolute bottom-[2px] right-[-2px] scale-[0.4]">
          <BrandIcons.GoogleDrive />
       </div>
    </div>
  )
};

export default function SearchModal({ isOpen, onClose }: SearchModalProps) {
  const [searchValue, setSearchValue] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const performSearch = useCallback(async (query: string) => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const [tasksRes, dashboardsRes, modelsRes] = await Promise.all([
        supabase.from('tasks').select('id, prompt, created_at').ilike('prompt', `%${query}%`).eq('user_id', user.id).limit(4),
        supabase.from('dashboards').select('id, name, created_at').ilike('name', `%${query}%`).eq('user_id', user.id).limit(4),
        supabase.from('models').select('id, nome_arquivo, created_at').ilike('nome_arquivo', `%${query}%`).eq('user_id', user.id).limit(4)
      ]);

      const combinedResults: any[] = [];

      if (tasksRes.data) {
        tasksRes.data.forEach(t => combinedResults.push({
          id: t.id,
          name: t.prompt || 'Tarefa Sem Nome',
          path: 'Lojas',
          time: '9mo ago',
          type: 'folder',
          icon: <FileIcons.Folder />
        }));
      }

      if (dashboardsRes.data) {
        dashboardsRes.data.forEach(d => combinedResults.push({
          id: d.id,
          name: d.name,
          path: 'Servidores',
          time: '4mo ago',
          type: 'pdf',
          icon: <FileIcons.PDF />
        }));
      }

      if (modelsRes.data) {
        modelsRes.data.forEach(m => combinedResults.push({
          id: m.id,
          name: m.nome_arquivo,
          path: 'Backup\'s Importantes',
          time: '5mo ago',
          type: 'video',
          icon: <FileIcons.Video />
        }));
      }

      setResults(combinedResults);
    } catch (err) {
      console.error('Search error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (isOpen) performSearch(searchValue);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchValue, isOpen, performSearch]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      setSearchValue("");
      setResults([]);
    } else {
      document.body.style.overflow = 'unset';
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const platforms = [
    { name: 'Todos', active: true },
    { name: 'Synapso', icon: <BrandIcons.ClickUp /> },
    { name: 'GitHub', icon: <BrandIcons.GitHub /> },
    { name: 'Gmail', icon: <BrandIcons.Gmail /> },
    { name: 'Google Drive', icon: <BrandIcons.GoogleDrive /> },
    { name: 'SharePoint', icon: <BrandIcons.SharePoint /> },
    { name: 'Aplicativos', icon: <span className="material-symbols-outlined text-[20px] text-[#9CA3AF]">apps</span> },
  ];

  const categories = [
    { name: 'Tarefas', icon: 'check_circle' },
    { name: 'Documentos', icon: 'description' },
    { name: '# Canais', icon: 'tag' },
    { name: 'Mensagens', icon: 'chat_bubble' },
    { name: 'Agentes', icon: 'smart_toy' },
  ];

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[10vh]">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/30 backdrop-blur-[2px]"
        onClick={onClose}
      ></div>

      {/* Modal */}
      <div className="relative w-full max-w-[900px] bg-white rounded-[16px] shadow-[0_30px_60px_rgba(0,0,0,0.25)] flex flex-col overflow-hidden animate-in fade-in zoom-in duration-150">
        
        {/* Search Header */}
        <div className="p-6 pb-4 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="flex-1 flex items-center gap-4">
               <input 
                 autoFocus
                 type="text" 
                 placeholder="Pesquise, execute um comando ou faça uma pergunta..."
                 className="w-full text-[18px] text-[#1F2937] placeholder-[#9CA3AF] outline-none border-none bg-transparent"
                 value={searchValue}
                 onChange={(e) => setSearchValue(e.target.value)}
               />
               {loading && (
                 <div className="w-5 h-5 border-[2.5px] border-[#4F46E5] border-t-transparent rounded-full animate-spin"></div>
               )}
            </div>
            <button className="flex items-center gap-2 px-4 py-2 bg-white border border-[#E5E7EB] hover:bg-[#F9FAFB] rounded-xl transition-all group shadow-sm">
               <span className="text-[13px] font-bold text-[#4B5563]">Pergunte à IA</span>
               <span className="material-symbols-outlined text-[20px] font-black text-transparent bg-clip-text bg-gradient-to-tr from-[#3B82F6] via-[#A855F7] to-[#EC4899]">filter_tilt_shift</span>
            </button>
          </div>

          {/* Platform Tabs */}
          <div className="flex items-center gap-1 border-b border-[#F3F4F6]">
            {platforms.map((p, i) => (
              <button 
                key={i}
                className={`flex items-center gap-2 px-3 py-2 text-[14px] font-medium transition-all relative group ${
                  p.active ? 'text-[#111827]' : 'text-[#6B7280] hover:text-[#111827]'
                }`}
              >
                {p.icon}
                {p.name}
                {p.active && <div className="absolute bottom-[-1px] left-0 right-0 h-[2.5px] bg-[#111827] rounded-t-full"></div>}
              </button>
            ))}
          </div>

          {/* Category Pills */}
          <div className="flex items-center gap-2">
            {categories.map((c, i) => (
              <button key={i} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#E5E7EB] hover:bg-[#F3F4F6] transition-all group">
                <span className="material-symbols-outlined text-[18px] text-[#9CA3AF] group-hover:text-[#4B5563]">{c.icon}</span>
                <span className="text-[13px] text-[#4B5563]">{c.name}</span>
              </button>
            ))}
            <button className="w-8 h-8 flex items-center justify-center rounded-full border border-[#E5E7EB] hover:bg-[#F3F4F6] transition-all">
               <span className="material-symbols-outlined text-[20px] text-[#9CA3AF]">more_horiz</span>
            </button>
            <div className="flex-1"></div>
            <button className="material-symbols-outlined text-[22px] text-[#9CA3AF] hover:text-[#4B5563] transition-colors">filter_list</button>
          </div>
        </div>

        {/* Results Area */}
        <div className="flex-1 overflow-y-auto max-h-[55vh] px-3 pb-6 custom-scrollbar bg-white">
          <div className="px-4 py-2 flex items-center justify-between">
            <span className="text-[11px] font-extrabold text-[#9CA3AF] uppercase tracking-wider">Resultados</span>
            {results.length > 0 && (
              <div className="flex items-center gap-1.5 text-[13px] text-[#6B7280] cursor-pointer hover:text-[#111827] transition-colors">
                <span>Classificar por: <span className="font-semibold text-[#111827]">Relevância</span></span>
                <span className="material-symbols-outlined text-[18px]">expand_more</span>
              </div>
            )}
          </div>

          <div className="flex flex-col">
            {results.map((res) => (
              <div 
                key={res.id} 
                className="group flex items-center justify-between px-4 py-1.5 rounded-xl hover:bg-[#F3F4F6] transition-all cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 flex items-center justify-center">
                    {res.icon}
                  </div>
                  <div className="flex items-baseline gap-2 min-w-0">
                    <span className="text-[14px] font-bold text-[#111827] truncate uppercase tracking-tight">{res.name}</span>
                    <div className="flex items-center gap-1 text-[13px] truncate">
                      <span className="text-[#9CA3AF] font-normal lowercase">em</span>
                      <span className="font-medium text-[#6B7280]">{res.path}</span>
                    </div>
                    <span className="text-[12px] text-[#D1D5DB] shrink-0">• {res.time}</span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-all">
                  <button className="w-7 h-7 flex items-center justify-center text-[#9CA3AF] hover:text-[#4B5563] hover:bg-white rounded-lg shadow-sm border border-transparent hover:border-[#E5E7EB] transition-all"><span className="material-symbols-outlined text-[16px]">subdirectory_arrow_right</span></button>
                  <button className="w-7 h-7 flex items-center justify-center text-[#9CA3AF] hover:text-[#4B5563] hover:bg-white rounded-lg shadow-sm border border-transparent hover:border-[#E5E7EB] transition-all"><span className="material-symbols-outlined text-[16px]">link</span></button>
                  <button className="w-7 h-7 flex items-center justify-center text-[#9CA3AF] hover:text-[#4B5563] hover:bg-white rounded-lg shadow-sm border border-transparent hover:border-[#E5E7EB] transition-all"><span className="material-symbols-outlined text-[16px]">open_in_new</span></button>
                  <button className="w-7 h-7 flex items-center justify-center bg-[#111827] text-white rounded-lg shadow-md ml-1"><span className="material-symbols-outlined text-[18px]">keyboard_return</span></button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-[#F3F4F6] bg-[#FAFAFA] flex items-center justify-between text-[#9CA3AF]">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
               <span className="w-5 h-5 flex items-center justify-center bg-white border border-[#E5E7EB] rounded md text-[10px] font-bold shadow-sm text-[#4B5563]">{'<'}</span>
               <span className="w-5 h-5 flex items-center justify-center bg-white border border-[#E5E7EB] rounded md text-[10px] font-bold shadow-sm text-[#4B5563]">{'>'}</span>
            </div>
            <span className="text-[11px] font-medium">
              Digite <span className="h-5 px-1.5 inline-flex items-center justify-center bg-white border border-[#E5E7EB] rounded text-[#111827] font-bold shadow-sm">/</span> para visualizar os comandos disponíveis, pressione <span className="h-5 px-1.5 inline-flex items-center justify-center bg-white border border-[#E5E7EB] rounded text-[#111827] font-bold shadow-sm">tab</span> em um item selecionado para ver as ações adicionais
            </span>
          </div>
          <button className="flex items-center gap-1.5 text-[#9CA3AF] hover:text-[#4B5563] transition-colors group">
            <span className="material-symbols-outlined text-[18px]">settings</span>
            <span className="text-[12px] font-bold">Configurações</span>
          </button>
        </div>

        <style jsx>{`
          .custom-scrollbar::-webkit-scrollbar {
            width: 5px;
          }
          .custom-scrollbar::-webkit-scrollbar-track {
            background: transparent;
          }
          .custom-scrollbar::-webkit-scrollbar-thumb {
            background: #E5E7EB;
            border-radius: 20px;
          }
          .custom-scrollbar:hover::-webkit-scrollbar-thumb {
            background: #D1D5DB;
          }
        `}</style>
      </div>
    </div>
  );
}
