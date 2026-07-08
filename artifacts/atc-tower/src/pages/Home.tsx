import { useState } from "react";
import { Link } from "wouter";
import { DIFFICULTIES, Difficulty } from "@/game/types";
import { DIFFICULTY_CONFIG } from "@/game/quizEngine";
import { useHighScores } from "@/hooks/useHighScores";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Radio, Mic, Trophy, Info, AlertTriangle, Play, ChevronRight, Activity } from "lucide-react";

export default function Home() {
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");
  const { bestFor } = useHighScores();

  const quizBest = bestFor("quiz", difficulty);
  const controllerBest = bestFor("controller", difficulty);

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <div className="text-center mb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <h1 className="text-4xl md:text-6xl font-bold uppercase tracking-widest text-primary mb-4" data-testid="title-main">
          ATC Tower Trainer
        </h1>
        <p className="text-lg md:text-xl text-muted-foreground font-mono max-w-2xl mx-auto" data-testid="text-subtitle">
          Train your ear and instincts for air traffic control phraseology. 
          Sit in the cab. Read the scope. Clear the airspace.
        </p>
      </div>

      <div className="mb-12 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-150 fill-mode-both">
        <div className="flex flex-col md:flex-row items-center justify-center gap-4 mb-6">
          <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
            <Activity className="w-4 h-4" /> Select Intensity
          </span>
          <div className="flex flex-wrap justify-center gap-2" data-testid="group-difficulty">
            {DIFFICULTIES.map((d) => (
              <button
                key={d}
                onClick={() => setDifficulty(d)}
                data-testid={`button-difficulty-${d}`}
                className={`px-4 py-2 font-mono text-sm uppercase tracking-wider border transition-all ${
                  difficulty === d
                    ? d === "nightmare" 
                      ? "bg-destructive/20 border-destructive text-destructive shadow-[0_0_10px_rgba(255,0,0,0.5)]"
                      : "bg-primary/20 border-primary text-primary shadow-[0_0_10px_rgba(57,255,20,0.3)]"
                    : "bg-background border-border text-muted-foreground hover:border-primary/50"
                }`}
              >
                {DIFFICULTY_CONFIG[d].label}
              </button>
            ))}
          </div>
        </div>
        <p className="text-center font-mono text-sm text-muted-foreground max-w-xl mx-auto h-10">
          <span className={difficulty === "nightmare" ? "text-destructive glitch-text" : "text-primary"}>
            {DIFFICULTY_CONFIG[difficulty].tagline}
          </span>
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8 mb-16 animate-in fade-in slide-in-from-bottom-12 duration-700 delay-300 fill-mode-both">
        {/* Mode 1 */}
        <Card className="bg-card/50 backdrop-blur border-primary/20 hover:border-primary/50 transition-colors flex flex-col group">
          <CardHeader>
            <CardTitle className="flex items-center gap-3 text-2xl uppercase tracking-widest text-primary">
              <Radio className="w-8 h-8" /> Identify the Order
            </CardTitle>
            <CardDescription className="font-mono text-base pt-2">
              Endless flashcard drill. Read the simulated radio transcript and categorize the ATC instruction.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-1">
            <div className="bg-background/50 border border-border p-4 rounded font-mono text-sm text-muted-foreground mb-6">
              "Southwest 88, turn left heading 270." <br />
              <span className="text-primary mt-2 inline-block">{'->'} HEADING INSTRUCTION</span>
            </div>
            
            <div className="flex items-center gap-3 text-sm font-mono bg-background/80 p-3 border border-border/50 rounded" data-testid="score-quiz">
              <Trophy className="w-4 h-4 text-accent" />
              <span className="text-muted-foreground">High Score ({difficulty}):</span>
              <span className="text-accent font-bold ml-auto">
                {quizBest ? `${quizBest.score} (Streak: ${quizBest.streak})` : "UNRANKED"}
              </span>
            </div>
          </CardContent>
          <CardFooter>
            <Link href={`/quiz/${difficulty}`} className="w-full" data-testid="link-play-quiz">
              <Button className="w-full font-bold tracking-widest uppercase bg-primary hover:bg-primary/80 text-primary-foreground text-lg h-14 group-hover:shadow-[0_0_15px_rgba(57,255,20,0.4)] transition-all">
                <Play className="w-5 h-5 mr-2" /> Launch Drill
              </Button>
            </Link>
          </CardFooter>
        </Card>

        {/* Mode 2 */}
        <Card className="bg-card/50 backdrop-blur border-primary/20 hover:border-primary/50 transition-colors flex flex-col group">
          <CardHeader>
            <CardTitle className="flex items-center gap-3 text-2xl uppercase tracking-widest text-primary">
              <Mic className="w-8 h-8" /> Be the Controller
            </CardTitle>
            <CardDescription className="font-mono text-base pt-2">
              Interactive scenarios. Read the pilot's call and pick the correct response. 3 strikes and you're out.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-1">
             <div className="bg-background/50 border border-border p-4 rounded font-mono text-sm text-muted-foreground mb-6">
              "Tower, N123AB holding short 27L." <br />
              <span className="text-primary mt-2 inline-block">{'->'} N123AB, line up and wait 27L.</span>
            </div>

            <div className="flex items-center gap-3 text-sm font-mono bg-background/80 p-3 border border-border/50 rounded" data-testid="score-controller">
              <Trophy className="w-4 h-4 text-accent" />
              <span className="text-muted-foreground">High Score ({difficulty}):</span>
              <span className="text-accent font-bold ml-auto">
                {controllerBest ? `${controllerBest.score} (Streak: ${controllerBest.streak})` : "UNRANKED"}
              </span>
            </div>
          </CardContent>
          <CardFooter>
            <Link href={`/controller/${difficulty}`} className="w-full" data-testid="link-play-controller">
              <Button className="w-full font-bold tracking-widest uppercase bg-primary hover:bg-primary/80 text-primary-foreground text-lg h-14 group-hover:shadow-[0_0_15px_rgba(57,255,20,0.4)] transition-all">
                <Play className="w-5 h-5 mr-2" /> Take Control
              </Button>
            </Link>
          </CardFooter>
        </Card>
      </div>

      <div className="border border-border/50 bg-card/30 p-6 rounded-lg backdrop-blur mb-8 animate-in fade-in duration-1000 delay-500 fill-mode-both">
        <h3 className="flex items-center gap-2 text-xl font-bold uppercase tracking-widest text-primary mb-4">
          <Info className="w-5 h-5" /> About This Simulation
        </h3>
        <p className="font-mono text-sm text-muted-foreground leading-relaxed">
          ATC Tower Trainer is designed to build rapid recognition of standard aviation phraseology. 
          While not a substitute for formal instruction, it forces you to make split-second categorizations 
          under pressure — much like a crowded frequency. <br/><br/>
          <strong>Warning:</strong> Higher difficulties simulate degraded radio conditions. Expect garbled transmissions, 
          stacked instructions, and confusable distractors. Keep your scan active.
        </p>
      </div>
    </div>
  );
}
