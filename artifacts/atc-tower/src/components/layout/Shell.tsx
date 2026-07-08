import { Link, useLocation } from "wouter";
import { Radar, Radio, TowerControl, Trophy } from "lucide-react";
import { ReactNode, useState } from "react";
import { TowerFrequency } from "@/components/chat/TowerFrequency";

export function Shell({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const [chatOpen, setChatOpen] = useState(false);

  return (
    <div className="min-h-[100dvh] flex flex-col relative overflow-hidden dark text-foreground">
      {/* CRT Effects */}
      <div className="crt-scanlines" />
      <div className="crt-glow" />

      {/* Persistent Nav */}
      <header className="border-b border-border/50 bg-background/80 backdrop-blur-sm z-40 relative">
        <div className="container mx-auto px-4 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 text-primary hover:text-primary/80 transition-colors" data-testid="link-home">
            <TowerControl className="w-6 h-6" />
            <span className="font-bold text-xl tracking-wider uppercase font-sans hidden sm:inline-block">
              ATC Tower Trainer
            </span>
            <span className="font-bold text-xl tracking-wider uppercase font-sans sm:hidden">
              ATC
            </span>
          </Link>

          <nav className="flex items-center gap-4 sm:gap-6 text-sm font-sans font-semibold uppercase tracking-widest">
            <Link 
              href="/" 
              className={`flex items-center gap-2 transition-colors ${location === "/" ? "text-primary" : "text-muted-foreground hover:text-primary/70"}`}
              data-testid="link-nav-home"
            >
              <Radar className="w-4 h-4 hidden sm:block" /> Hangar
            </Link>
            
            <Link 
              href="/leaderboard" 
              className={`flex items-center gap-2 transition-colors ${location === "/leaderboard" ? "text-primary" : "text-muted-foreground hover:text-primary/70"}`}
              data-testid="link-nav-leaderboard"
            >
              <Trophy className="w-4 h-4 hidden sm:block" /> Roster
            </Link>
            
            <button
              onClick={() => setChatOpen(true)}
              className="flex items-center gap-2 text-accent hover:text-accent/80 transition-colors ml-2"
              data-testid="button-nav-chat"
            >
              <Radio className={`w-4 h-4 ${chatOpen ? 'pulse-amber text-accent' : ''}`} />
              <span className="hidden sm:inline-block">Frequency</span>
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 relative z-10 flex flex-col">
        {children}
      </main>

      {/* Global Chat Drawer */}
      <TowerFrequency isOpen={chatOpen} onClose={() => setChatOpen(false)} />
    </div>
  );
}
