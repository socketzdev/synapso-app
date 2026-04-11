"use client";

import { useState, useCallback, useEffect, useRef } from "react";

export function useTextToSpeech() {
  const [isPlaying, setIsPlaying] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const stop = useCallback(() => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
    }
  }, []);

  const speak = useCallback((text: string, lang = "pt-BR") => {
    if (!window.speechSynthesis) return;

    // Cancela qualquer fala anterior
    stop();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = 1.0;
    utterance.pitch = 1.0;

    utterance.onstart = () => setIsPlaying(true);
    utterance.onend = () => setIsPlaying(false);
    utterance.onerror = (event: any) => {
      // Ignora erros de interrupção ou cancelamento que são normais quando paramos a fala
      if (event.error === "interrupted" || event.error === "canceled") {
        return;
      }
      console.error("TTS Error:", event.error || event);
      setIsPlaying(false);
    };

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  }, [stop]);

  // Limpa ao desmontar
  useEffect(() => {
    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  return {
    speak,
    stop,
    isPlaying,
    isSupported: typeof window !== "undefined" && !!window.speechSynthesis,
  };
}
