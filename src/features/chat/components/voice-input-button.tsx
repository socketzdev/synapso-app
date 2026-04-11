"use client";

import { useEffect, useRef, useState } from "react";
import { Mic } from "lucide-react";
import { useVoiceRecognition } from "@/hooks/use-voice-recognition";
import { PromptInputButton } from "@/components/ai-elements/prompt-input";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "sonner";

interface VoiceInputButtonProps {
  currentValue: string;
  onTranscript: (text: string) => void;
  onFinalTranscript: (text: string) => void;
  className?: string;
  disabled?: boolean;
}

export function VoiceInputButton({
  currentValue,
  onTranscript,
  onFinalTranscript,
  className,
  disabled
}: VoiceInputButtonProps) {
  const [initialValue, setInitialValue] = useState("");
  const isRecordingRef = useRef(false);

  const {
    isListening,
    volume,
    error,
    isSupported,
    toggleListening,
  } = useVoiceRecognition({
    onResult: (text, isFinal) => {
      if (!isRecordingRef.current) return;
      
      const separator = initialValue && !initialValue.endsWith(" ") ? " " : "";
      const combinedText = initialValue + separator + text;
      
      if (isFinal) {
        onFinalTranscript(combinedText);
      } else {
        onTranscript(combinedText);
      }
    }
  });

  // Capturar o valor inicial apenas quando começar a ouvir
  useEffect(() => {
    if (isListening && !isRecordingRef.current) {
      setInitialValue(currentValue);
      isRecordingRef.current = true;
    } else if (!isListening && isRecordingRef.current) {
      isRecordingRef.current = false;
    }
  }, [isListening, currentValue]);

  useEffect(() => {
    if (error) {
      toast.error(`Erro no microfone: ${error}`);
    }
  }, [error]);

  if (!isSupported) return null;

  return (
    <div className={cn("relative flex items-center shrink-0", className)}>
      <AnimatePresence>
        {isListening && (
          <>
            <motion.div
              initial={{ scale: 1, opacity: 0 }}
              animate={{ 
                scale: 1 + (volume / 100) * 1.5, 
                opacity: 0.1 + (volume / 100) * 0.4 
              }}
              exit={{ scale: 1, opacity: 0 }}
              className="absolute -inset-2 rounded-full bg-primary/30 blur-md pointer-events-none"
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
            />
            
            <div className="absolute -top-8 left-1/2 -translate-x-1/2 flex items-end gap-0.5 h-6 overflow-hidden pointer-events-none">
              {[1, 2, 3, 4, 5].map((i) => (
                <motion.div
                  key={i}
                  animate={{ 
                    height: 4 + (volume / 100) * (Math.random() * 16 + 8) 
                  }}
                  className="w-1 bg-primary rounded-full"
                  transition={{ type: "spring", stiffness: 500, damping: 20 }}
                />
              ))}
            </div>
          </>
        )}
      </AnimatePresence>

      <PromptInputButton
        onClick={toggleListening}
        disabled={disabled}
        className={cn(
          "relative transition-all duration-300 z-10",
          isListening 
            ? "text-primary hover:text-primary bg-primary/10 border-primary/20" 
            : "text-muted-foreground hover:text-foreground hover:bg-muted"
        )}
        title={isListening ? "Escutando..." : "Entrada de voz"}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={isListening ? "on" : "off"}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="relative"
          >
            <Mic className={cn("size-4", isListening && "animate-pulse")} />
            
            {isListening && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="absolute -top-1 -right-1 size-2 bg-red-500 rounded-full border border-background shadow-sm"
              />
            )}
          </motion.div>
        </AnimatePresence>
      </PromptInputButton>
    </div>
  );
}
