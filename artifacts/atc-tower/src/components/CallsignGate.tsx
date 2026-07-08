import React, { useState } from "react";
import { usePlayerHandle } from "@/hooks/usePlayerHandle";
import { AlertTriangle, Terminal } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CallsignGate({ children, description = "Enter callsign to continue." }: { children: React.ReactNode, description?: string }) {
  const { hasHandle, ready, setHandle } = usePlayerHandle();
  const [input, setInput] = useState("");
  const [error, setError] = useState("");

  if (!ready) return null;

  if (!hasHandle) {
    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      const trimmed = input.trim();
      if (trimmed.length === 0) {
        setError("Callsign cannot be empty.");
        return;
      }
      if (trimmed.length > 24) {
        setError("Callsign max 24 characters.");
        return;
      }
      setHandle(trimmed);
    };

    return (
      <div className="flex flex-col items-center justify-center p-4 h-full w-full animate-in fade-in duration-500 flex-1">
        <div className="bg-card/80 border border-primary/50 p-6 max-w-md w-full rounded backdrop-blur shadow-[0_0_15px_rgba(57,255,20,0.2)]">
          <div className="flex items-center gap-3 mb-4 text-primary">
            <Terminal className="w-6 h-6" />
            <h2 className="text-xl font-bold uppercase tracking-widest font-sans">Identify</h2>
          </div>
          <p className="text-muted-foreground font-mono text-sm mb-6">
            {description}
          </p>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <input
                type="text"
                value={input}
                onChange={(e) => { setInput(e.target.value); setError(""); }}
                maxLength={24}
                placeholder="CALLSIGN (e.g. MAVERICK)"
                className="w-full bg-background border border-border p-3 font-mono text-primary uppercase focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-all"
                autoFocus
              />
              {error && (
                <p className="text-destructive font-mono text-xs mt-2 flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" /> {error}
                </p>
              )}
            </div>
            <Button type="submit" className="w-full font-bold tracking-widest uppercase bg-primary hover:bg-primary/80 text-primary-foreground">
              Register
            </Button>
          </form>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
