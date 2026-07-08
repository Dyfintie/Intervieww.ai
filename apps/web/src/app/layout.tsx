import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Intervieww.ai — Ace Your Next Interview with AI",
  description:
    "Practice with a realistic voice-first AI interviewer. Get instant feedback on your answers, communication, and pacing to land your dream job.",
  keywords: [
    "AI interview",
    "mock interview",
    "voice interview",
    "technical interview prep",
    "coding interview practice",
  ],
  openGraph: {
    title: "Intervieww.ai — Ace Your Next Interview with AI",
    description:
      "Practice with a realistic voice-first AI interviewer powered by Mistral Large.",
    type: "website",
  },
};

import { Toaster } from "@web/components/ui/toaster";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
