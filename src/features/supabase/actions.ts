"use server";

import { supabase } from "@/lib/supabase";

export type SupabaseAgent = {
  id?: string;
  convex_id: string;
  name: string;
  description?: string;
  organization_id: string;
  owner_id: string;
  thread_id: string;
  instructions?: string;
  avatar?: string;
  is_active?: boolean;
  tools?: string[];
  created_at?: string;
};

export async function saveAgentToSupabase(agentData: SupabaseAgent) {
  try {
    const { data, error } = await supabase
      .from("agents")
      .insert([
        {
          convex_id: agentData.convex_id,
          name: agentData.name,
          description: agentData.description,
          organization_id: agentData.organization_id,
          owner_id: agentData.owner_id,
          thread_id: agentData.thread_id,
          instructions: agentData.instructions,
          avatar: agentData.avatar,
          is_active: agentData.is_active ?? true,
          tools: agentData.tools ?? [],
        },
      ])
      .select()
      .single();

    if (error) throw error;
    return { success: true, data };
  } catch (error) {
    console.error("Supabase Save Error:", error);
    return { success: false, error: (error as any).message, rawError: error };
  }
}

export async function getSupabaseAgents(orgId: string) {
  try {
    const { data, error } = await supabase
      .from("agents")
      .select("*")
      .eq("organization_id", orgId)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return { success: true, data };
  } catch (error) {
    console.error("Supabase Fetch Error:", error);
    return { success: false, error: (error as Error).message };
  }
}
