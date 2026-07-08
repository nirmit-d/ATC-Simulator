import { Link, useLocation } from "wouter";
import { Radar, Radio, TowerControl } from "lucide-react";
import { ReactNode } from "react";

export function Shell({ children }: { children: ReactNode }) {
  const [location] = useLocation();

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
            <span className="font-bold text-xl tracking-wider uppercase font-sans">
              ATC Tower Trainer
            </span>
          </Link>

          <nav className="flex items-center gap-6 text-sm font-sans font-semibold uppercase tracking-widest">
            <Link 
              href="/" 
              className={`flex items-center gap-2 transition-colors ${location === "/" ? "text-primary" : "text-muted-foreground hover:text-primary/70"}`}
              data-testid="link-nav-home"
            >
              Hangar
            </Link>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 relative z-10 flex flex-col">
        {children}
      </main>
    </div>
  );
}
