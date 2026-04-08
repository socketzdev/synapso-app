"use client";

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

interface DashboardItem {
  id: string;
  name: string;
  location: string;
  dateViewed: string;
  dateUpdated: string;
  owner: string;
  sharing: 'private' | 'public' | 'team';
}

export default function DashboardTable({ onSelect }: { onSelect: (id: string | null) => void }) {
  const [dashboards, setDashboards] = useState<DashboardItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchDashboards() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('dashboards')
        .select('*')
        .order('updated_at', { ascending: false });

      if (data) {
        const formattedData = data.map(d => ({
          id: d.id,
          name: d.name,
          location: 'Synapso Workspace',
          dateViewed: new Date(d.updated_at).toLocaleDateString(),
          dateUpdated: new Date(d.updated_at).toLocaleDateString(),
          owner: user.user_metadata?.full_name || user.email?.split('@')[0] || 'User',
          sharing: d.sharing as any
        }));
        setDashboards(formattedData);
      }
      setLoading(false);
    }

    fetchDashboards();
  }, []);

  if (loading) {
     return (
        <div className="w-full h-40 flex items-center justify-center">
           <div className="animate-spin w-6 h-6 border-2 border-[#4F46E5] border-t-transparent rounded-full"></div>
        </div>
     );
  }

  return (
    <div className="w-full bg-white animate-fade-in mt-2 font-sans text-[#1F2937]">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b border-[#F3F4F6] text-[11px] font-bold text-[#9CA3AF] h-11 uppercase tracking-tight">
               <th className="text-left py-4 px-4 font-bold w-[35%]">Name</th>
               <th className="text-left py-4 px-2 font-bold w-[20%]">Workspace Location</th>
               <th className="text-left py-4 px-2 font-bold">Date viewed</th>
               <th className="text-left py-4 px-2 font-bold">Date updated</th>
               <th className="text-center py-4 px-2 font-bold">Owner</th>
               <th className="text-center py-4 px-2 font-bold">Sharing</th>
               <th className="text-right py-4 px-4 font-bold">
                  <button className="hover:text-[#4F46E5] transition-colors">
                     <span className="material-symbols-outlined text-[18px]">add</span>
                  </button>
               </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F3F4F6]">
            {dashboards.map((dash) => (
              <tr 
                key={dash.id} 
                onClick={() => onSelect(dash.id)}
                className="group hover:bg-[#F9FAFB] transition-all cursor-pointer text-[13px] font-medium text-[#4B5563]"
              >
                 <td className="py-4 px-4">
                    <div className="flex items-center gap-3">
                       <div className="w-6 h-6 rounded bg-[#EDE9FE] flex items-center justify-center">
                          <span className="material-symbols-outlined text-[16px] text-[#7C3AED]">dashboard</span>
                       </div>
                       <span className="group-hover:text-[#4F46E5] transition-colors font-bold text-[#1F2937]">{dash.name}</span>
                       <span className="material-symbols-outlined text-[14px] text-[#D1D5DB] opacity-0 group-hover:opacity-100 transition-opacity">lock</span>
                    </div>
                 </td>
                 <td className="py-4 px-2 text-[#9CA3AF] font-medium tracking-tight">{dash.location}</td>
                 <td className="py-4 px-2 text-[#9CA3AF] font-medium">{dash.dateViewed}</td>
                 <td className="py-4 px-2 text-[#9CA3AF] font-medium">{dash.dateUpdated}</td>
                 <td className="py-4 px-2">
                    <div className="flex justify-center">
                       <div className="w-6 h-6 rounded-full bg-[#7C3AED] flex items-center justify-center text-[9px] font-black text-white border-2 border-white shadow-sm uppercase">
                          {dash.owner.charAt(0)}
                       </div>
                    </div>
                 </td>
                 <td className="py-4 px-2">
                    <div className="flex justify-center">
                       <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#F3F4F6] text-[10px] font-bold text-[#6B7280]">
                          <span className="material-symbols-outlined text-[12px]">
                            {dash.sharing === 'private' ? 'lock' : dash.sharing === 'public' ? 'public' : 'group'}
                          </span>
                          <span className="capitalize">{dash.sharing}</span>
                       </div>
                    </div>
                 </td>
                 <td className="py-4 px-4 text-right">
                    <button className="opacity-0 group-hover:opacity-100 transition-opacity text-[#9CA3AF] hover:text-[#4F46E5]">
                       <span className="material-symbols-outlined text-[18px]">more_horiz</span>
                    </button>
                 </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      {/* Empty State Helper (If no dashboards) */}
      {dashboards.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
           <div className="w-16 h-16 bg-[#F9FAFB] rounded-full flex items-center justify-center mb-4">
              <span className="material-symbols-outlined text-[32px] text-[#D1D5DB]">dashboard_customize</span>
           </div>
           <h3 className="text-[16px] font-bold text-[#1F2937] mb-2">No dashboards yet</h3>
           <p className="text-[13px] text-[#9CA3AF] max-w-[300px]">Create your first dashboard to start tracking your data.</p>
        </div>
      )}
    </div>
  );
}
