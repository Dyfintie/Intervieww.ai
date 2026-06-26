"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { io, Socket } from "socket.io-client";
import { useAuthStore } from "../store/useAuthStore";

interface TurnData {
  source: "user" | "ai";
  text: string;
}

interface ScoreResult {
  overallScore: number;
  breakdown: {
    technicalAccuracy: number;
    communication: number;
    problemSolving: number;
  };
  feedbackSummary: string;
  reasoningTrace?: string;
}

export function useVoiceEngine({ sessionId }: { sessionId: string }) {
  const { token } = useAuthStore();
  const [socket, setSocket] = useState<Socket | null>(null);
  
  const [status, setStatus] = useState<"idle" | "listening" | "processing" | "speaking" | "error" | "ended">("idle");
  const [turns, setTurns] = useState<TurnData[]>([]);
  const [reasoning, setReasoning] = useState("");
  const [feedback, setFeedback] = useState<ScoreResult | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  
  const mediaRecorder = useRef<MediaRecorder | null>(null);
  const audioChunks = useRef<Blob[]>([]);
  const audioQueue = useRef<ArrayBuffer[]>([]);
  const audioContext = useRef<AudioContext | null>(null);
  const isPlaying = useRef(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const sessionStartTime = useRef<number>(Date.now());

  // Initialize Socket & AudioContext & Timer
  useEffect(() => {
    if (!token) return;

    sessionStartTime.current = Date.now();

    // Start the elapsed time counter
    timerRef.current = setInterval(() => {
      const elapsed = Math.floor((Date.now() - sessionStartTime.current) / 1000);
      setElapsedSeconds(elapsed);
    }, 1000);

    const newSocket = io(process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001", {
      auth: { token },
    });

    newSocket.on("connect", () => {
      console.log("Connected to WS");
      newSocket.emit("join_session", sessionId);
    });

    newSocket.on("turn_text", (data: TurnData) => {
      setTurns((prev) => {
        const last = prev[prev.length - 1];
        if (last && last.source === data.source && data.source === "ai") {
          return [...prev.slice(0, -1), { ...last, text: last.text + data.text }];
        }
        return [...prev, data];
      });
    });

    newSocket.on("turn_reasoning", (data: { text: string }) => {
      setReasoning((prev) => prev + data.text);
    });

    newSocket.on("turn_audio", async (data: ArrayBuffer) => {
      setStatus("speaking");
      audioQueue.current.push(data);
      playNextAudio();
    });

    newSocket.on("turn_complete", () => {
      if (audioQueue.current.length === 0 && !isPlaying.current) {
        setStatus("idle");
      }
    });

    newSocket.on("turn_error", (data: { error: string }) => {
      console.error(data.error);
      setStatus("error");
    });

    newSocket.on("session_feedback", (data: ScoreResult | null) => {
      if (data) {
        setFeedback(data);
      }
      setStatus("ended");
      // Stop the timer
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    });

    setSocket(newSocket);
    audioContext.current = new (window.AudioContext || (window as any).webkitAudioContext)();

    return () => {
      newSocket.disconnect();
      if (audioContext.current) audioContext.current.close();
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [sessionId, token]);

  const playNextAudio = async () => {
    if (isPlaying.current || audioQueue.current.length === 0 || !audioContext.current) return;
    
    isPlaying.current = true;
    const arrayBuffer = audioQueue.current.shift()!;
    
    try {
      const audioBuffer = await audioContext.current.decodeAudioData(arrayBuffer.slice(0));
      const source = audioContext.current.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioContext.current.destination);
      
      source.onended = () => {
        isPlaying.current = false;
        if (audioQueue.current.length > 0) {
          playNextAudio();
        } else {
          setStatus("idle");
        }
      };
      
      source.start(0);
    } catch (err) {
      console.error("Audio playback failed", err);
      isPlaying.current = false;
      playNextAudio();
    }
  };

  const getSupportedMimeType = () => {
    if (typeof MediaRecorder === 'undefined') return '';
    const types = [
      'audio/webm;codecs=opus',
      'audio/webm',
      'audio/ogg;codecs=opus',
      'audio/mp4',
    ];
    return types.find(t => MediaRecorder.isTypeSupported(t)) ?? '';
  };

  const startRecording = async () => {
    try {
      if (audioContext.current?.state === 'suspended') {
        await audioContext.current.resume();
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          sampleRate: 16000,
          echoCancellation: true,
          noiseSuppression: true,
        },
      });

      const mimeType = getSupportedMimeType();
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : {});
      mediaRecorder.current = recorder;
      audioChunks.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunks.current.push(e.data);
      };

      recorder.onstop = () => {
        const actualMime = recorder.mimeType || mimeType || 'audio/webm';
        const audioBlob = new Blob(audioChunks.current, { type: actualMime });
        sendAudio(audioBlob, actualMime);
        stream.getTracks().forEach((track) => track.stop());
      };

      recorder.start(250);
      setStatus("listening");
      setReasoning(""); // Clear reasoning for new turn
    } catch (err) {
      console.error("Microphone access denied", err);
      setStatus("error");
    }
  };

  const stopRecording = () => {
    if (mediaRecorder.current && mediaRecorder.current.state !== "inactive") {
      mediaRecorder.current.stop();
      setStatus("processing");
    }
  };

  const toBase64 = (buffer: ArrayBuffer): string => {
    let binary = '';
    const bytes = new Uint8Array(buffer);
    const chunk = 8192;
    for (let i = 0; i < bytes.length; i += chunk) {
      binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
    }
    return btoa(binary);
  };

  const sendAudio = async (blob: Blob, mimeType: string) => {
    if (!socket) return;
    
    if (blob.size === 0) {
      console.warn("Audio blob is empty, skipping STT request.");
      setStatus("idle");
      return;
    }

    const arrayBuffer = await blob.arrayBuffer();
    const base64 = toBase64(arrayBuffer);
    
    socket.emit("voice_turn", {
      sessionId,
      audioBase64: base64,
      mimeType,
    });
  };

  const endSession = useCallback(() => {
    if (!socket) return;
    setStatus("processing");
    socket.emit("end_session", { sessionId });
  }, [socket, sessionId]);

  return {
    status,
    turns,
    reasoning,
    feedback,
    elapsedSeconds,
    startRecording,
    stopRecording,
    endSession,
  };
}
