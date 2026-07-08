import Link from "next/link";
import { Button } from "@web/components/ui/button";
import { Input } from "@web/components/ui/input";
import { ArrowRight, Mic, BrainCircuit, ActivitySquare, Bot } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 relative overflow-hidden font-sans selection:bg-indigo-500/30">
      {/* ── Ambient Background Glow ─── */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-[1000px] h-[500px] opacity-30 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 to-purple-500 blur-[100px] rounded-full mix-blend-screen" />
      </div>

      {/* ── Navigation ─── */}
      <nav className="relative z-50 border-b border-white/10 bg-slate-950/50 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-500/20 p-1.5 rounded-lg border border-indigo-500/30">
              <ActivitySquare className="w-5 h-5 text-indigo-400" />
            </div>
            <span className="font-bold text-lg tracking-tight">Intervieww.ai</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-white transition-colors">How it Works</a>
            <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/auth" className="text-sm font-medium text-slate-300 hover:text-white transition-colors hidden sm:block">
              Sign In
            </Link>
            <Button asChild className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-full px-6">
              <Link href="/auth">Start Free</Link>
            </Button>
          </div>
        </div>
      </nav>

      {/* ── Hero Section ─── */}
      <main className="relative z-10 flex flex-col items-center pt-24 pb-16 px-6">
        <section className="max-w-5xl mx-auto w-full text-center flex flex-col items-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-indigo-500/30 bg-indigo-500/10 text-indigo-300 text-xs font-medium mb-8 backdrop-blur-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
            Powered by Mistral Large
          </div>
          
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight leading-[1.1] mb-6">
            Ace Your Next <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-indigo-400 animate-gradient-x">
              Interview with AI
            </span>
          </h1>
          
          <p className="text-lg md:text-xl text-slate-400 max-w-2xl mb-10 leading-relaxed">
            Practice with a realistic voice-first AI interviewer. Get instant
            feedback on your answers, communication, and pacing to land your dream job.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <Button asChild size="lg" className="bg-white text-slate-950 hover:bg-slate-200 rounded-full px-8 h-14 text-lg font-semibold group">
              <Link href="/auth">
                Start Practicing Free
                <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </Button>
          </div>

          {/* Hero Mockup */}
          <div className="mt-20 w-full max-w-3xl perspective-1000">
            <div className="relative rounded-2xl border border-white/10 bg-slate-900/50 backdrop-blur-xl shadow-2xl overflow-hidden transform-gpu transition-all hover:scale-[1.02] duration-500 group">
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-purple-500/5" />
              
              <div className="relative p-6">
                {/* Top bar */}
                <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center">
                      <Bot className="w-5 h-5 text-indigo-400" />
                    </div>
                    <div className="text-left">
                      <div className="font-semibold text-sm text-slate-200">SDE - Data Structures</div>
                      <div className="text-xs text-slate-500">AI Interviewer • 12:45</div>
                    </div>
                  </div>
                  <div className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.5)]" />
                </div>

                {/* Transcripts */}
                <div className="space-y-4">
                  <div className="bg-slate-800/50 border border-white/5 rounded-2xl rounded-tl-sm p-4 text-sm text-slate-300 mr-12 leading-relaxed">
                    "Can you walk me through your approach to optimizing React
                    rendering performance in a large-scale application?"
                  </div>
                  <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-2xl rounded-tr-sm p-4 text-sm text-indigo-100 ml-12 leading-relaxed shadow-[0_0_15px_rgba(99,102,241,0.05)]">
                    "Sure. I typically start by using the React Profiler to
                    identify bottlenecks. Then I look into..."
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Logos Section ─── */}
        <section className="w-full max-w-5xl mx-auto mt-32 text-center border-y border-white/5 py-12">
          <p className="text-sm font-medium text-slate-500 uppercase tracking-widest mb-8">
            Powered by industry leaders
          </p>
          <div className="flex flex-wrap justify-center items-center gap-x-12 gap-y-8 grayscale opacity-50 hover:grayscale-0 transition-all duration-500">
            {["NVIDIA", "Deepgram", "Supabase", "Next.js"].map((name) => (
              <span key={name} className="text-xl font-bold tracking-tighter text-slate-300">{name}</span>
            ))}
          </div>
        </section>

        {/* ── Features ─── */}
        <section id="features" className="w-full max-w-6xl mx-auto mt-32">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-4">Beyond Simple Mock Interviews</h2>
            <p className="text-slate-400 max-w-2xl mx-auto text-lg">
              Our system listens, analyzes, and responds in real-time, providing
              an unparalleled simulation of high-stakes technical interviews.
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: Mic,
                title: "Voice-First AI",
                desc: "Ultra-low latency conversational AI that feels just like talking to a human recruiter. Interruptions handled naturally.",
                colorClass: "text-blue-400",
                bgClass: "bg-blue-500/10 border-blue-500/20"
              },
              {
                icon: BrainCircuit,
                title: "Deep Reasoning",
                desc: "Powered by Mistral Large to accurately evaluate complex technical answers, coding architecture, and system design logic.",
                colorClass: "text-purple-400",
                bgClass: "bg-purple-500/10 border-purple-500/20"
              },
              {
                icon: ActivitySquare,
                title: "Instant Feedback",
                desc: "Get a comprehensive breakdown of your performance, including tone analysis, clarity scoring, and suggested better answers.",
                colorClass: "text-emerald-400",
                bgClass: "bg-emerald-500/10 border-emerald-500/20"
              },
            ].map((feat) => (
              <div key={feat.title} className="rounded-2xl border border-white/10 bg-slate-900/50 p-8 hover:bg-slate-800/50 transition-colors">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center border ${feat.bgClass} mb-6`}>
                  <feat.icon className={`w-6 h-6 ${feat.colorClass}`} />
                </div>
                <h3 className="text-xl font-bold mb-3">{feat.title}</h3>
                <p className="text-slate-400 leading-relaxed">{feat.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── How It Works ─── */}
        <section id="how-it-works" className="w-full max-w-5xl mx-auto mt-32">
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-center mb-16">How it Works</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { num: "01", title: "Choose Level", desc: "Select your desired DSA difficulty: Easy, Medium, or Hard." },
              { num: "02", title: "Have Conversation", desc: "Engage in a live, voice-to-voice 30-minute interview session." },
              { num: "03", title: "Get Score", desc: "Review detailed analytics, transcription, and actionable tips." },
            ].map((step) => (
              <div key={step.num} className="relative p-6 rounded-2xl border border-white/5 bg-slate-900/30">
                <div className="text-5xl font-black text-white/5 absolute -top-6 -left-2 tracking-tighter">
                  {step.num}
                </div>
                <div className="relative z-10 pt-4">
                  <h4 className="text-lg font-bold mb-2">{step.title}</h4>
                  <p className="text-slate-400 text-sm leading-relaxed">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── CTA Section ─── */}
        <section className="w-full max-w-4xl mx-auto mt-32 relative">
          <div className="absolute inset-0 bg-indigo-500/10 blur-[100px] rounded-full" />
          <div className="relative rounded-3xl border border-indigo-500/20 bg-slate-900/80 backdrop-blur-xl p-12 text-center shadow-2xl">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Ready to nail your next interview?
            </h2>
            <p className="text-slate-400 text-lg mb-8 max-w-xl mx-auto">
              Join 10,000+ candidates who improved their interview success rate by
              60% with AI practice.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Input 
                type="email" 
                placeholder="Enter your email" 
                className="max-w-xs h-12 bg-slate-950 border-slate-800 text-white placeholder:text-slate-500 focus-visible:ring-indigo-500 rounded-full px-6"
              />
              <Button size="lg" className="bg-indigo-600 hover:bg-indigo-700 text-white h-12 rounded-full px-8 w-full sm:w-auto">
                Get Early Access
              </Button>
            </div>
          </div>
        </section>
      </main>

      {/* ── Footer ─── */}
      <footer className="border-t border-white/10 mt-20 bg-slate-950">
        <div className="max-w-7xl mx-auto px-6 py-12 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2 text-slate-300">
            <ActivitySquare className="w-5 h-5 text-indigo-500" />
            <span className="font-semibold tracking-tight">Intervieww.ai</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-slate-500">
            <a href="#" className="hover:text-slate-300 transition-colors">Privacy</a>
            <a href="#" className="hover:text-slate-300 transition-colors">Terms</a>
            <a href="#" className="hover:text-slate-300 transition-colors">Twitter</a>
          </div>
          <span className="text-sm text-slate-600">
            © 2024 Intervieww.ai. All rights reserved.
          </span>
        </div>
      </footer>
    </div>
  );
}
