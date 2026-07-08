"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthStore } from "../../store/useAuthStore";
import { Button } from "@web/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@web/components/ui/card";
import { Input } from "@web/components/ui/input";
import { ActivitySquare, LayoutDashboard, MessageSquare, BarChart3, Settings, Mic, Star, Code2, Clock, Search, Plus, Loader2, Trophy, BrainCircuit, ArrowRight, User } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@web/components/ui/dropdown-menu";

export default function DashboardPage() {
  const router = useRouter();
  const { token, user, logout, _hasHydrated } = useAuthStore();
  const [sessions, setSessions] = useState<any[]>([]);
  const [creating, setCreating] = useState(false);
  const [activeTab, setActiveTab] = useState<"dashboard" | "interviews" | "analytics" | "settings">("dashboard");

  useEffect(() => {
    if (!_hasHydrated) return;
    
    if (!token) {
      router.push("/auth");
      return;
    }

    // Fetch user sessions and their associated scores
    fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/sessions`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setSessions(data);
      })
      .catch(console.error);
  }, [token, router]);

  const handleCreateSession = async (difficulty: 'easy' | 'medium' | 'hard') => {
    setCreating(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/sessions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ role: "Software Engineer", difficulty })
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`Failed to create session: ${res.status} ${text}`);
      }
      const data = await res.json();
      router.push(`/interview/${data.id}`);
    } catch (err) {
      console.error(err);
      setCreating(false);
    }
  };

  // --- Computed Stats ---
  const { completedSessions, avgScore, totalPracticeTime, avgTech, avgComm, avgProb } = useMemo(() => {
    const completed = sessions.filter(s => s.status === 'completed');
    const sessionsWithScores = completed.filter(s => s.scores && s.scores.length > 0);
    
    let totalScore = 0;
    let totalTech = 0;
    let totalComm = 0;
    let totalProb = 0;

    sessionsWithScores.forEach(s => {
      const score = s.scores[0];
      totalScore += score.overall_score || 0;
      totalTech += score.breakdown?.technicalAccuracy || 0;
      totalComm += score.breakdown?.communication || 0;
      totalProb += score.breakdown?.problemSolving || 0;
    });

    const count = sessionsWithScores.length;
    return {
      completedSessions: completed,
      avgScore: count > 0 ? Math.round(totalScore / count) : 0,
      avgTech: count > 0 ? Math.round(totalTech / count) : 0,
      avgComm: count > 0 ? Math.round(totalComm / count) : 0,
      avgProb: count > 0 ? Math.round(totalProb / count) : 0,
      totalPracticeTime: completed.length * 10, // Approx 10 mins per completed session
    };
  }, [sessions]);

  // --- Renders ---
  const renderDashboard = () => (
    <>
      <div className="flex justify-between items-end mb-10">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Dashboard Overview</h1>
          <p className="text-slate-400">Welcome back, {user?.displayName || "Guest"}. Here's your recent activity.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-10">
        <Card className="bg-slate-900/50 border-slate-800 backdrop-blur-xl">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-slate-400 uppercase tracking-widest">Total Interviews</CardTitle>
            <Mic className="w-5 h-5 text-indigo-400" />
          </CardHeader>
          <CardContent><div className="text-3xl font-bold text-white mb-1">{sessions.length}</div></CardContent>
        </Card>
        
        <Card className="bg-slate-900/50 border-slate-800 backdrop-blur-xl">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-slate-400 uppercase tracking-widest">Completed</CardTitle>
            <Star className="w-5 h-5 text-amber-400" />
          </CardHeader>
          <CardContent><div className="text-3xl font-bold text-white mb-1">{completedSessions.length}</div></CardContent>
        </Card>

        <Card className="bg-slate-900/50 border-slate-800 backdrop-blur-xl">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-slate-400 uppercase tracking-widest">Avg Score</CardTitle>
            <Trophy className="w-5 h-5 text-emerald-400" />
          </CardHeader>
          <CardContent><div className="text-3xl font-bold text-white mb-1">{avgScore > 0 ? `${avgScore}/100` : "N/A"}</div></CardContent>
        </Card>

        <Card className="bg-slate-900/50 border-slate-800 backdrop-blur-xl">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-slate-400 uppercase tracking-widest">Practice Time</CardTitle>
            <Clock className="w-5 h-5 text-purple-400" />
          </CardHeader>
          <CardContent><div className="text-3xl font-bold text-white mb-1">{totalPracticeTime} min</div></CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 bg-slate-900/50 border-slate-800 backdrop-blur-xl min-h-[350px] flex flex-col">
          <CardHeader>
            <CardTitle className="text-lg">Recent Sessions</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 mt-4">
            {sessions.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-slate-500 gap-2 py-10">
                <ActivitySquare className="w-8 h-8 opacity-50" />
                No sessions yet. Click "New Interview" to start!
              </div>
            ) : (
              <div className="space-y-4">
                {sessions.slice(0, 5).map(session => (
                  <div key={session.id} className="flex items-center justify-between p-4 bg-slate-900/50 border border-slate-800 rounded-xl">
                    <div>
                      <div className="font-medium text-slate-200 capitalize">{session.difficulty} DSA Interview</div>
                      <div className="text-xs text-slate-500 mt-1">{new Date(session.started_at).toLocaleString()}</div>
                    </div>
                    <div className="flex items-center gap-4">
                      {session.scores && session.scores[0] && (
                        <div className="text-sm font-bold text-emerald-400">Score: {session.scores[0].overall_score}</div>
                      )}
                      <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                        session.status === 'completed' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                        session.status === 'in_progress' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                        'bg-slate-800 text-slate-400 border border-slate-700'
                      }`}>
                        {session.status.replace('_', ' ')}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="bg-slate-900/50 border-slate-800 backdrop-blur-xl">
          <CardHeader>
            <CardTitle className="text-lg">Average Skills</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 mt-4">
            {[
              { name: "Technical Accuracy", score: avgTech, color: "bg-emerald-500", textClass: "text-emerald-400" },
              { name: "Problem Solving", score: avgProb, color: "bg-purple-500", textClass: "text-purple-400" },
              { name: "Communication", score: avgComm, color: "bg-blue-500", textClass: "text-blue-400" },
            ].map((skill) => (
              <div key={skill.name}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-slate-300">{skill.name}</span>
                  <span className={`text-sm font-bold ${skill.textClass}`}>{skill.score}%</span>
                </div>
                <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div className={`h-full ${skill.color} rounded-full transition-all`} style={{ width: `${skill.score}%` }} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </>
  );

  const renderInterviews = () => (
    <>
      <div className="flex justify-between items-end mb-10">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Interview History</h1>
          <p className="text-slate-400">Review your past performance and detailed feedback.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {completedSessions.length === 0 ? (
          <div className="col-span-full text-center text-slate-500 py-12">No completed interviews with feedback yet.</div>
        ) : (
          completedSessions.map(session => {
            const score = session.scores?.[0];
            return (
              <Card key={session.id} className="bg-slate-900/50 border-slate-800 backdrop-blur-xl flex flex-col">
                <CardHeader className="pb-3 border-b border-slate-800">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg capitalize text-indigo-400">{session.difficulty} DSA</CardTitle>
                      <CardDescription className="text-xs mt-1">{new Date(session.started_at).toLocaleDateString()}</CardDescription>
                    </div>
                    {score ? (
                      <div className="w-12 h-12 rounded-full border-4 border-slate-800 flex items-center justify-center font-black text-white relative">
                        <svg className="absolute inset-0 w-full h-full -rotate-90">
                          <circle cx="20" cy="20" r="18" className="stroke-slate-800 stroke-[4px] fill-none" />
                          <circle cx="20" cy="20" r="18" className="stroke-indigo-500 stroke-[4px] fill-none" strokeDasharray="113.097" strokeDashoffset={113.097 - (113.097 * score.overall_score) / 100} />
                        </svg>
                        <span className="z-10 text-sm">{score.overall_score}</span>
                      </div>
                    ) : (
                      <div className="text-xs text-slate-500">No Score</div>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="flex-1 py-4 text-sm text-slate-300">
                  {score?.feedback_summary ? (
                    <p className="line-clamp-4">{score.feedback_summary}</p>
                  ) : (
                    <p className="italic text-slate-500">Feedback is still processing...</p>
                  )}
                </CardContent>
                <CardFooter className="pt-0 border-t border-slate-800/50 mt-auto">
                  {score && (
                    <Button variant="ghost" className="w-full text-indigo-400 hover:text-indigo-300 hover:bg-indigo-500/10 mt-4" onClick={() => router.push(`/interview/${session.id}/results`)}>
                      View Full Results <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  )}
                </CardFooter>
              </Card>
            );
          })
        )}
      </div>
    </>
  );

  const renderAnalytics = () => (
    <>
      <div className="mb-10">
        <h1 className="text-3xl font-bold tracking-tight mb-2">Detailed Analytics</h1>
        <p className="text-slate-400">A deep dive into your technical and soft skills.</p>
      </div>

      <Card className="bg-slate-900/50 border-slate-800 backdrop-blur-xl mb-6">
        <CardHeader>
          <CardTitle>Skill Progression Matrix</CardTitle>
          <CardDescription>Average performance across your completed sessions</CardDescription>
        </CardHeader>
        <CardContent className="space-y-8 py-6">
          <div className="space-y-3">
            <div className="flex justify-between items-center"><span className="flex items-center gap-2"><Code2 className="w-5 h-5 text-emerald-400"/> Technical Accuracy</span><span className="font-bold">{avgTech}%</span></div>
            <div className="h-4 bg-slate-800 rounded-full overflow-hidden"><div className="h-full bg-emerald-500" style={{ width: `${avgTech}%` }} /></div>
            <p className="text-xs text-slate-500">Measures code correctness, complexity awareness, and edge case handling.</p>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between items-center"><span className="flex items-center gap-2"><BrainCircuit className="w-5 h-5 text-purple-400"/> Problem Solving</span><span className="font-bold">{avgProb}%</span></div>
            <div className="h-4 bg-slate-800 rounded-full overflow-hidden"><div className="h-full bg-purple-500" style={{ width: `${avgProb}%` }} /></div>
            <p className="text-xs text-slate-500">Measures ability to design efficient algorithms and break down complex logic.</p>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between items-center"><span className="flex items-center gap-2"><MessageSquare className="w-5 h-5 text-blue-400"/> Communication</span><span className="font-bold">{avgComm}%</span></div>
            <div className="h-4 bg-slate-800 rounded-full overflow-hidden"><div className="h-full bg-blue-500" style={{ width: `${avgComm}%` }} /></div>
            <p className="text-xs text-slate-500">Measures clarity of thought process, continuous verbalization, and responding to hints.</p>
          </div>
        </CardContent>
      </Card>
    </>
  );

  const renderSettings = () => (
    <>
      <div className="mb-10">
        <h1 className="text-3xl font-bold tracking-tight mb-2">Account Settings</h1>
        <p className="text-slate-400">Manage your profile and preferences.</p>
      </div>

      <Card className="bg-slate-900/50 border-slate-800 backdrop-blur-xl max-w-2xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><User className="w-5 h-5 text-indigo-400" /> Profile Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-400">Display Name</label>
            <Input value={user?.display_name || ""} disabled className="bg-slate-950 border-slate-800 text-slate-300" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-400">Email Address</label>
            <Input value={user?.email || ""} disabled className="bg-slate-950 border-slate-800 text-slate-300" />
          </div>
          <div className="pt-4">
            <Button variant="outline" className="border-slate-800 bg-slate-900 text-slate-300" disabled>Save Changes (Coming Soon)</Button>
          </div>
        </CardContent>
      </Card>
    </>
  );

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-50 font-sans selection:bg-indigo-500/30">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900/50 border-r border-white/10 p-6 flex flex-col justify-between z-10">
        <div className="space-y-8">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-500/20 p-2 rounded-xl border border-indigo-500/30 shadow-lg shadow-indigo-500/20">
              <ActivitySquare className="w-6 h-6 text-indigo-400" />
            </div>
            <div>
              <div className="font-bold text-lg bg-gradient-to-br from-indigo-400 to-purple-400 bg-clip-text text-transparent">
                Intervieww.ai
              </div>
            </div>
          </div>

          <nav className="space-y-2">
            {[
              { id: "dashboard", icon: LayoutDashboard, label: "Dashboard" },
              { id: "interviews", icon: MessageSquare, label: "Interviews" },
              { id: "analytics", icon: BarChart3, label: "Analytics" },
              { id: "settings", icon: Settings, label: "Settings" },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as any)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                  activeTab === item.id 
                    ? "bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 shadow-inner" 
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 border border-transparent"
                }`}
              >
                <item.icon className={`w-5 h-5 transition-colors ${activeTab === item.id ? "text-indigo-400" : ""}`} />
                {item.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="space-y-4">
          <div className="px-4 py-3 bg-slate-950/80 rounded-xl border border-white/5 flex items-center justify-between shadow-inner">
            <div className="text-sm font-medium text-slate-300 truncate pr-2">{user?.display_name || "User"}</div>
            <button onClick={() => { logout(); router.push('/auth'); }} className="text-xs text-red-400/80 hover:text-red-400 transition-colors">Logout</button>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button disabled={creating} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-lg shadow-indigo-500/20 transition-transform active:scale-95">
                {creating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Plus className="w-4 h-4 mr-2" />}
                New Interview
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 bg-slate-900 border-slate-800 text-slate-200 shadow-xl shadow-black/50">
              <DropdownMenuLabel>Select Difficulty</DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-slate-800" />
              <DropdownMenuItem onClick={() => handleCreateSession('easy')} className="focus:bg-slate-800 focus:text-indigo-400 cursor-pointer">
                Easy (Warmup)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleCreateSession('medium')} className="focus:bg-slate-800 focus:text-indigo-400 cursor-pointer">
                Medium (Standard)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleCreateSession('hard')} className="focus:bg-slate-800 focus:text-indigo-400 cursor-pointer">
                Hard (Advanced)
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-10 overflow-y-auto relative">
        {/* Ambient background blob */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-500/5 blur-[150px] rounded-full pointer-events-none -z-10" />
        
        {activeTab === "dashboard" && renderDashboard()}
        {activeTab === "interviews" && renderInterviews()}
        {activeTab === "analytics" && renderAnalytics()}
        {activeTab === "settings" && renderSettings()}
      </main>
    </div>
  );
}
