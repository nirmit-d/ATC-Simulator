import { useParams, useLocation, Redirect } from "wouter";
import { useControllerSession } from "@/hooks/useControllerSession";
import { DIFFICULTIES, Difficulty } from "@/game/types";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Mic, AlertTriangle, ArrowRight, PlaySquare, Home, CheckCircle2, XCircle, Clock, MapPin } from "lucide-react";

function isDifficulty(value: string | undefined): value is Difficulty {
  return !!value && (DIFFICULTIES as string[]).includes(value);
}

export default function Controller() {
  const params = useParams();
  const [, setLocation] = useLocation();

  if (!isDifficulty(params.difficulty)) {
    return <Redirect to="/" />;
  }
  const difficulty = params.difficulty;
  const { state, config, best, choose, next, restart } = useControllerSession(difficulty);

  // Game Over Screen
  if (state.phase === "gameover") {
    return (
      <div className="container mx-auto px-4 py-12 max-w-3xl flex flex-col items-center justify-center animate-in fade-in duration-500">
        <Card className="w-full bg-card/80 backdrop-blur border-destructive/50 shadow-[0_0_30px_rgba(255,0,0,0.15)]">
          <CardHeader className="text-center pb-2">
            <AlertTriangle className="w-12 h-12 text-destructive mx-auto mb-4 pulse-red" />
            <CardTitle className="text-3xl font-bold uppercase tracking-widest text-destructive">
              Relieved of Duty
            </CardTitle>
            <p className="text-muted-foreground font-mono mt-2">Too many operational errors.</p>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-6 py-6">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 w-full">
              <div className="bg-background/50 border border-border p-4 rounded text-center">
                <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">Final Score</p>
                <p className="text-2xl font-mono text-primary font-bold">{state.score}</p>
              </div>
              <div className="bg-background/50 border border-border p-4 rounded text-center">
                <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">Best Streak</p>
                <p className="text-2xl font-mono text-primary font-bold">{state.bestStreak}</p>
              </div>
              <div className="bg-background/50 border border-border p-4 rounded text-center md:col-span-1 col-span-2">
                <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">Scenarios Cleared</p>
                <p className="text-2xl font-mono text-primary font-bold">{state.roundsPlayed}</p>
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col sm:flex-row gap-4 justify-center pt-6 border-t border-border/50">
            <Button onClick={() => setLocation("/")} variant="outline" className="w-full sm:w-auto font-bold uppercase tracking-widest" data-testid="button-home">
              <Home className="w-4 h-4 mr-2" /> Return to Hangar
            </Button>
            <Button onClick={restart} className="w-full sm:w-auto font-bold uppercase tracking-widest bg-primary text-primary-foreground hover:bg-primary/80" data-testid="button-try-again">
              <PlaySquare className="w-4 h-4 mr-2" /> Try Again
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  const { scenario } = state;
  if (!scenario) return null;

  const timeLimitMs = scenario.timeLimitSeconds ? scenario.timeLimitSeconds * 1000 : null;
  const timerPercentage = timeLimitMs && state.msRemaining !== null 
    ? (state.msRemaining / timeLimitMs) * 100 
    : 100;
  
  const isTimeCritical = state.msRemaining !== null && state.msRemaining < 4000 && state.phase === "playing";

  return (
    <div className="container mx-auto px-4 py-6 max-w-4xl flex flex-col min-h-[calc(100dvh-3.5rem)]">
      
      {/* HUD */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 bg-card/40 border border-primary/20 rounded p-4 backdrop-blur">
        <div className="flex items-center gap-6">
          <div className="flex flex-col">
            <span className="text-[10px] leading-none uppercase tracking-widest text-muted-foreground mb-1">Status</span>
            <div className="flex gap-1" data-testid="group-lives">
              {Array.from({ length: config.controllerLives }).map((_, i) => (
                <div 
                  key={i}
                  className={`w-3 h-3 rounded-full border ${
                    i < state.lives 
                      ? "bg-primary border-primary shadow-[0_0_8px_rgba(57,255,20,0.6)]" 
                      : "bg-destructive/20 border-destructive shadow-[0_0_8px_rgba(255,0,0,0.6)]"
                  }`}
                />
              ))}
            </div>
          </div>
          <div className="w-px h-8 bg-border/50 hidden sm:block"></div>
          <div className="flex flex-col">
            <span className="text-[10px] leading-none uppercase tracking-widest text-muted-foreground mb-1">Score</span>
            <span className="font-mono text-xl font-bold leading-none text-primary" data-testid="text-score">{state.score}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] leading-none uppercase tracking-widest text-muted-foreground mb-1">Streak</span>
            <span className="font-mono text-xl font-bold leading-none text-primary" data-testid="text-streak">{state.streak}</span>
          </div>
        </div>
        
        {timeLimitMs !== null && (
          <div className="flex-1 max-w-xs ml-auto">
            <div className="flex justify-between text-xs font-mono mb-1.5 uppercase tracking-widest">
              <span className={isTimeCritical ? "text-destructive font-bold" : "text-muted-foreground"}>
                {isTimeCritical ? "Action Required" : "Time Remaining"}
              </span>
              <span className={isTimeCritical ? "text-destructive font-bold" : "text-primary"}>
                {state.msRemaining !== null ? (state.msRemaining / 1000).toFixed(1) : "0.0"}s
              </span>
            </div>
            <Progress 
              value={timerPercentage} 
              className={`h-2 bg-background border ${isTimeCritical ? 'border-destructive/50' : 'border-border'}`}
              indicatorClassName={`${isTimeCritical ? 'bg-destructive' : 'bg-primary'}`}
            />
          </div>
        )}
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col gap-6">
        {/* Scenario Box */}
        <Card className={`border-2 transition-all duration-300 ${
          state.phase === "answered" && state.lastResult?.correct 
            ? "border-primary shadow-[0_0_20px_rgba(57,255,20,0.1)]" 
            : state.phase === "answered" && !state.lastResult?.correct
              ? "border-destructive shadow-[0_0_20px_rgba(255,0,0,0.1)]"
              : "border-primary/30"
        }`}>
          <CardHeader className="bg-card/50 pb-4 border-b border-border/50">
            <div className="flex justify-between items-center">
              <CardTitle className="text-sm font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                <MapPin className="w-4 h-4 text-accent" /> {scenario.context}
              </CardTitle>
              <div className="px-2 py-0.5 bg-background border border-border rounded text-xs font-mono text-muted-foreground uppercase tracking-widest">
                {config.label}
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-6 bg-background/50 font-mono text-lg md:text-xl leading-relaxed">
            <div className="flex flex-col gap-3">
              {scenario.situation.map((line, i) => (
                <div 
                  key={i} 
                  className={`pl-4 border-l-2 ${
                    i === scenario.situation.length - 1 
                      ? "border-accent text-foreground" 
                      : "border-border text-muted-foreground opacity-60"
                  } ${difficulty === "nightmare" ? "glitch-text" : ""}`}
                >
                  <span className="text-accent/50 text-sm mr-2">{'>'}</span>
                  {line}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Action Area */}
        <div className="flex flex-col gap-3">
          <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2 mb-2">
            <Mic className="w-4 h-4" /> Transmit Response
          </h3>
          {scenario.options.map((option) => {
            const isChosen = state.lastResult?.chosenOptionId === option.id;
            const isCorrect = option.correct;
            
            let btnClass = "border-border bg-card/30 text-foreground hover:border-primary/50 hover:bg-primary/5";
            let indicator = null;

            if (state.phase === "answered") {
              if (isCorrect) {
                btnClass = isChosen 
                  ? "border-primary bg-primary/20 text-primary shadow-[0_0_15px_rgba(57,255,20,0.2)] z-10" 
                  : "border-primary/50 bg-primary/5 text-primary opacity-80";
                indicator = <CheckCircle2 className="w-5 h-5 text-primary shrink-0" />;
              } else if (isChosen) {
                btnClass = "border-destructive bg-destructive/20 text-destructive shadow-[0_0_15px_rgba(255,0,0,0.2)] z-10";
                indicator = <XCircle className="w-5 h-5 text-destructive shrink-0" />;
              } else {
                btnClass = "border-border/50 text-muted-foreground opacity-30";
              }
            }

            return (
              <Button
                key={option.id}
                variant="outline"
                disabled={state.phase !== "playing"}
                onClick={() => choose(option.id)}
                className={`h-auto p-4 flex items-center justify-between gap-4 text-left transition-all ${btnClass}`}
                data-testid={`button-option-${option.id}`}
              >
                <span className="font-mono text-sm md:text-base leading-relaxed whitespace-normal">
                  "{option.text}"
                </span>
                {indicator}
              </Button>
            );
          })}
        </div>
      </div>

      {/* Feedback & Next Button */}
      <div className={`mt-6 transition-opacity duration-300 ${state.phase === "answered" ? "opacity-100" : "opacity-0 pointer-events-none"}`}>
        {state.phase === "answered" && state.lastResult && (
          <div className={`p-4 rounded border flex flex-col md:flex-row items-center justify-between gap-4 animate-in slide-in-from-bottom-4 ${
            state.lastResult.correct 
              ? "bg-primary/10 border-primary/50" 
              : "bg-destructive/10 border-destructive/50"
          }`}>
            <div className="flex items-start gap-3 w-full md:w-auto">
              {state.lastResult.timedOut ? (
                <Clock className="w-6 h-6 text-destructive shrink-0 mt-0.5" />
              ) : state.lastResult.correct ? (
                <CheckCircle2 className="w-6 h-6 text-primary shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-6 h-6 text-destructive shrink-0 mt-0.5" />
              )}
              
              <div className="flex-1">
                <h4 className={`font-bold uppercase tracking-widest mb-1 ${
                  state.lastResult.correct ? "text-primary" : "text-destructive"
                }`}>
                  {state.lastResult.timedOut 
                    ? "Hesitation Penalty" 
                    : state.lastResult.correct 
                      ? "Clearance Valid" 
                      : "Operational Error"}
                </h4>
                <p className="text-sm font-mono text-muted-foreground">
                  {state.lastResult.chosenOptionId 
                    ? scenario.options.find(o => o.id === state.lastResult?.chosenOptionId)?.feedback
                    : "Failure to issue timely instructions compromises separation."}
                </p>
              </div>
            </div>
            
            <Button onClick={next} size="lg" className="w-full md:w-auto uppercase tracking-widest font-bold bg-primary text-primary-foreground hover:bg-primary/80 shrink-0" data-testid="button-next">
              Next Scenario <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        )}
      </div>

    </div>
  );
}
