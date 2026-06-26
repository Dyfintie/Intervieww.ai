"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useVoiceEngine } from "../../../components/useVoiceEngine";
import { Button } from "@web/components/ui/button";
import { Card } from "@web/components/ui/card";
import { ActivitySquare, StopCircle, Mic, User, Bot, BrainCircuit, ChevronUp, ChevronDown, Clock } from "lucide-react";
import { useAuthStore } from "../../../store/useAuthStore";

export default function LiveInterviewPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const resolvedParams = use(params);
  const { sessionId } = resolvedParams;
  const router = useRouter();
  const { token, _hasHydrated } = useAuthStore();
  const { status, turns, reasoning, feedback, elapsedSeconds, startRecording, stopRecording, endSession } = useVoiceEngine({ sessionId });
  const [showReasoning, setShowReasoning] = useState(false);

  // Auto-scroll to bottom of transcript
  useEffect(() => {
    const transcriptEl = document.getElementById("transcript-container");
    if (transcriptEl) transcriptEl.scrollTop = transcriptEl.scrollHeight;
  }, [turns, reasoning]);

  // Redirect to auth if not logged in
  useEffect(() => {
    if (_hasHydrated && !token) {
      router.push("/auth");
    }
  }, [token, _hasHydrated, router]);

  // Redirect to results when feedback is available
  useEffect(() => {
    if (feedback) {
      router.push(`/interview/${sessionId}/results`);
    }
  }, [feedback, sessionId, router]);

  const formatTime = (totalSeconds: number) => {
    const m = Math.floor(totalSeconds / 60).toString().padStart(2, "0");
    const s = (totalSeconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  if (!_hasHydrated || !token) return null; // Prevent rendering before auth check

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-slate-950 text-slate-50 font-sans selection:bg-indigo-500/30">
      {/* ── Top Bar ── */}
      <header className="h-16 flex items-center justify-between px-6 bg-slate-900/50 backdrop-blur-xl border-b border-white/10 shrink-0 z-20">
        <div className="flex items-center gap-4">
          <ActivitySquare className="w-6 h-6 text-indigo-400" />
          <div className="font-mono bg-slate-900 px-3 py-1.5 rounded-md border border-white/5 tracking-widest text-xs font-bold text-slate-300">
            LIVE
          </div>
        </div>
        
        <div className="flex items-center gap-4 bg-slate-900 px-4 py-1.5 rounded-full border border-white/5 text-sm text-slate-300 font-mono">
          <Clock className="w-4 h-4 text-indigo-400" />
          <span className={elapsedSeconds >= 9 * 60 ? "text-red-400 animate-pulse" : ""}>
            {formatTime(elapsedSeconds)} / 10:00
          </span>
        </div>

        <div className="flex items-center gap-2 bg-white/5 px-4 py-1.5 rounded-full border border-white/5 text-sm text-slate-400">
          <span 
            className={`w-2 h-2 rounded-full ${
              status === "listening" ? "bg-red-500 animate-pulse shadow-[0_0_8px_rgba(239,68,68,0.6)]" : 
              status === "ended" ? "bg-slate-500" :
              "bg-indigo-500 animate-pulse shadow-[0_0_8px_rgba(99,102,241,0.6)]"
            }`} 
          />
          {status === "listening" ? "Recording" : status === "processing" ? "Processing" : status === "speaking" ? "AI Speaking" : status === "ended" ? "Ended" : "Ready"}
        </div>

        <Button 
          variant="destructive" 
          onClick={endSession}
          disabled={status === "ended"}
          className="bg-red-500/10 text-red-500 hover:bg-red-500/20 border border-red-500/20 shadow-none disabled:opacity-50"
        >
          <StopCircle className="w-4 h-4 mr-2" />
          End Interview
        </Button>
      </header>

      {/* ── Main Content ── */}
      <main className="flex-1 flex overflow-hidden relative">
        {/* Left Panel — Transcript (65%) */}
        <section className="w-[65%] flex flex-col border-r border-white/10 relative bg-slate-950">
          <div id="transcript-container" className="flex-1 overflow-y-auto p-12 flex flex-col gap-8 pb-48 scroll-smooth">
            
            {turns.length === 0 && (
              <div className="text-center text-slate-500 mt-10">
                Click the microphone button to speak.
              </div>
            )}

            {turns.map((turn, idx) => (
              <div 
                key={idx} 
                className={`flex items-start gap-4 max-w-[85%] ${
                  turn.source === "user" ? "ml-auto flex-row-reverse" : "mr-auto flex-row"
                }`}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                  turn.source === "ai" 
                    ? "bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border-indigo-500/30 shadow-[0_0_20px_rgba(99,102,241,0.2)]" 
                    : "bg-slate-900 border-white/10"
                }`}>
                  {turn.source === "ai" ? (
                    <Bot className="w-5 h-5 text-indigo-400" />
                  ) : (
                    <User className="w-5 h-5 text-slate-400" />
                  )}
                </div>

                <div className={`p-5 rounded-2xl ${
                  turn.source === "ai" 
                    ? "bg-slate-900/50 backdrop-blur-xl border border-white/5 rounded-tl-sm shadow-xl" 
                    : "bg-indigo-500/10 backdrop-blur-xl border border-indigo-500/20 rounded-tr-sm"
                }`}>
                  <p className={`leading-relaxed ${turn.source === "user" ? "text-indigo-200" : "text-slate-300"}`}>
                    {turn.text}
                  </p>
                </div>
              </div>
            ))}

            {/* Current reasoning trace if processing */}
            {reasoning && status !== "idle" && (
              <div className="flex items-start gap-4 max-w-[85%]">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/30 shadow-[0_0_20px_rgba(99,102,241,0.2)] flex items-center justify-center shrink-0">
                  <Bot className="w-5 h-5 text-indigo-400" />
                </div>

                <div className="w-full bg-slate-900/50 backdrop-blur-xl p-5 rounded-2xl rounded-tl-sm border border-indigo-500/30 shadow-[0_0_30px_rgba(99,102,241,0.1)]">
                  <button 
                    onClick={() => setShowReasoning(!showReasoning)} 
                    className={`flex items-center gap-2 text-xs font-medium text-slate-400 hover:text-slate-300 transition-colors ${showReasoning ? "mb-3" : ""}`}
                  >
                    <BrainCircuit className="w-4 h-4" />
                    {showReasoning ? "Hide reasoning" : "View reasoning"}
                    {showReasoning ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                  
                  {showReasoning && (
                    <p className="text-sm text-slate-500 font-mono leading-relaxed">
                      {reasoning}
                      <span className="inline-block w-2 h-4 ml-1 bg-slate-500 animate-pulse align-middle" />
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Right Panel — Voice Visualization (35%) */}
        <section className="w-[35%] flex flex-col items-center justify-center relative bg-slate-950 overflow-hidden">
          {/* Subtle background glow */}
          <div className="absolute inset-0 bg-indigo-500/5 blur-[100px] pointer-events-none" />

          {/* Status Badge */}
          <div className={`absolute top-8 left-1/2 -translate-x-1/2 flex items-center gap-2 px-4 py-2 rounded-full border backdrop-blur-xl font-mono text-sm transition-colors duration-300 ${
            status === "listening" || status === "speaking" 
              ? "bg-indigo-500/10 border-indigo-500/30 text-indigo-400 shadow-[0_0_20px_rgba(99,102,241,0.1)]" 
              : "bg-slate-900/50 border-white/5 text-slate-500"
          }`}>
            <Mic className={`w-4 h-4 ${status === "listening" || status === "speaking" ? "animate-pulse" : ""}`} />
            {status === "listening" ? "Listening..." : status === "speaking" ? "Speaking..." : "Click Mic to talk"}
          </div>

          {/* Mic Button */}
          <div className="relative w-80 h-80 flex items-center justify-center">
            {status === "listening" && (
              <>
                <div className="absolute inset-0 rounded-full border border-indigo-500/20 scale-125 animate-ping duration-[3000ms]" />
                <div className="absolute inset-0 rounded-full border border-indigo-500/10 scale-150 animate-ping duration-[3000ms] delay-500" />
              </>
            )}
            <button 
              onClick={() => status === "listening" ? stopRecording() : startRecording()}
              disabled={status === "processing" || status === "speaking" || status === "ended"}
              className={`w-24 h-24 rounded-full flex items-center justify-center transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed ${
                status === "listening" 
                  ? "bg-red-500 hover:bg-red-600 shadow-[0_0_40px_rgba(239,68,68,0.5)] scale-110" 
                  : "bg-indigo-600 hover:bg-indigo-700 shadow-[0_0_40px_rgba(99,102,241,0.4)] hover:scale-105"
              }`}
            >
              <Mic className="w-10 h-10 text-white" />
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
