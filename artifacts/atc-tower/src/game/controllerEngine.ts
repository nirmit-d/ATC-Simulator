import { CONTROLLER_TEMPLATES, scenarioCallsignAndRunways } from "./controllerBank";
import { DIFFICULTY_CONFIG } from "./quizEngine";
import type { ControllerScenario, Difficulty } from "./types";

let scenarioCounter = 0;

const DISTRACTOR_POOL = [
  {
    text: (cs: string) => `${cs}, squawk 2100, remain this frequency.`,
    feedback: "Irrelevant to the situation -- a transponder code change doesn't address what the pilot needs right now.",
  },
  {
    text: (cs: string) => `${cs}, say again your request.`,
    feedback: "Stalling with 'say again' when the request was already clear just wastes time and radio congestion.",
  },
  {
    text: (cs: string) => `${cs}, standby, remain clear of controlled airspace.`,
    feedback: "Too vague and doesn't resolve the actual situation the pilot reported.",
  },
];

/**
 * Build a controller scenario. Fills in extra generic wrong-answer options
 * at higher difficulty so the player has more near-miss choices to sift through.
 */
export function generateControllerScenario(difficulty: Difficulty): ControllerScenario {
  const config = DIFFICULTY_CONFIG[difficulty];
  const template = CONTROLLER_TEMPLATES[Math.floor(Math.random() * CONTROLLER_TEMPLATES.length)];
  const { cs, rwy, rwy2 } = scenarioCallsignAndRunways();

  const baseOptions = template.buildOptions(cs, rwy, rwy2).map((o, idx) => ({
    id: `opt-${idx}`,
    text: o.text,
    correct: o.correct,
    feedback: o.feedback,
  }));

  const extraNeeded = Math.max(0, config.controllerOptionCount - baseOptions.length);
  const shuffledDistractors = DISTRACTOR_POOL.slice().sort(() => Math.random() - 0.5);
  for (let i = 0; i < extraNeeded && i < shuffledDistractors.length; i++) {
    const d = shuffledDistractors[i];
    baseOptions.push({
      id: `opt-extra-${i}`,
      text: d.text(cs),
      correct: false,
      feedback: d.feedback,
    });
  }

  const options = baseOptions.slice(0, config.controllerOptionCount).sort(() => Math.random() - 0.5);

  scenarioCounter += 1;

  return {
    id: `c-${Date.now()}-${scenarioCounter}`,
    difficulty,
    context: template.context,
    situation: template.buildSituation(cs, rwy, rwy2),
    callsign: cs,
    options,
    timeLimitSeconds: config.controllerTimeLimitSeconds,
  };
}

export function controllerScore(difficulty: Difficulty, correct: boolean): number {
  if (!correct) return 0;
  return Math.round(75 * DIFFICULTY_CONFIG[difficulty].scoreMultiplier);
}
