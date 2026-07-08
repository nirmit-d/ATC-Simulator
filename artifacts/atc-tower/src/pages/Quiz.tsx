import { useParams, useLocation, Link, Redirect } from "wouter";
import { useQuizSession } from "@/hooks/useQuizSession";
import { getCategory } from "@/game/categories";
import { DIFFICULTIES, Difficulty } from "@/game/types";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { AlertCircle, CheckCircle2, XCircle, Clock, Trophy, Target, ArrowRight, PlaySquare, Home, Radio } from "lucide-react";

function isDifficulty(value: string | undefined): value is Difficulty {
  return !!value && (DIFFICULTIES as string[]).includes(value);
}

export default function Quiz() {
  const params = useParams();
  const [, setLocation] = useLocation();

  if (!isDifficulty(params.difficulty)) {
    return <Redirect to="/" />;
  }
  const difficulty = params.difficulty;
  const { state, config, best, answer, next, endSession } = useQuizSession(difficulty);

  // Safeguard: if finished, show summary
  if (state.phase === "finished") {
    return (
      <div className="container mx-auto px-4 py-12 max-w-3xl flex flex-col items-center justify-center animate-in fade-in duration-500">
        <Card className="w-full bg-card/80 backdrop-blur border-primary/20">
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-3xl font-bold uppercase tracking-widest text-primary">Session Terminated</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-6 py-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full">
              <div className="bg-background/50 border border-border p-4 rounded text-center">
                <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">Score</p>
                <p className="text-2xl font-mono text-primary font-bold">{state.score}</p>
              </div>
              <div className="bg-background/50 border border-border p-4 rounded text-center">
                <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">Accuracy</p>
                <p className="text-2xl font-mono text-primary font-bold">
                  {state.questionsAnswered > 0 
                    ? Math.round((state.correctCount / state.questionsAnswered) * 100) 
                    : 0}%
                </p>
              </div>
              <div className="bg-background/50 border border-border p-4 rounded text-center">
                <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">Best Streak</p>
                <p className="text-2xl font-mono text-primary font-bold">{state.bestStreak}</p>
              </div>
              <div className="bg-background/50 border border-border p-4 rounded text-center">
                <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">Total Calls</p>
                <p className="text-2xl font-mono text-primary font-bold">{state.questionsAnswered}</p>
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col sm:flex-row gap-4 justify-center pt-6 border-t border-border/50">
            <Button onClick={() => setLocation("/")} variant="outline" className="w-full sm:w-auto font-bold uppercase tracking-widest" data-testid="button-home">
              <Home className="w-4 h-4 mr-2" /> Return to Hangar
            </Button>
            <Button onClick={() => setLocation(`/quiz/${difficulty}`)} className="w-full sm:w-auto font-bold uppercase tracking-widest bg-primary text-primary-foreground hover:bg-primary/80" data-testid="button-play-again">
              <PlaySquare className="w-4 h-4 mr-2" /> New Session
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  const { question } = state;
  if (!question) return null;

  const timeLimitMs = question.timeLimitSeconds ? question.timeLimitSeconds * 1000 : null;
  const timerPercentage = timeLimitMs && state.msRemaining !== null 
    ? (state.msRemaining / timeLimitMs) * 100 
    : 100;
  
  const isTimeCritical = state.msRemaining !== null && state.msRemaining < 4000 && state.phase === "playing";
  
  return (
    <div className="container mx-auto px-4 py-6 max-w-4xl flex flex-col min-h-[calc(100dvh-3.5rem)]">
      
      {/* HUD */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 bg-card/40 border border-primary/20 rounded p-4 backdrop-blur">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 text-primary">
            <Target className="w-5 h-5 opacity-70" />
            <div className="flex flex-col">
              <span className="text-[10px] leading-none uppercase tracking-widest text-muted-foreground">Score</span>
              <span className="font-mono text-xl font-bold leading-none" data-testid="text-score">{state.score}</span>
            </div>
          </div>
          <div className="flex items-center gap-2 text-primary">
            <Trophy className="w-5 h-5 opacity-70" />
            <div className="flex flex-col">
              <span className="text-[10px] leading-none uppercase tracking-widest text-muted-foreground">Streak</span>
              <span className="font-mono text-xl font-bold leading-none" data-testid="text-streak">{state.streak}</span>
            </div>
          </div>
        </div>
        
        {timeLimitMs !== null && (
          <div className="flex-1 max-w-xs ml-auto">
            <div className="flex justify-between text-xs font-mono mb-1.5 uppercase tracking-widest">
              <span className={isTimeCritical ? "text-destructive font-bold" : "text-muted-foreground"}>
                {isTimeCritical ? "Time Critical" : "Time Remaining"}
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
        {/* Transcript Box */}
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
                <Radio className="w-4 h-4" /> Incoming Transmission
              </CardTitle>
              <div className="px-2 py-0.5 bg-background border border-border rounded text-xs font-mono text-muted-foreground uppercase tracking-widest">
                {config.label}
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-6 bg-background/50 font-mono text-lg md:text-xl leading-relaxed">
            <div className="flex flex-col gap-3">
              {question.transcriptLines.map((line, i) => (
                <div 
                  key={i} 
                  className={`pl-4 border-l-2 ${
                    i === question.transcriptLines.length - 1 
                      ? "border-primary text-foreground" 
                      : "border-border text-muted-foreground opacity-60"
                  } ${difficulty === "nightmare" ? "glitch-text" : ""}`}
                >
                  <span className="text-primary/50 text-sm mr-2">{'>'}</span>
                  {line}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Action Area */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {question.optionCategoryIds.map((id) => {
            const cat = getCategory(id);
            const isChosen = state.lastResult?.chosenCategoryId === id;
            const isCorrect = id === question.correctCategoryId;
            
            let btnClass = "border-border text-foreground hover:border-primary/50 hover:bg-primary/5";
            let indicator = null;

            if (state.phase === "answered") {
              if (isCorrect) {
                btnClass = "border-primary bg-primary/20 text-primary shadow-[0_0_15px_rgba(57,255,20,0.2)]";
                indicator = <CheckCircle2 className="w-5 h-5 text-primary" />;
              } else if (isChosen) {
                btnClass = "border-destructive bg-destructive/20 text-destructive shadow-[0_0_15px_rgba(255,0,0,0.2)]";
                indicator = <XCircle className="w-5 h-5 text-destructive" />;
              } else {
                btnClass = "border-border/50 text-muted-foreground opacity-50";
              }
            }

            return (
              <Button
                key={id}
                variant="outline"
                disabled={state.phase !== "playing"}
                onClick={() => answer(id)}
                className={`h-auto p-4 flex flex-col items-start gap-2 text-left transition-all ${btnClass}`}
                data-testid={`button-option-${id}`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="font-bold uppercase tracking-widest text-sm">{cat.shortLabel}</span>
                  {indicator}
                </div>
                <span className="text-xs font-mono opacity-80 whitespace-normal line-clamp-2">
                  {cat.description}
                </span>
              </Button>
            );
          })}
        </div>
      </div>

      {/* Feedback & Next Button */}
      <div className={`mt-8 transition-opacity duration-300 ${state.phase === "answered" ? "opacity-100" : "opacity-0 pointer-events-none"}`}>
        {state.phase === "answered" && state.lastResult && (
          <div className={`p-4 rounded border flex flex-col md:flex-row items-center justify-between gap-4 animate-in slide-in-from-bottom-4 ${
            state.lastResult.correct 
              ? "bg-primary/10 border-primary/50" 
              : "bg-destructive/10 border-destructive/50"
          }`}>
            <div className="flex items-start gap-3">
              {state.lastResult.timedOut ? (
                <Clock className="w-6 h-6 text-destructive shrink-0 mt-0.5" />
              ) : state.lastResult.correct ? (
                <CheckCircle2 className="w-6 h-6 text-primary shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-6 h-6 text-destructive shrink-0 mt-0.5" />
              )}
              
              <div>
                <h4 className={`font-bold uppercase tracking-widest mb-1 ${
                  state.lastResult.correct ? "text-primary" : "text-destructive"
                }`}>
                  {state.lastResult.timedOut 
                    ? "Time Expired" 
                    : state.lastResult.correct 
                      ? "Correct" 
                      : "Incorrect"}
                </h4>
                <p className="text-sm font-mono text-muted-foreground">
                  {state.lastResult.question.explanation}
                </p>
              </div>
            </div>
            
            <Button onClick={next} size="lg" className="w-full md:w-auto uppercase tracking-widest font-bold bg-primary text-primary-foreground hover:bg-primary/80" data-testid="button-next">
              Next Transmission <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        )}
      </div>

      {/* Footer controls */}
      <div className="mt-8 pt-4 border-t border-border/50 flex justify-between">
        <Button variant="ghost" onClick={endSession} className="text-muted-foreground uppercase text-xs tracking-widest font-bold" data-testid="button-end-session">
          End Session
        </Button>
      </div>

    </div>
  );
}
