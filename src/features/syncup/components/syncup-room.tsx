"use client";

import "@livekit/components-styles";
import {
  LiveKitRoom,
  RoomAudioRenderer,
  useTracks,
  useLocalParticipant,
  ParticipantTile,
  useMediaDevices,
  useChat,
} from "@livekit/components-react";
import { Track } from "livekit-client";
import { useEffect, useState, useRef } from "react";
import { useSyncUp } from "../context/syncup-context";
import { useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { 
  Minimize2, 
  Maximize2, 
  Mic, 
  MicOff, 
  Video, 
  VideoOff, 
  Monitor, 
  Users, 
  MessageSquare, 
  Smile, 
  Settings,
  MoreHorizontal,
  ChevronDown,
  Sparkles,
  Hash,
  Volume2,
  Ear,
  Eye,
  Hand,
  Send,
  X
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";

// Loaders for AI features
import { KrispNoiseFilter } from "@livekit/krisp-noise-filter";
import { BackgroundBlur } from "@livekit/track-processors";

const appleFontStack = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

export function SyncUpRoom() {
  const { activeRoomId, leaveCall, isMinimized, setMinimized } = useSyncUp();
  const me = useQuery(api.teamChat.getMe);
  const [token, setToken] = useState("");

  const [isChatOpen, setIsChatOpen] = useState(false);
  const [raisedHands, setRaisedHands] = useState<string[]>([]);
  const [noiseReduction, setNoiseReduction] = useState(false);
  const [backgroundBlur, setBackgroundBlur] = useState(false);

  // Draggable mini-player logic
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef({ startX: 0, startY: 0, initialX: 0, initialY: 0 });

  const handlePointerDown = (e: React.PointerEvent) => {
    if (!isMinimized) return;
    setIsDragging(true);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      initialX: position.x,
      initialY: position.y
    };
    (e.target as Element).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging || !isMinimized) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setPosition({
      x: dragRef.current.initialX + dx,
      y: dragRef.current.initialY + dy
    });
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!isMinimized) return;
    setIsDragging(false);
    (e.target as Element).releasePointerCapture(e.pointerId);
  };

  useEffect(() => {
    if (!isMinimized) setPosition({ x: 0, y: 0 });
  }, [isMinimized]);

  useEffect(() => {
    if (!activeRoomId || !me?.name) return;

    (async () => {
      try {
        const resp = await fetch(
          `/api/livekit/token?room=${activeRoomId}&username=${me.name}`
        );
        const data = await resp.json();
        setToken(data.token);
      } catch (e) {
        console.error(e);
      }
    })();
  }, [activeRoomId, me?.name]);

  if (!activeRoomId) return null;

  if (token === "") {
    return (
      <div className="fixed inset-0 z-[100] bg-black/90 flex flex-col items-center justify-center backdrop-blur-md" style={{ fontFamily: appleFontStack }}>
        <div className="size-20 rounded-3xl bg-primary/10 flex items-center justify-center mb-6 border border-primary/20 animate-pulse">
           <Sparkles className="size-10 text-primary" />
        </div>
        <p className="text-[#EEEEEE] font-medium text-lg tracking-tight">Preparing SyncUp...</p>
      </div>
    );
  }

  return (
    <div 
      className={cn(
        "fixed transition-all duration-700 z-40 overflow-hidden shadow-[0_0_100px_rgba(0,0,0,0.9)] border border-white/5 antialiased font-sans",
        isMinimized 
          ? "bottom-6 right-6 w-[380px] h-[214px] rounded-2xl bg-[#0A0A0A] ring-1 ring-white/20 cursor-grab active:cursor-grabbing" 
          : "inset-0 bg-[#0A0A0A]" 
      )}
      style={{ 
        fontFamily: appleFontStack,
        transform: isMinimized ? `translate(${position.x}px, ${position.y}px)` : 'none'
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      <style dangerouslySetInnerHTML={{ __html: `
        .lk-participant-tile { background-color: transparent !important; border: none !important; }
        .lk-video-conference { background-color: transparent !important; }
        .lk-grid-layout { background-color: transparent !important; }
        .lk-focus-layout { background-color: transparent !important; }
        .lk-participant-info, .lk-participant-metadata, .lk-connection-quality, .lk-audio-visualizer { display: none !important; }
      `}} />
      <LiveKitRoom
        video={true}
        audio={true}
        token={token}
        serverUrl={process.env.NEXT_PUBLIC_LIVEKIT_URL}
        onDisconnected={() => leaveCall()}
        className="h-full flex flex-col relative pointer-events-auto"
      >
        {!isMinimized && <SyncUpHeader 
          noiseReduction={noiseReduction} setNoiseReduction={setNoiseReduction}
          backgroundBlur={backgroundBlur} setBackgroundBlur={setBackgroundBlur}
        />}
        
        <div className="flex-1 relative flex overflow-hidden">
          <div className="flex-1 relative flex items-center justify-center p-4 overflow-hidden">
            <div className={cn(
              "absolute inset-0 transition-all duration-700",
              !isMinimized && "bg-[#0F172A] rounded-[24px] m-2 mb-0" 
            )} />
            <div className="relative z-10 w-full h-full flex items-center justify-center">
              <ParticipantGrid isMinimized={isMinimized} raisedHands={raisedHands} />
            </div>
          </div>
          
          {!isMinimized && isChatOpen && (
            <div className="w-[320px] bg-[#111111] border-l border-white/5 flex flex-col transition-all duration-500 animate-in slide-in-from-right-10 z-20">
               <SyncUpChat onClose={() => setIsChatOpen(false)} />
            </div>
          )}
        </div>

        {!isMinimized && <SyncUpToolbar 
          onToggleChat={() => setIsChatOpen(!isChatOpen)} 
          raisedHands={raisedHands} 
          setRaisedHands={setRaisedHands}
          noiseReduction={noiseReduction}
          backgroundBlur={backgroundBlur}
        />}
        
        {isMinimized && (
          <div className="absolute top-3 right-3 z-50">
            <button 
              className="size-8 rounded-full bg-black/60 hover:bg-black/80 text-white border border-white/10 flex items-center justify-center transition-all cursor-pointer"
              onClick={() => setMinimized(false)}
            >
              <Maximize2 className="size-4" />
            </button>
          </div>
        )}

        <RoomAudioRenderer />
      </LiveKitRoom>
    </div>
  );
}

function SyncUpChat({ onClose }: { onClose: () => void }) {
  const { chatMessages, send } = useChat();
  const [msg, setMsg] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  return (
    <div className="flex flex-col h-full">
      <div className="h-12 px-4 border-b border-white/5 flex items-center justify-between shrink-0 bg-[#111111]">
        <h3 className="text-[13px] font-semibold text-white tracking-tight flex items-center gap-2">
          <MessageSquare className="size-4 text-primary" /> In-Call Chat
        </h3>
        <button onClick={onClose} className="size-8 flex items-center justify-center rounded-lg hover:bg-white/10 text-white/50 hover:text-white transition-colors cursor-pointer">
          <X className="size-4" />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-none bg-[#0A0A0A]">
        {chatMessages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center opacity-50">
             <MessageSquare className="size-8 mb-2" />
             <p className="text-xs">No messages yet.<br/>Start the conversation!</p>
          </div>
        ) : (
          chatMessages.map((m, i) => (
            <div key={i} className="flex flex-col">
               <div className="flex items-center gap-2 mb-1">
                 <span className="text-[11px] font-bold text-white">{m.from?.name || m.from?.identity}</span>
                 <span className="text-[9px] font-medium text-white/30">{new Date(m.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
               </div>
               <p className="text-[13px] text-white/90 leading-relaxed bg-white/5 p-3 rounded-xl rounded-tl-sm w-fit">{m.message}</p>
            </div>
          ))
        )}
        <div ref={endRef} />
      </div>
      <div className="p-4 border-t border-white/5 bg-[#111111]">
        <div className="relative flex items-center">
          <Input 
            value={msg}
            onChange={(e) => setMsg(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && msg.trim()) { send(msg); setMsg(""); } }}
            placeholder="Send a message..."
            className="bg-zinc-900 border-white/10 text-white h-10 pr-10 focus-visible:ring-primary/20 rounded-xl text-xs font-medium"
          />
          <button 
            onClick={() => { if (msg.trim()) { send(msg); setMsg(""); } }}
            className="absolute right-2 size-6 rounded-md bg-primary text-white flex items-center justify-center hover:scale-105 transition-transform disabled:opacity-50 cursor-pointer"
            disabled={!msg.trim()}
          >
            <Send className="size-3" />
          </button>
        </div>
      </div>
    </div>
  );
}

function SyncUpHeader({
  noiseReduction, setNoiseReduction, backgroundBlur, setBackgroundBlur
}: {
  noiseReduction: boolean; setNoiseReduction: (v: boolean) => void;
  backgroundBlur: boolean; setBackgroundBlur: (v: boolean) => void;
}) {
  const { activeRoomId, setMinimized } = useSyncUp();
  const channel = useQuery(api.teamChat.getChannel, activeRoomId ? { id: activeRoomId as any } : "skip");
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  return (
    <>
      <div className="h-12 px-6 flex items-center justify-center relative z-10 bg-[#111111] border-b border-white/5">
        <div className="flex items-center gap-2">
          <Hash className="size-3.5 text-white/50" />
          <span className="text-[12px] font-medium text-white tracking-tight">{channel?.name || "Welcome"}</span>
        </div>
        <div className="absolute right-6 flex items-center gap-2">
          <button 
            className="size-8 rounded-lg hover:bg-white/5 text-white/40 hover:text-white transition-colors cursor-pointer flex items-center justify-center"
            onClick={() => setIsSettingsOpen(true)}
          >
            <Settings className="size-4" />
          </button>
          
          <button 
            className="size-8 rounded-lg hover:bg-white/5 text-white/40 hover:text-white transition-colors cursor-pointer flex items-center justify-center"
            onClick={() => setMinimized(true)}
          >
            <Minimize2 className="size-4" />
          </button>
        </div>
      </div>
      
      {isSettingsOpen && (
        <div className="absolute inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <SyncUpSettings 
            onClose={() => setIsSettingsOpen(false)} 
            noiseReduction={noiseReduction} setNoiseReduction={setNoiseReduction}
            backgroundBlur={backgroundBlur} setBackgroundBlur={setBackgroundBlur}
          />
        </div>
      )}
    </>
  );
}

function SyncUpSettings({ 
  onClose, noiseReduction, setNoiseReduction, backgroundBlur, setBackgroundBlur 
}: { 
  onClose: () => void;
  noiseReduction: boolean; setNoiseReduction: (v: boolean) => void;
  backgroundBlur: boolean; setBackgroundBlur: (v: boolean) => void;
}) {
  const audioDevices = useMediaDevices({ kind: "audioinput" });
  const videoDevices = useMediaDevices({ kind: "videoinput" });
  const audioOutDevices = useMediaDevices({ kind: "audiooutput" });

  const getDeviceList = (result: any) => {
    if (Array.isArray(result)) return result;
    if (result && Array.isArray(result.devices)) return result.devices;
    return [];
  };

  const micList = getDeviceList(audioDevices);
  const camList = getDeviceList(videoDevices);
  const speakerList = getDeviceList(audioOutDevices);

  return (
    <div className="w-full max-w-[540px] bg-[#111111] border border-white/10 text-white p-0 overflow-hidden rounded-3xl shadow-2xl animate-in zoom-in-95 duration-200" style={{ fontFamily: appleFontStack }}>
      <div className="p-6 pb-2 border-b border-white/5 flex items-center justify-between">
        <h2 className="text-xl font-bold tracking-tight flex items-center gap-2">
          <Settings className="size-5 text-primary" />
          Settings
        </h2>
        <button onClick={onClose} className="size-8 flex items-center justify-center rounded-full hover:bg-white/10 transition-colors cursor-pointer">
          <X className="size-4" />
        </button>
      </div>

      <Tabs defaultValue="audio" className="w-full">
        <TabsList className="w-full justify-start bg-transparent border-b border-white/5 rounded-none px-6 h-12 gap-6">
          <TabsTrigger value="audio" className="data-[state=active]:bg-transparent data-[state=active]:text-primary data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-0 font-bold text-xs uppercase tracking-widest text-white/40">
            Audio
          </TabsTrigger>
          <TabsTrigger value="video" className="data-[state=active]:bg-transparent data-[state=active]:text-primary data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-0 font-bold text-xs uppercase tracking-widest text-white/40">
            Video
          </TabsTrigger>
          <TabsTrigger value="advanced" className="data-[state=active]:bg-transparent data-[state=active]:text-primary data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-0 font-bold text-xs uppercase tracking-widest text-white/40">
            AI & Advanced
          </TabsTrigger>
        </TabsList>

        <div className="p-6 space-y-6">
          <TabsContent value="audio" className="space-y-6 m-0">
            <div className="space-y-3">
              <Label className="text-xs font-bold text-white/60 uppercase tracking-widest flex items-center gap-2">
                <Mic className="size-3.5" /> Microphone
              </Label>
              <Select>
                <SelectTrigger className="bg-zinc-900/50 border-white/5 h-11 rounded-xl focus:ring-primary/20">
                  <SelectValue placeholder="Select microphone" />
                </SelectTrigger>
                <SelectContent className="bg-[#111111] border-white/10 text-white z-[70]">
                  {micList.map((device: any) => (
                    <SelectItem key={device.deviceId} value={device.deviceId} className="focus:bg-white/5 cursor-pointer text-white">
                      {device.label || "Default Microphone"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-3">
              <Label className="text-xs font-bold text-white/60 uppercase tracking-widest flex items-center gap-2">
                <Volume2 className="size-3.5" /> Speakers
              </Label>
              <Select>
                <SelectTrigger className="bg-zinc-900/50 border-white/5 h-11 rounded-xl focus:ring-primary/20">
                  <SelectValue placeholder="Select output" />
                </SelectTrigger>
                <SelectContent className="bg-[#111111] border-white/10 text-white z-[70]">
                  {speakerList.map((device: any) => (
                    <SelectItem key={device.deviceId} value={device.deviceId} className="focus:bg-white/5 cursor-pointer text-white">
                      {device.label || "Default Speaker"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </TabsContent>

          <TabsContent value="video" className="space-y-6 m-0">
            <div className="space-y-3">
              <Label className="text-xs font-bold text-white/60 uppercase tracking-widest flex items-center gap-2">
                <Video className="size-3.5" /> Camera
              </Label>
              <Select>
                <SelectTrigger className="bg-zinc-900/50 border-white/5 h-11 rounded-xl focus:ring-primary/20">
                  <SelectValue placeholder="Select camera" />
                </SelectTrigger>
                <SelectContent className="bg-[#111111] border-white/10 text-white z-[70]">
                  {camList.map((device: any) => (
                    <SelectItem key={device.deviceId} value={device.deviceId} className="focus:bg-white/5 cursor-pointer text-white">
                      {device.label || "Default Camera"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </TabsContent>

          <TabsContent value="advanced" className="space-y-6 m-0">
            <div className="bg-zinc-900/30 border border-white/5 rounded-2xl p-4 space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <div className="text-sm font-bold flex items-center gap-2 text-white">
                    <Ear className="size-4 text-primary" />
                    Noise Reduction (Krisp)
                  </div>
                  <p className="text-xs text-white/40">Remove background noise from your audio.</p>
                </div>
                <Switch 
                  checked={noiseReduction} 
                  onCheckedChange={setNoiseReduction}
                  className="data-[state=checked]:bg-primary"
                />
              </div>

              <div className="h-px bg-white/5" />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <div className="text-sm font-bold flex items-center gap-2 text-white">
                    <Eye className="size-4 text-indigo-400" />
                    Background Blur
                  </div>
                  <p className="text-xs text-white/40">Blur your surroundings during the call.</p>
                </div>
                <Switch 
                  checked={backgroundBlur} 
                  onCheckedChange={setBackgroundBlur}
                  className="data-[state=checked]:bg-indigo-500"
                />
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 bg-primary/5 border border-primary/10 rounded-2xl">
               <Sparkles className="size-5 text-primary shrink-0" />
               <p className="text-[11px] text-primary/80 font-medium leading-tight">
                 AI-powered features like noise reduction and blur require a modern browser with WebAssembly support.
               </p>
            </div>
          </TabsContent>
        </div>
      </Tabs>

      <div className="p-6 bg-zinc-900/20 border-t border-white/5 flex justify-end">
        <Button onClick={onClose} className="bg-primary text-primary-foreground font-bold rounded-xl px-8 hover:scale-105 transition-transform cursor-pointer">
          Done
        </Button>
      </div>
    </div>
  );
}

function ParticipantGrid({ isMinimized, raisedHands }: { isMinimized: boolean, raisedHands: string[] }) {
  const tracks = useTracks(
    [
      { source: Track.Source.Camera, name: "camera" },
      { source: Track.Source.ScreenShare, name: "screen_share" },
    ],
    { onlyRenderVisible: false }
  );

  return (
    <div className={cn(
      "w-full h-full flex items-center justify-center transition-all duration-500",
      isMinimized ? "" : "max-w-6xl mx-auto"
    )}>
      <div className={cn(
        "grid gap-6 transition-all duration-500 items-center justify-center",
        isMinimized ? "grid-cols-1 w-full" : (tracks.length > 1 ? "grid-cols-2 w-full" : "w-fit")
      )}>
        {tracks.length > 0 ? (
          tracks.map((track) => {
            const isHandRaised = raisedHands.includes(track.participant.identity);
            return (
              <div 
                key={`${track.participant.identity}-${track.source}`} 
                className={cn(
                  "relative rounded-[24px] overflow-hidden bg-zinc-900 border group shadow-2xl transition-all",
                  isHandRaised ? "border-yellow-500 shadow-[0_0_30px_rgba(234,179,8,0.3)]" : "border-white/5",
                  !isMinimized && tracks.length === 1 ? "size-[500px]" : "aspect-video w-full max-w-[600px]"
                )}
              >
                <ParticipantTile trackRef={track} className="size-full object-cover" />
                
                <div className="absolute bottom-4 left-4 bg-black px-2.5 py-1 rounded-full border border-white/10 flex items-center gap-2 shadow-lg z-20">
                  <span className="text-[11px] font-black text-white tracking-tight">
                    {track.participant.isLocal ? "You" : (track.participant.name || track.participant.identity)}
                  </span>
                </div>

                {isHandRaised && (
                  <div className="absolute top-4 right-4 bg-yellow-500/20 backdrop-blur-md size-10 rounded-full border border-yellow-500/50 flex items-center justify-center animate-bounce shadow-xl z-20">
                    <Hand className="size-5 text-yellow-400" />
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <div className="flex items-center justify-center size-full">
             <ParticipantPlaceholder raisedHands={raisedHands} />
          </div>
        )}
      </div>
    </div>
  );
}

function ParticipantPlaceholder({ raisedHands }: { raisedHands: string[] }) {
  const me = useQuery(api.teamChat.getMe);
  const { localParticipant } = useLocalParticipant();
  const isHandRaised = localParticipant ? raisedHands.includes(localParticipant.identity) : false;

  return (
    <div className={cn(
      "size-[500px] rounded-[32px] bg-[#1E293B]/40 border flex items-center justify-center relative overflow-hidden transition-all duration-300",
      isHandRaised ? "border-yellow-500 shadow-[0_0_50px_rgba(234,179,8,0.3)]" : "border-white/[0.05] shadow-2xl"
    )}>
      <div className="relative">
        <Avatar className="size-32 border-[6px] border-[#0F172A] shadow-2xl scale-110 relative z-10">
          <AvatarImage src={me?.pictureUrl} className="object-cover" />
          <AvatarFallback className="bg-gradient-to-br from-indigo-500/20 to-purple-500/20 text-indigo-200 text-5xl font-black">
            {me?.name?.charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>
      </div>
      <div className="absolute bottom-6 left-6 bg-black px-3 py-1 rounded-full border border-white/10 flex items-center gap-2 shadow-2xl">
        <span className="text-[11px] font-black text-white tracking-tight">You</span>
      </div>
      {isHandRaised && (
        <div className="absolute top-6 right-6 bg-yellow-500/20 backdrop-blur-md size-12 rounded-full border border-yellow-500/50 flex items-center justify-center animate-bounce shadow-xl z-20">
          <Hand className="size-6 text-yellow-400" />
        </div>
      )}
    </div>
  );
}

function SyncUpToolbar({
  onToggleChat,
  isChatOpen,
  raisedHands,
  setRaisedHands,
  noiseReduction,
  backgroundBlur
}: {
  onToggleChat: () => void;
  isChatOpen?: boolean;
  raisedHands: string[];
  setRaisedHands: React.Dispatch<React.SetStateAction<string[]>>;
  noiseReduction: boolean;
  backgroundBlur: boolean;
}) {
  const { leaveCall } = useSyncUp();
  const { localParticipant } = useLocalParticipant();
  const [isMicOn, setIsMicOn] = useState(true);
  const [isCamOn, setIsCamOn] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [reactions, setReactions] = useState<{id: string, emoji: string, x: number, y: number}[]>([]);

  // Krisp Noise Filter & Background Blur Logic
  useEffect(() => {
    if (!localParticipant) return;

    (async () => {
      const audioTrack = localParticipant.getTrackPublication(Track.Source.Microphone)?.track;
      if (audioTrack) {
        if (noiseReduction) {
          try {
            const krisp = KrispNoiseFilter();
            await audioTrack.setProcessor(krisp);
          } catch (e) { console.warn("Krisp not supported or failed to load"); }
        } else {
          await audioTrack.stopProcessor();
        }
      }

      const videoTrack = localParticipant.getTrackPublication(Track.Source.Camera)?.track;
      if (videoTrack) {
        if (backgroundBlur) {
          try {
            const blur = BackgroundBlur();
            await videoTrack.setProcessor(blur);
          } catch (e) { console.warn("Blur not supported or failed to load"); }
        } else {
          await videoTrack.stopProcessor();
        }
      }
    })();
  }, [noiseReduction, backgroundBlur, localParticipant, isMicOn, isCamOn]);

  useEffect(() => {
    if (!localParticipant) return;
    
    const handleData = (payload: Uint8Array, participant?: any) => {
      try {
        const data = JSON.parse(new TextDecoder().decode(payload));
        if (data.type === "reaction") {
          const id = Math.random().toString(36);
          setReactions(prev => [...prev, { 
            id, 
            emoji: data.emoji, 
            x: Math.random() * 60 + 20, 
            y: Math.random() * 40 + 30 
          }]);
          setTimeout(() => setReactions(prev => prev.filter(r => r.id !== id)), 3000);
        } else if (data.type === "raise_hand") {
          const identity = participant?.identity;
          if (identity) {
            setRaisedHands(prev => data.isRaised ? [...new Set([...prev, identity])] : prev.filter(id => id !== identity));
          }
        }
      } catch (e) {}
    };

    localParticipant.on("dataReceived", handleData);
    return () => { localParticipant.off("dataReceived", handleData); };
  }, [localParticipant, setRaisedHands]);

  const sendReaction = (emoji: string) => {
    if (!localParticipant) return;
    const data = JSON.stringify({ type: "reaction", emoji });
    localParticipant.publishData(new TextEncoder().encode(data), { reliable: true });
    
    const id = Math.random().toString(36);
    setReactions(prev => [...prev, { id, emoji, x: Math.random() * 60 + 20, y: Math.random() * 40 + 30 }]);
    setTimeout(() => setReactions(prev => prev.filter(r => r.id !== id)), 3000);
  };

  const toggleHand = () => {
    if (!localParticipant) return;
    const isCurrentlyRaised = raisedHands.includes(localParticipant.identity);
    const data = JSON.stringify({ type: "raise_hand", isRaised: !isCurrentlyRaised });
    localParticipant.publishData(new TextEncoder().encode(data), { reliable: true });
    setRaisedHands(prev => !isCurrentlyRaised ? [...new Set([...prev, localParticipant.identity])] : prev.filter(id => id !== localParticipant.identity));
  };

  const toggleMic = async () => {
    await localParticipant.setMicrophoneEnabled(!isMicOn);
    setIsMicOn(!isMicOn);
  };

  const toggleCam = async () => {
    await localParticipant.setCameraEnabled(!isCamOn);
    setIsCamOn(!isCamOn);
  };

  const toggleScreen = async () => {
    await localParticipant.setScreenShareEnabled(!isScreenSharing);
    setIsScreenSharing(!isScreenSharing);
  };

  const amIRaised = localParticipant ? raisedHands.includes(localParticipant.identity) : false;

  return (
    <div className="h-[88px] px-8 flex items-center justify-between z-10 bg-[#111111] border-t border-white/5">
      <div className="fixed inset-0 pointer-events-none z-[110] overflow-hidden">
        {reactions.map(r => (
          <div 
            key={r.id} 
            className="absolute text-5xl animate-in fade-in slide-in-from-bottom-10 duration-1000 ease-out"
            style={{ left: `${r.x}%`, top: `${r.y}%` }}
          >
            <div className="animate-bounce">{r.emoji}</div>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-3 bg-black/40 backdrop-blur-xl px-3 py-1.5 rounded-full border border-white/5">
        <div className="flex items-center gap-2">
          <MessageSquare className="size-3.5 text-purple-400" />
          <span className="text-[11px] font-bold text-white/90">AI Notes: <span className="text-white/40 ml-1">Off</span></span>
        </div>
        <Switch className="scale-[0.6] data-[state=checked]:bg-purple-500" />
      </div>

      <div className="flex items-center gap-2">
        <div className="flex items-center">
          <button 
            onClick={toggleMic}
            className={cn(
              "size-10 rounded-l-full flex items-center justify-center transition-all border border-white/5 shadow-lg cursor-pointer",
              isMicOn ? "bg-[#3B82F6] text-white" : "bg-red-500/20 text-red-500"
            )}
          >
            {isMicOn ? <Mic className="size-4.5" /> : <MicOff className="size-4.5" />}
          </button>
          <button className={cn(
            "size-10 w-5 rounded-r-full flex items-center justify-center transition-all border-y border-r border-white/5 cursor-pointer",
            isMicOn ? "bg-[#3B82F6] text-white" : "bg-red-500/20 text-red-500"
          )}>
            <ChevronDown className="size-2.5 opacity-50" />
          </button>
        </div>

        <div className="flex items-center">
          <button 
            onClick={toggleCam}
            className={cn(
              "size-10 rounded-l-full flex items-center justify-center transition-all border border-white/5 shadow-lg cursor-pointer",
              isCamOn ? "bg-[#3B82F6] text-white" : "bg-red-500/20 text-red-500"
            )}
          >
            {isCamOn ? <Video className="size-4.5" /> : <VideoOff className="size-4.5" />}
          </button>
          <button className={cn(
            "size-10 w-5 rounded-r-full flex items-center justify-center transition-all border-y border-r border-white/5 cursor-pointer",
            isCamOn ? "bg-[#3B82F6] text-white" : "bg-red-500/20 text-red-500"
          )}>
            <ChevronDown className="size-2.5 opacity-50" />
          </button>
        </div>

        <Button 
          variant="ghost" 
          size="icon" 
          className="size-10 rounded-full bg-white/5 hover:bg-white/10 text-white border border-white/5 cursor-pointer"
          onClick={toggleScreen}
        >
          <Monitor className={cn("size-4.5", isScreenSharing && "text-emerald-400")} />
        </Button>

        <Button variant="ghost" size="icon" className="size-10 rounded-full bg-white/5 hover:bg-white/10 text-white border border-white/5 cursor-pointer">
          <Users className="size-4.5" />
        </Button>

        <Button 
          variant="ghost" 
          size="icon" 
          className={cn("size-10 rounded-full border border-white/5 cursor-pointer transition-all", isChatOpen ? "bg-primary text-white" : "bg-white/5 hover:bg-white/10 text-white")}
          onClick={onToggleChat}
        >
          <MessageSquare className="size-4.5" />
        </Button>

        <Button 
          variant="ghost" 
          size="icon" 
          onClick={toggleHand}
          className={cn("size-10 rounded-full border cursor-pointer transition-all", amIRaised ? "bg-yellow-500 text-black border-yellow-400" : "bg-white/5 hover:bg-white/10 text-white border-white/5")}
        >
          <Hand className="size-4.5" />
        </Button>

        <Popover>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="icon" className="size-10 rounded-full bg-white/5 hover:bg-white/10 text-white border border-white/5 cursor-pointer">
              <Smile className="size-4.5" />
            </Button>
          </PopoverTrigger>
          <PopoverContent side="top" className="bg-black/90 border-white/10 p-2 rounded-2xl flex gap-2 shadow-2xl backdrop-blur-xl">
            {["👍", "❤️", "😂", "😮", "😢", "🔥"].map(emoji => (
              <button 
                key={emoji} 
                className="size-9 flex items-center justify-center text-lg hover:bg-white/10 rounded-xl transition-all hover:scale-125 cursor-pointer"
                onClick={() => sendReaction(emoji)}
              >
                {emoji}
              </button>
            ))}
          </PopoverContent>
        </Popover>

        <Button 
          variant="destructive" 
          className="h-10 px-6 rounded-full font-medium text-xs border border-white/5 shadow-lg ml-2 cursor-pointer transition-all active:scale-95"
          style={{ fontFamily: appleFontStack }}
          onClick={leaveCall}
        >
          Leave
        </Button>
      </div>

      <div className="w-[120px] flex justify-end">
        <Button variant="ghost" size="icon" className="size-9 rounded-full hover:bg-white/5 text-white/30 cursor-pointer">
          <MoreHorizontal className="size-4.5" />
        </Button>
      </div>
    </div>
  );
}
