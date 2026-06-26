"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "../../../../store/useAuthStore";
import type { SessionWithTurns } from "@intervieww/shared";

export default function InterviewReportPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const resolvedParams = use(params);
  const { sessionId } = resolvedParams;
  const [session, setSession] = useState<SessionWithTurns | null>(null);
  const [loading, setLoading] = useState(true);
  const { token } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!token) {
      router.push("/auth");
      return;
    }

    const fetchSession = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/sessions/${sessionId}`, {
          headers: { "Authorization": `Bearer ${token}` }
        });
        if (!res.ok) throw new Error("Failed to fetch session");
        const data = await res.json();
        setSession(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchSession();
  }, [sessionId, token, router]);

  if (loading) return <div style={{ padding: "48px" }}>Loading report...</div>;
  if (!session) return <div style={{ padding: "48px" }}>Session not found.</div>;

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <header className="glass-panel" style={{
        padding: "16px 48px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        borderTop: "none", borderLeft: "none", borderRight: "none"
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <span className="material-symbols-outlined filled" style={{ color: "var(--primary)" }}>graphic_eq</span>
          <h2 style={{ fontWeight: 600, fontSize: "18px" }}>Interview Report</h2>
        </div>
        <button onClick={() => router.push("/dashboard")} className="btn-secondary" style={{ padding: "8px 16px" }}>
          Back to Dashboard
        </button>
      </header>

      <main style={{ flex: 1, padding: "48px", maxWidth: "900px", margin: "0 auto", width: "100%" }}>
        <h1 className="text-headline-lg" style={{ marginBottom: "8px" }}>Performance Overview</h1>
        <p style={{ color: "var(--text-secondary)", marginBottom: "48px" }}>
          {session.role} • {session.difficulty} • {new Date(session.started_at).toLocaleDateString()}
        </p>

        {/* Mocked Score Cards — these would typically come from the scores table in Phase 6 */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "24px", marginBottom: "48px" }}>
          <div className="glass-panel" style={{ padding: "24px", borderRadius: "var(--radius-xl)", textAlign: "center" }}>
            <div style={{ fontSize: "14px", color: "var(--text-secondary)", marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.05em" }}>Overall Score</div>
            <div style={{ fontSize: "48px", fontWeight: 700, color: "var(--success-emerald)" }}>82</div>
          </div>
          <div className="glass-panel" style={{ padding: "24px", borderRadius: "var(--radius-xl)", textAlign: "center" }}>
            <div style={{ fontSize: "14px", color: "var(--text-secondary)", marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.05em" }}>Technical Depth</div>
            <div style={{ fontSize: "48px", fontWeight: 700, color: "var(--primary)" }}>88</div>
          </div>
          <div className="glass-panel" style={{ padding: "24px", borderRadius: "var(--radius-xl)", textAlign: "center" }}>
            <div style={{ fontSize: "14px", color: "var(--text-secondary)", marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.05em" }}>Communication</div>
            <div style={{ fontSize: "48px", fontWeight: 700, color: "var(--warning-amber)" }}>76</div>
          </div>
        </div>

        <section className="glass-panel" style={{ padding: "32px", borderRadius: "var(--radius-xl)", marginBottom: "48px" }}>
          <h3 style={{ fontWeight: 600, fontSize: "20px", marginBottom: "16px" }}>Feedback Summary</h3>
          <p style={{ color: "var(--text-secondary)", lineHeight: "1.6" }}>
            You demonstrated a strong understanding of fundamental concepts for the {session.role} position. 
            Your technical explanations were accurate, particularly when discussing complex architectures. 
            However, there is room for improvement in your communication clarity—you tend to ramble when explaining 
            trade-offs. Try structuring your answers using the STAR method to be more concise.
          </p>
        </section>

        <section>
          <h3 style={{ fontWeight: 600, fontSize: "20px", marginBottom: "24px" }}>Transcript Review</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
            {session.turns.map((turn, idx) => (
              <div key={idx} className="glass-panel" style={{ padding: "24px", borderRadius: "var(--radius-lg)" }}>
                <div style={{ marginBottom: "16px", paddingBottom: "16px", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                  <div style={{ fontSize: "12px", color: "var(--primary)", textTransform: "uppercase", marginBottom: "8px", letterSpacing: "0.05em", fontWeight: 600 }}>Interviewer</div>
                  <p>{turn.ai_response}</p>
                </div>
                <div>
                  <div style={{ fontSize: "12px", color: "var(--text-secondary)", textTransform: "uppercase", marginBottom: "8px", letterSpacing: "0.05em", fontWeight: 600 }}>You</div>
                  <p style={{ color: "var(--text-secondary)" }}>{turn.user_transcript}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
