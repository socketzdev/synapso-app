"use client";

import { Volume2, Square, Loader2 } from "lucide-react";
import { useTextToSpeech } from "@/hooks/use-text-to-speech";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "motion/react";

interface TTSButtonProps {
  text: string;
  className?: string;
}

export function TTSButton({ text, className }: TTSButtonProps) {
  const { speak, stop, isPlaying, isSupported } = useTextToSpeech();

  if (!isSupported) return null;

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isPlaying) {
      stop();
    } else {
      speak(text);
    }
  };

  return (
    <Button
      size="icon"
      variant="ghost"
      onClick={handleToggle}
      className={cn(
        "size-7 rounded-full transition-all duration-300",
        isPlaying 
          ? "bg-primary/20 text-primary hover:bg-primary/30" 
          : "text-muted-foreground hover:text-foreground hover:bg-muted",
        className
      )}
      title={isPlaying ? "Parar leitura" : "Ouvir mensagem"}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={isPlaying ? "stop" : "play"}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
        >
          {isPlaying ? (
            <Square className="size-3.5 fill-current" />
          ) : (
            <Volume2 className="size-3.5" />
          )}
        </motion.div>
      </AnimatePresence>
    </Button>
  );
}
