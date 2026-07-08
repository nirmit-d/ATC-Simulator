import { randomCallsign, randomRunway } from "./callsigns";

/**
 * A controller scenario template: the player is the tower/ground controller
 * and must pick the correct instruction to give in response to a situation.
 * Each template generates fresh callsigns/runways on every draw.
 */
export interface ControllerTemplate {
  context: string;
  buildSituation: (cs: string, rwy: string, rwy2: string) => string[];
  buildOptions: (cs: string, rwy: string, rwy2: string) => {
    text: string;
    correct: boolean;
    feedback: string;
  }[];
}

export const CONTROLLER_TEMPLATES: ControllerTemplate[] = [
  {
    context: "Tower -- departure ready, runway clear",
    buildSituation: (cs, rwy) => [`${cs}, ready for departure, runway ${rwy}.`],
    buildOptions: (cs, rwy) => [
      {
        text: `${cs}, runway ${rwy}, cleared for takeoff.`,
        correct: true,
        feedback: "Correct. Runway is clear and this is standard takeoff clearance phraseology.",
      },
      {
        text: `${cs}, taxi to runway ${rwy}, hold short.`,
        correct: false,
        feedback: "Wrong response -- the aircraft already reported ready at the runway, it needs a takeoff clearance, not a taxi instruction.",
      },
      {
        text: `${cs}, hold, traffic landing.`,
        correct: false,
        feedback: "There is no reported conflicting traffic in this situation -- withholding for no reason delays the flow unnecessarily.",
      },
    ],
  },
  {
    context: "Tower -- runway occupied by a departing aircraft",
    buildSituation: (cs, rwy) => [
      `${cs}, ready for departure, runway ${rwy}.`,
      `(Another aircraft is still rolling on runway ${rwy}.)`,
    ],
    buildOptions: (cs, rwy) => [
      {
        text: `${cs}, runway ${rwy}, cleared for takeoff.`,
        correct: false,
        feedback: "Unsafe -- another aircraft is still on the runway. Clearing for takeoff now risks a runway collision.",
      },
      {
        text: `${cs}, runway ${rwy}, line up and wait.`,
        correct: true,
        feedback: "Correct. Line up and wait positions the aircraft while the runway is still occupied, without releasing it for takeoff.",
      },
      {
        text: `${cs}, hold short of runway ${rwy}.`,
        correct: false,
        feedback: "Not incorrect for safety, but it stalls the sequence -- line up and wait keeps the flow moving once it's safe to enter.",
      },
    ],
  },
  {
    context: "Tower -- aircraft on final, runway clear",
    buildSituation: (cs, rwy) => [`${cs}, 5 mile final, runway ${rwy}.`],
    buildOptions: (cs, rwy) => [
      {
        text: `${cs}, runway ${rwy}, cleared to land.`,
        correct: true,
        feedback: "Correct. Runway is clear, so the landing clearance is issued in time for the approach.",
      },
      {
        text: `${cs}, go around, runway ${rwy}.`,
        correct: false,
        feedback: "There is no reason to go around -- the runway is clear and the approach is normal.",
      },
      {
        text: `${cs}, continue approach, cleared for takeoff.`,
        correct: false,
        feedback: "This mixes an arrival with a takeoff clearance -- nonsensical and unsafe phraseology.",
      },
    ],
  },
  {
    context: "Tower -- traffic still on the runway as an aircraft approaches",
    buildSituation: (cs, rwy) => [
      `${cs}, 3 mile final, runway ${rwy}.`,
      `(A departing aircraft has not yet cleared runway ${rwy}.)`,
    ],
    buildOptions: (cs, rwy) => [
      {
        text: `${cs}, runway ${rwy}, cleared to land.`,
        correct: false,
        feedback: "Unsafe -- the runway is still occupied. Landing clearance must wait until it's clear.",
      },
      {
        text: `${cs}, go around, fly runway heading, climb and maintain 3000.`,
        correct: true,
        feedback: "Correct. With traffic still on the runway and the aircraft close in, a go-around keeps the approach safe.",
      },
      {
        text: `${cs}, continue, number one.`,
        correct: false,
        feedback: "This implies the runway will be clear without confirming it -- risky when traffic hasn't vacated yet.",
      },
    ],
  },
  {
    context: "Ground -- aircraft requesting taxi from the ramp",
    buildSituation: (cs, rwy) => [`Ground, ${cs}, at the ramp, ready to taxi, runway ${rwy}.`],
    buildOptions: (cs, rwy) => [
      {
        text: `${cs}, taxi to runway ${rwy} via Alpha, hold short of runway ${rwy}.`,
        correct: true,
        feedback: "Correct. A taxi clearance must specify the route and end in a hold short instruction at the runway.",
      },
      {
        text: `${cs}, runway ${rwy}, cleared for takeoff.`,
        correct: false,
        feedback: "The aircraft is still at the ramp -- it cannot be cleared for takeoff before even reaching the runway.",
      },
      {
        text: `${cs}, contact tower.`,
        correct: false,
        feedback: "Handing off to tower before taxi instructions are issued skips ground's responsibility to route the aircraft safely.",
      },
    ],
  },
  {
    context: "Ground -- aircraft needs to cross an active runway",
    buildSituation: (cs, rwy) => [`Ground, ${cs}, holding short of runway ${rwy}, request to cross.`],
    buildOptions: (cs, rwy) => [
      {
        text: `${cs}, cross runway ${rwy}.`,
        correct: true,
        feedback: "Correct. With no reported conflicting traffic, a clear crossing instruction is appropriate.",
      },
      {
        text: `${cs}, cleared for takeoff runway ${rwy}.`,
        correct: false,
        feedback: "The aircraft asked to cross, not depart -- this is the wrong clearance type entirely.",
      },
      {
        text: `${cs}, remain on this frequency, standby indefinitely.`,
        correct: false,
        feedback: "With the runway clear, there's no reason to withhold a routine crossing instruction.",
      },
    ],
  },
  {
    context: "Tower -- handoff after departure",
    buildSituation: (cs) => [`${cs}, airborne, runway heading, 2000 climbing.`],
    buildOptions: (cs) => [
      {
        text: `${cs}, contact departure 124.3, good day.`,
        correct: true,
        feedback: "Correct. Once airborne and clear of the tower's immediate area, the standard step is handing off to departure control.",
      },
      {
        text: `${cs}, squawk 4712, remain this frequency.`,
        correct: false,
        feedback: "A squawk code change with no frequency handoff leaves the aircraft stuck talking to tower well past its role.",
      },
      {
        text: `${cs}, cleared to land, runway 27.`,
        correct: false,
        feedback: "The aircraft just departed -- issuing a landing clearance right after takeoff makes no sense.",
      },
    ],
  },
  {
    context: "Tower -- wrong runway readback from the pilot",
    buildSituation: (cs, rwy, rwy2) => [
      `${cs}, ready for departure, runway ${rwy}.`,
      `(Assigned runway is actually ${rwy2}, not ${rwy}.)`,
    ],
    buildOptions: (cs, rwy, rwy2) => [
      {
        text: `${cs}, runway ${rwy}, cleared for takeoff.`,
        correct: false,
        feedback: "This clears the aircraft for the wrong runway -- a serious safety error if left uncorrected.",
      },
      {
        text: `${cs}, negative, assigned runway is ${rwy2}, taxi to runway ${rwy2}.`,
        correct: true,
        feedback: "Correct. Catching and correcting a runway mismatch before any clearance is issued is exactly the controller's job.",
      },
      {
        text: `${cs}, standby.`,
        correct: false,
        feedback: "Simply saying standby doesn't resolve the runway confusion -- the error needs to be corrected explicitly.",
      },
    ],
  },
  {
    context: "Tower -- aircraft requests a lower altitude for weather avoidance",
    buildSituation: (cs) => [`${cs}, request descent, weather ahead at present altitude.`],
    buildOptions: (cs) => [
      {
        text: `${cs}, descend and maintain 6000, deviation approved.`,
        correct: true,
        feedback: "Correct. Approving the descent with a specific altitude gives the pilot a safe path around the weather.",
      },
      {
        text: `${cs}, unable, maintain present altitude.`,
        correct: false,
        feedback: "Refusing a weather-related request with no alternative offered ignores flight safety.",
      },
      {
        text: `${cs}, squawk 7700.`,
        correct: false,
        feedback: "7700 is the emergency code -- this isn't an emergency, just a weather deviation request.",
      },
    ],
  },
  {
    context: "Tower -- aircraft reports a flock of birds on approach",
    buildSituation: (cs, rwy) => [`${cs}, 4 mile final runway ${rwy}, be advised, birds reported on the approach.`],
    buildOptions: (cs, rwy) => [
      {
        text: `${cs}, roger, continue, use caution, birds reported.`,
        correct: true,
        feedback: "Correct. Acknowledging and passing the caution while keeping the approach going is appropriate when no immediate hazard is confirmed on the runway itself.",
      },
      {
        text: `${cs}, go around immediately, birds on the runway.`,
        correct: false,
        feedback: "The report was birds on approach, not confirmed on the runway -- an automatic go-around isn't warranted from this call alone.",
      },
      {
        text: `${cs}, disregard, continue approach.`,
        correct: false,
        feedback: "Dismissing a bird hazard report without acknowledgment is poor practice -- the pilot should hear caution was noted.",
      },
    ],
  },
  {
    context: "Ground -- two aircraft converging on the same taxiway intersection",
    buildSituation: (cs, rwy) => [
      `${cs}, at taxiway intersection, holding, another aircraft approaching from the ramp.`,
    ],
    buildOptions: (cs) => [
      {
        text: `${cs}, hold your position, traffic will pass ahead of you.`,
        correct: true,
        feedback: "Correct. Explicitly holding one aircraft while sequencing the other prevents a ground conflict.",
      },
      {
        text: `${cs}, continue taxi, no traffic factor.`,
        correct: false,
        feedback: "There is a converging aircraft reported -- clearing this one to continue risks a ground collision.",
      },
      {
        text: `${cs}, cleared for takeoff.`,
        correct: false,
        feedback: "The aircraft is still taxiing on the ground -- a takeoff clearance doesn't apply here.",
      },
    ],
  },
  {
    context: "Tower -- aircraft declares a minor mechanical issue after departure",
    buildSituation: (cs) => [`${cs}, minor gear indication issue, request to return and land.`],
    buildOptions: (cs, rwy) => [
      {
        text: `${cs}, roger, fly runway heading, climb and maintain 3000, say intentions when ready.`,
        correct: true,
        feedback: "Correct. Giving a safe vector and altitude while letting the crew work the issue is the right first response.",
      },
      {
        text: `${cs}, cleared to land immediately, runway ${rwy}.`,
        correct: false,
        feedback: "Rushing a landing clearance without sequencing or confirming the aircraft's readiness skips important safety steps.",
      },
      {
        text: `${cs}, unable, continue as filed.`,
        correct: false,
        feedback: "Denying a request tied to a mechanical concern without further coordination is not appropriate controller judgment.",
      },
    ],
  },
];

export function drawScenarioTemplate(): ControllerTemplate {
  return CONTROLLER_TEMPLATES[Math.floor(Math.random() * CONTROLLER_TEMPLATES.length)];
}

export function scenarioCallsignAndRunways(): { cs: string; rwy: string; rwy2: string } {
  const rwy = randomRunway();
  let rwy2 = randomRunway();
  let attempts = 0;
  while (rwy2 === rwy && attempts < 10) {
    rwy2 = randomRunway();
    attempts += 1;
  }
  return { cs: randomCallsign(), rwy, rwy2 };
}
