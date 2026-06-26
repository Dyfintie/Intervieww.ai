"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "../../store/useAuthStore";
import { Button } from "@web/components/ui/button";
import { Card, CardContent } from "@web/components/ui/card";
import { Input } from "@web/components/ui/input";
import { ActivitySquare, LayoutDashboard, MessageSquare, BarChart3, Settings, Bot, Loader2 } from "lucide-react";
import Link from "next/link";

export default function InterviewSetupPage() {
  const [role, setRole] = useState("Software Development Engineer (SDE)");
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard">("medium");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { token } = useAuthStore();

  const handleStart = async () => {
    if (!token) {
      router.push("/auth");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/sessions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ role, difficulty }),
      });

      if (!res.ok) {
        throw new Error("Failed to create session");
      }

      const session = await res.json();
      router.push(`/interview/${session.id}`);
    } catch (err) {
      console.error(err);
      alert("Failed to start interview.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-50 font-sans selection:bg-indigo-500/30">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900/50 border-r border-white/10 p-6 flex flex-col justify-between">
        <div className="space-y-8">
          <Link href="/dashboard" className="flex items-center gap-3">
            <div className="bg-indigo-500/20 p-2 rounded-xl border border-indigo-500/30">
              <ActivitySquare className="w-6 h-6 text-indigo-400" />
            </div>
            <div>
              <div className="font-bold text-lg bg-gradient-to-br from-indigo-400 to-purple-400 bg-clip-text text-transparent">
                Intervieww.ai
              </div>
              <div className="text-xs text-slate-500 font-medium tracking-wide uppercase">AI Assistant</div>
            </div>
          </Link>

          <nav className="space-y-2">
            {[
              { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard" },
              { icon: MessageSquare, label: "Interviews", href: "/interview", active: true },
              { icon: BarChart3, label: "Analytics", href: "#" },
              { icon: Settings, label: "Settings", href: "#" },
            ].map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  item.active 
                    ? "bg-indigo-500/10 text-indigo-300 border border-indigo-500/20" 
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
                }`}
              >
                <item.icon className={`w-5 h-5 ${item.active ? "text-indigo-400" : ""}`} />
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-10 overflow-y-auto">
        <div className="max-w-3xl">
          <h1 className="text-3xl font-bold tracking-tight mb-2">New Interview Session</h1>
          <p className="text-slate-400 mb-12">
            Configure your AI simulation parameters to begin the assessment.
          </p>

          <div className="space-y-10">
            {/* Role Selector */}
            <section>
              <h3 className="text-lg font-semibold mb-4 text-slate-200">Target Role</h3>
              <Card className="bg-slate-900/50 border-slate-800 backdrop-blur-xl">
                <CardContent className="p-6">
                  <Input 
                    type="text" 
                    value={role}
                    readOnly
                    disabled
                    className="bg-slate-950 border-slate-800 text-slate-400 opacity-70 cursor-not-allowed text-base h-12"
                  />
                </CardContent>
              </Card>
            </section>

            {/* Difficulty Selector */}
            <section>
              <h3 className="text-lg font-semibold mb-4 text-slate-200">Difficulty Level</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {(["easy", "medium", "hard"] as const).map((level) => (
                  <Card 
                    key={level}
                    onClick={() => setDifficulty(level)}
                    className={`cursor-pointer transition-all duration-200 ${
                      difficulty === level 
                        ? "bg-indigo-500/10 border-indigo-500 ring-1 ring-indigo-500" 
                        : "bg-slate-900/50 border-slate-800 hover:bg-slate-800/50 hover:border-slate-700"
                    }`}
                  >
                    <CardContent className="p-6 text-center">
                      <div className="font-bold text-lg mb-1 capitalize text-slate-200">{level}</div>
                      <div className="text-sm text-slate-500">
                        {level === "easy" ? "Basic Arrays/Strings" : level === "medium" ? "Standard Algorithms" : "Complex Data Structures"}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>

            {/* Start Button */}
            <Button 
              onClick={handleStart}
              disabled={loading}
              size="lg"
              className="bg-indigo-600 hover:bg-indigo-700 text-white h-14 px-8 rounded-full text-lg shadow-lg shadow-indigo-500/20"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-3 animate-spin" />
                  Starting...
                </>
              ) : (
                <>
                  <Bot className="w-5 h-5 mr-3" />
                  Start Interview
                </>
              )}
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
