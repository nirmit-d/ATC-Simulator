import { useState } from "react";
import { useGetLeaderboard } from "@workspace/api-client-react";
import { Trophy } from "lucide-react";
import { CallsignGate } from "@/components/CallsignGate";

type GameMode = "quiz" | "controller";
type GameDifficulty = "easy" | "medium" | "hard" | "nightmare";

export default function Leaderboard() {
  const [mode, setMode] = useState<GameMode>("quiz");
  const [difficulty, setDifficulty] = useState<GameDifficulty>("medium");

  const { data: scores, isLoading } = useGetLeaderboard({ 
    mode: mode as any, 
    difficulty: difficulty as any, 
    limit: 50 
  });

  return (
    <CallsignGate description="Identify yourself to access classified tower records.">
      <div className="container mx-auto px-4 py-8 max-w-5xl flex-1 flex flex-col">
        <div className="text-center mb-8 animate-in fade-in slide-in-from-bottom-4">
          <h1 className="text-3xl md:text-5xl font-bold uppercase tracking-widest text-primary mb-2 flex items-center justify-center gap-4">
            <Trophy className="w-8 h-8 md:w-10 md:h-10 text-accent" />
            Global Leaderboard
          </h1>
          <p className="text-muted-foreground font-mono">Top controllers on the scope.</p>
        </div>

        <div className="flex flex-col md:flex-row gap-6 mb-8 items-center justify-center animate-in fade-in slide-in-from-bottom-8 delay-150 fill-mode-both">
          {/* Mode Selector */}
          <div className="flex items-center border border-primary/30 p-1 bg-card/50 backdrop-blur rounded">
            {(["quiz", "controller"] as GameMode[]).map(m => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`px-6 py-2 font-mono text-sm uppercase tracking-wider transition-colors rounded-sm ${mode === m ? 'bg-primary text-primary-foreground font-bold shadow-[0_0_10px_rgba(57,255,20,0.3)]' : 'text-muted-foreground hover:text-primary/70'}`}
              >
                {m}
              </button>
            ))}
          </div>
          
          {/* Difficulty Selector */}
          <div className="flex items-center border border-primary/30 p-1 bg-card/50 backdrop-blur rounded">
            {(["easy", "medium", "hard", "nightmare"] as GameDifficulty[]).map(d => (
              <button
                key={d}
                onClick={() => setDifficulty(d)}
                className={`px-4 py-2 font-mono text-sm uppercase tracking-wider transition-colors rounded-sm ${
                  difficulty === d 
                    ? d === "nightmare" ? "bg-destructive text-destructive-foreground font-bold shadow-[0_0_10px_rgba(255,0,0,0.5)]" : "bg-primary text-primary-foreground font-bold shadow-[0_0_10px_rgba(57,255,20,0.3)]" 
                    : "text-muted-foreground hover:text-primary/70"
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-card/50 backdrop-blur border border-border rounded overflow-hidden animate-in fade-in slide-in-from-bottom-12 delay-300 fill-mode-both shadow-[0_0_20px_rgba(57,255,20,0.05)] flex-1">
          <div className="overflow-x-auto h-full">
            <table className="w-full text-left font-mono text-sm">
              <thead className="bg-muted text-muted-foreground border-b border-border sticky top-0 z-10">
                <tr>
                  <th className="p-4 w-16 text-center">RANK</th>
                  <th className="p-4">CALLSIGN</th>
                  <th className="p-4 text-right text-accent">SCORE</th>
                  <th className="p-4 text-right">STREAK</th>
                  <th className="p-4 text-right">DATE</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-primary animate-pulse font-bold tracking-widest">
                      RETRIEVING RECORDS...
                    </td>
                  </tr>
                ) : scores?.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-muted-foreground">
                      NO RECORDS FOUND FOR THIS FREQUENCY
                    </td>
                  </tr>
                ) : (
                  scores?.map((score, idx) => (
                    <tr key={score.id} className="border-b border-border/50 hover:bg-primary/10 transition-colors group">
                      <td className="p-4 text-center font-bold text-muted-foreground group-hover:text-primary">
                        #{idx + 1}
                      </td>
                      <td className="p-4 text-primary font-bold tracking-wider">
                        {score.handle}
                      </td>
                      <td className="p-4 text-right text-accent font-bold text-lg">
                        {score.score}
                      </td>
                      <td className="p-4 text-right text-muted-foreground">
                        {score.streak}
                      </td>
                      <td className="p-4 text-right text-muted-foreground text-xs">
                        {new Date(score.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </CallsignGate>
  );
}
