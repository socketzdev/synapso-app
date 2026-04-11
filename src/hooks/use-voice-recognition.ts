"use client";

import { useState, useEffect, useCallback, useRef } from "react";

interface VoiceRecognitionOptions {
  onResult?: (transcript: string, isFinal: boolean) => void;
  lang?: string;
  continuous?: boolean;
  silenceTimeout?: number;
}

export function useVoiceRecognition({
  onResult,
  lang = "pt-BR",
  continuous = true,
  silenceTimeout = 0,
}: VoiceRecognitionOptions = {}) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSupported, setIsSupported] = useState(true);
  const [volume, setVolume] = useState(0);

  const recognitionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const isStartingRef = useRef(false);

  // Detectar suporte no início
  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setIsSupported(false);
    }
  }, []);

  const cleanupAudio = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    
    if (audioContextRef.current) {
      if (audioContextRef.current.state !== "closed") {
        try {
          audioContextRef.current.close();
        } catch (e) {}
      }
      audioContextRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    
    setVolume(0);
  }, []);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
        // Forçamos a limpeza em caso de browsers que demoram a disparar onend
        recognitionRef.current.onend = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current = null;
      } catch (e) {}
    }
    
    setIsListening(false);
    isStartingRef.current = false;
    cleanupAudio();
  }, [cleanupAudio]);

  const createRecognition = useCallback(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) return null;

    const recognition = new SpeechRecognition();
    recognition.lang = lang;
    recognition.continuous = continuous;
    recognition.interimResults = true;

    recognition.onstart = () => {
      isStartingRef.current = false;
      setIsListening(true);
    };

    recognition.onresult = (event: any) => {
      let finalTranscript = "";
      let interimTranscript = "";

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }

      const currentTranscript = finalTranscript || interimTranscript;
      setTranscript(currentTranscript);
      if (onResult && currentTranscript) {
        onResult(currentTranscript, !!finalTranscript);
      }
    };

    recognition.onerror = (event: any) => {
      isStartingRef.current = false;
      const silentErrors = ["aborted", "no-speech", "audio-capture"];
      if (!silentErrors.includes(event.error)) {
        console.error("Speech Recognition Error:", event.error);
        setError(event.error);
      }
      stopListening();
    };

    recognition.onend = () => {
      stopListening();
    };

    return recognition;
  }, [lang, continuous, onResult, stopListening]);

  const startListening = useCallback(async () => {
    if (isListening || isStartingRef.current) return;
    
    // Matar qualquer tentativa anterior pendente
    stopListening();
    
    setError(null);
    setTranscript("");
    isStartingRef.current = true;

    const recognition = createRecognition();
    if (!recognition) {
      setIsSupported(false);
      isStartingRef.current = false;
      return;
    }

    recognitionRef.current = recognition;

    try {
      recognition.start();
      
      // Análise de volume
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const analyser = audioContext.createAnalyser();
      const source = audioContext.createMediaStreamSource(stream);
      analyser.fftSize = 256;
      source.connect(analyser);
      audioContextRef.current = audioContext;
      analyserRef.current = analyser;

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      const updateVolume = () => {
        if (!analyserRef.current) return;
        analyserRef.current.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) sum += dataArray[i];
        const average = sum / dataArray.length;
        setVolume(Math.min(100, (average / 128) * 100));
        animationFrameRef.current = requestAnimationFrame(updateVolume);
      };
      updateVolume();

    } catch (e) {
      isStartingRef.current = false;
      setIsListening(false);
      console.error("Start error:", e);
      stopListening();
    }
  }, [isListening, createRecognition, stopListening]);

  const toggleListening = useCallback(() => {
    if (isListening || isStartingRef.current) {
      stopListening();
    } else {
      startListening();
    }
  }, [isListening, startListening, stopListening]);

  // Limpeza final ao desmontar o componente
  useEffect(() => {
    return () => {
      stopListening();
    };
  }, [stopListening]);

  return {
    isListening: isListening || isStartingRef.current,
    transcript,
    error,
    isSupported,
    volume,
    startListening,
    stopListening,
    toggleListening,
  };
}
