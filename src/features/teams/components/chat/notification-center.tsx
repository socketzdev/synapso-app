"use client";

import React from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { 
  Popover, 
  PopoverContent, 
  PopoverTrigger 
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { 
  Bell, 
  MessageSquare, 
  AtSign, 
  CheckCircle2,
  Inbox,
  Clock
} from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

export function NotificationCenter() {
  const unreadCount = useQuery(api.teamChat.getUnreadNotificationsCount) ?? 0;
  const notifications = useQuery(api.teamChat.listNotifications, { limit: 10 });
  const markAllRead = useMutation(api.teamChat.markAllNotificationsRead);
  const markRead = useMutation(api.teamChat.markNotificationsRead);

  const handleMarkAllRead = async () => {
    await markAllRead();
  };

  const handleNotificationClick = async (id: any) => {
    await markRead({ ids: [id] });
    // TODO: Adicionar lógica para navegar até a mensagem se houver targetId
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button 
          variant="ghost" 
          size="icon" 
          className="relative size-9 hover:bg-white/5 transition-colors group"
        >
          <Bell className={cn(
            "size-[18px] transition-transform group-hover:scale-110",
            unreadCount > 0 ? "text-primary fill-primary/10" : "text-muted-foreground"
          )} />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-primary px-1 text-[9px] font-bold text-primary-foreground animate-in zoom-in-50">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent 
        className="w-80 p-0 bg-card border-white/10 shadow-2xl z-[100]" 
        align="end" 
        sideOffset={8}
      >
        {/* Header do Notification Center */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-white/5 bg-white/5">
          <div className="flex items-center gap-2">
            <Inbox className="size-4 text-primary" />
            <h3 className="text-xs font-bold uppercase tracking-wider">Atividade</h3>
          </div>
          {unreadCount > 0 && (
            <Button 
              variant="ghost" 
              size="sm" 
              className="h-7 text-[10px] font-bold text-muted-foreground hover:text-primary transition-colors"
              onClick={handleMarkAllRead}
            >
              Marcar tudo como lido
            </Button>
          )}
        </div>

        {/* Lista de Notificações */}
        <div className="max-h-[360px] overflow-y-auto">
          {notifications && notifications.length > 0 ? (
            <div className="flex flex-col">
              {notifications.map((notif) => (
                <button
                  key={notif._id}
                  onClick={() => handleNotificationClick(notif._id)}
                  className="flex items-start gap-3 p-4 hover:bg-white/[0.04] transition-all border-b border-white/5 group text-left"
                >
                  <div className={cn(
                    "size-8 rounded-lg flex items-center justify-center shrink-0 transition-colors",
                    notif.type === "mention" ? "bg-primary/10 text-primary group-hover:bg-primary/20" : 
                    notif.type === "reply" ? "bg-sky-500/10 text-sky-500 group-hover:bg-sky-500/20" : 
                    "bg-muted/10 text-muted-foreground"
                  )}>
                    {notif.type === "mention" ? <AtSign className="size-4" /> : 
                     notif.type === "reply" ? <MessageSquare className="size-4" /> : 
                     <Bell className="size-4" />}
                  </div>
                  <div className="flex-1 space-y-1 overflow-hidden">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-foreground group-hover:text-primary transition-colors truncate">
                        {notif.type === "mention" ? "Mencionou você" : "Nova resposta"}
                      </span>
                      <span className="text-[9px] text-muted-foreground flex items-center gap-1 shrink-0">
                        <Clock className="size-2.5" />
                        {format(notif.createdAt, "HH:mm", { locale: ptBR })}
                      </span>
                    </div>
                    <p className="text-[12px] text-muted-foreground line-clamp-2 leading-tight">
                      {notif.issuerId.slice(0, 8)} enviou uma mensagem para você em um canal.
                    </p>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 px-6 text-center space-y-3">
              <div className="size-12 rounded-full bg-white/5 flex items-center justify-center">
                <CheckCircle2 className="size-6 text-muted-foreground opacity-20" />
              </div>
              <div className="space-y-1">
                <p className="text-xs font-bold text-foreground/80">Você está em dia!</p>
                <p className="text-[11px] text-muted-foreground">Nenhuma atividade recente encontrada.</p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-2 border-t border-white/5 bg-white/[0.02]">
          <Button variant="ghost" className="w-full h-8 text-[11px] font-bold text-muted-foreground">
            Ver todas as notificações
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
