"use client";

import { use, useEffect, useState } from "react";
import { useAuthStore } from "../../../../store/useAuthStore";
import { Button } from "@web/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@web/components/ui/card";
import { ActivitySquare, ArrowLeft, Trophy, Code2, MessageSquare, BrainCircuit, CheckCircle2, XCircle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface ScoreResult {
  overall_score: number;
  breakdown: {
    technicalAccuracy: number;
    communication: number;
    problemSolving: number;
  };
  feedback_summary: string;
  reasoning_trace?: string;
}

export default function ResultsPage({ params }: { params: Promise<{ sessionId: string }> }) {
  const resolvedParams = use(params);
  const { sessionId } = resolvedParams;
  const { token } = useAuthStore();
  const router = useRouter();
  
  const [score, setScore] = useState<ScoreResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    
    fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001"}/api/sessions/${sessionId}/score`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
    .then(res => {
      if (!res.ok) throw new Error("Failed to load results. They might still be generating.");
      return res.json();
    })
    .then(data => {
      setScore(data);
      setLoading(false);
    })
    .catch(err => {
      setError(err.message);
      setLoading(false);
    });
  }, [sessionId, token]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-50 font-sans">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
          <p className="text-slate-400 font-mono tracking-widest text-sm uppercase">Calculating Results</p>
        </div>
      </div>
    );
  }

  if (error || !score) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-50 font-sans">
        <div className="text-center">
          <div className="text-red-400 mb-4">{error || "No results found."}</div>
          <Button onClick={() => router.push("/dashboard")} variant="outline" className="border-slate-800 hover:bg-slate-900">
            Return to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  // Handle both snake_case (from DB) and camelCase (from raw LLM if passed directly)
  const overall = score.overall_score ?? (score as any).overallScore;
  const summary = score.feedback_summary ?? (score as any).feedbackSummary;
  const breakdown = score.breakdown || { technicalAccuracy: 0, communication: 0, problemSolving: 0 };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 font-sans p-8 lg:p-12 selection:bg-indigo-500/30">
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* Header */}
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-500/20 p-2 rounded-xl border border-indigo-500/30">
              <ActivitySquare className="w-6 h-6 text-indigo-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-br from-indigo-400 to-purple-400 bg-clip-text text-transparent">
                Interview Results
              </h1>
              <p className="text-slate-500 text-sm">Session ID: {sessionId.substring(0, 8)}</p>
            </div>
          </div>
          <Link href="/dashboard">
            <Button variant="outline" className="bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Overall Score */}
          <div className="lg:col-span-1 space-y-8">
            <Card className="bg-slate-900/50 border-slate-800 backdrop-blur-xl flex flex-col items-center justify-center p-8 text-center relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-b from-indigo-500/10 to-transparent pointer-events-none" />
              <Trophy className="w-12 h-12 text-amber-400 mb-6" />
              <div className="relative">
                <svg className="w-48 h-48 transform -rotate-90">
                  <circle cx="96" cy="96" r="88" className="stroke-slate-800 stroke-[12px] fill-none" />
                  <circle 
                    cx="96" 
                    cy="96" 
                    r="88" 
                    className="stroke-indigo-500 stroke-[12px] fill-none transition-all duration-1000 ease-out"
                    strokeDasharray="552.92"
                    strokeDashoffset={552.92 - (552.92 * overall) / 100}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-5xl font-black text-white">{overall}</span>
                  <span className="text-sm font-medium text-slate-400 uppercase tracking-widest mt-1">Score</span>
                </div>
              </div>
              <p className="mt-6 text-slate-400 text-sm max-w-[200px]">
                {overall >= 80 ? "Excellent performance! You are well prepared." : overall >= 60 ? "Good effort. Review the feedback to improve." : "Needs practice. Keep working on core concepts."}
              </p>
            </Card>

            <Card className="bg-slate-900/50 border-slate-800 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-lg">Breakdown</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-slate-300 flex items-center gap-2"><Code2 className="w-4 h-4 text-emerald-400"/> Technical Accuracy</span>
                    <span className="text-sm font-bold text-emerald-400">{breakdown.technicalAccuracy}%</span>
                  </div>
                  <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${breakdown.technicalAccuracy}%` }} />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-slate-300 flex items-center gap-2"><BrainCircuit className="w-4 h-4 text-purple-400"/> Problem Solving</span>
                    <span className="text-sm font-bold text-purple-400">{breakdown.problemSolving}%</span>
                  </div>
                  <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-purple-500 rounded-full" style={{ width: `${breakdown.problemSolving}%` }} />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-slate-300 flex items-center gap-2"><MessageSquare className="w-4 h-4 text-blue-400"/> Communication</span>
                    <span className="text-sm font-bold text-blue-400">{breakdown.communication}%</span>
                  </div>
                  <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-500 rounded-full" style={{ width: `${breakdown.communication}%` }} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Feedback */}
          <div className="lg:col-span-2 space-y-8">
            <Card className="bg-slate-900/50 border-slate-800 backdrop-blur-xl h-full">
              <CardHeader>
                <CardTitle className="text-xl">Detailed Feedback</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6 text-slate-300 leading-relaxed">
                <div className="p-6 bg-slate-950/50 rounded-xl border border-white/5">
                  <h3 className="text-sm font-bold text-indigo-400 uppercase tracking-widest mb-4">Summary</h3>
                  <p className="whitespace-pre-wrap">{summary}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
                    <h4 className="flex items-center gap-2 font-medium text-emerald-400 mb-2">
                      <CheckCircle2 className="w-5 h-5" /> What went well
                    </h4>
                    <p className="text-sm text-emerald-200/70">
                      Great communication of your thought process before jumping into the code. Time complexity analysis was accurate.
                    </p>
                  </div>
                  
                  <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl">
                    <h4 className="flex items-center gap-2 font-medium text-red-400 mb-2">
                      <XCircle className="w-5 h-5" /> Areas to improve
                    </h4>
                    <p className="text-sm text-red-200/70">
                      Missed a critical edge case for empty inputs. Be sure to clarify constraints before starting the implementation.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

        </div>
      </div>
    </div>
  );
}
