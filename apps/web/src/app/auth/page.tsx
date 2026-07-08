"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@web/components/ui/button";
import { Input } from "@web/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@web/components/ui/card";
import { Mail, Lock, User, ActivitySquare } from "lucide-react";
import Link from "next/link";
import { supabase } from "../../utils/supabase";

export default function AuthPage() {
  const [activeTab, setActiveTab] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (activeTab === "signin") {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInError) throw signInError;
      } else {
        const { error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: name,
            }
          }
        });
        if (signUpError) throw signUpError;
      }
      
      // Zustand listener handles the redirect logic via global state if needed,
      // but let's push directly to dashboard for immediate feedback.
      router.push("/dashboard");
    } catch (err: any) {
      setError(err?.message || (typeof err === 'object' ? JSON.stringify(err) : String(err)));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleOAuth = async () => {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: typeof window !== 'undefined' ? `${window.location.origin}/dashboard` : undefined
        }
      });
      if (error) throw error;
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center bg-slate-950 p-4 relative overflow-hidden selection:bg-indigo-500/30">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-indigo-500/10 blur-[120px] rounded-full pointer-events-none" />

      <main className="w-full max-w-md relative z-10 flex flex-col items-center">
        <Link href="/" className="flex items-center gap-2 mb-8 group">
          <div className="bg-indigo-500/20 p-2 rounded-xl border border-indigo-500/30 group-hover:bg-indigo-500/30 transition-colors">
            <ActivitySquare className="w-6 h-6 text-indigo-400" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Intervieww.ai</h1>
        </Link>

        <Card className="w-full bg-slate-900/50 backdrop-blur-xl border-slate-800 shadow-2xl">
          <CardHeader className="space-y-1 pb-4">
            <div className="flex bg-slate-950/50 p-1 rounded-lg border border-slate-800 mb-6">
              <button
                className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${
                  activeTab === "signin" 
                    ? "bg-slate-800 text-white shadow-sm" 
                    : "text-slate-400 hover:text-slate-300"
                }`}
                onClick={() => { setActiveTab("signin"); setError(null); }}
              >
                Sign In
              </button>
              <button
                className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${
                  activeTab === "signup" 
                    ? "bg-slate-800 text-white shadow-sm" 
                    : "text-slate-400 hover:text-slate-300"
                }`}
                onClick={() => { setActiveTab("signup"); setError(null); }}
              >
                Sign Up
              </button>
            </div>
            <CardTitle className="text-2xl font-bold text-white">
              {activeTab === "signin" ? "Welcome back" : "Create an account"}
            </CardTitle>
            <CardDescription className="text-slate-400">
              {activeTab === "signin" 
                ? "Enter your email and password to access your account" 
                : "Enter your details below to create your account"}
            </CardDescription>
          </CardHeader>

          <CardContent>
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm p-3 rounded-lg mb-6 text-center">
                {error}
              </div>
            )}

            <form onSubmit={handleAuth} className="space-y-4">
              {activeTab === "signup" && (
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                    <Input
                      type="text"
                      placeholder="Jane Doe"
                      className="pl-9 bg-slate-950 border-slate-800 text-white focus-visible:ring-indigo-500"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Email address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                  <Input
                    type="email"
                    placeholder="name@company.com"
                    className="pl-9 bg-slate-950 border-slate-800 text-white focus-visible:ring-indigo-500"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-slate-300">Password</label>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                  <Input
                    type="password"
                    placeholder="••••••••"
                    className="pl-9 bg-slate-950 border-slate-800 text-white focus-visible:ring-indigo-500 tracking-widest"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>

              <Button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white mt-6" disabled={loading}>
                {loading 
                  ? (activeTab === "signin" ? "Signing in..." : "Creating Account...") 
                  : (activeTab === "signin" ? "Sign In" : "Create Account")}
              </Button>
            </form>

            <div className="mt-6 flex items-center gap-4 before:h-px before:flex-1 before:bg-slate-800 after:h-px after:flex-1 after:bg-slate-800">
              <span className="text-xs text-slate-500 uppercase tracking-wider">Or</span>
            </div>

            <Button onClick={handleGoogleOAuth} variant="outline" className="w-full mt-6 bg-transparent border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white" type="button">
              <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
              </svg>
              Continue with Google
            </Button>
          </CardContent>

          <CardFooter className="flex justify-center">
            <p className="text-xs text-slate-500 text-center">
              By continuing, you agree to our{" "}
              <a href="#" className="text-indigo-400 hover:underline">Terms of Service</a> and{" "}
              <a href="#" className="text-indigo-400 hover:underline">Privacy Policy</a>.
            </p>
          </CardFooter>
        </Card>
      </main>
    </div>
  );
}
