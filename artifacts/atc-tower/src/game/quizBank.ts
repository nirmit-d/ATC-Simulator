import {
  randomAltitude,
  randomCallsign,
  randomFrequency,
  randomHeading,
  randomRunway,
  randomSpeed,
  randomSquawk,
  randomTaxiway,
} from "./callsigns";

/**
 * A phrase template produces a realistic ATC transmission for one category.
 * `clean` is the standard-phraseology version, `noisy` is a garbled/clipped
 * version used at higher difficulty to simulate poor radio quality.
 */
export interface PhraseTemplate {
  clean: (callsign: string) => string;
  noisy: (callsign: string) => string;
  explanation: string;
}

function pad(cs: string): string {
  return cs;
}

export const QUIZ_TEMPLATES: Record<string, PhraseTemplate[]> = {
  heading: [
    {
      clean: (cs) => `${cs}, turn left heading ${randomHeading()}.`,
      noisy: (cs) => `${cs}... turn left head-- ${randomHeading()}, how copy.`,
      explanation: "A heading instruction assigns a magnetic heading to fly, not an altitude or speed.",
    },
    {
      clean: (cs) => `${cs}, turn right heading ${randomHeading()}, vector for spacing.`,
      noisy: (cs) => `${cs}, turn right, uh, heading ${randomHeading()}, for spacing, break.`,
      explanation: "Vectoring instructions are heading changes issued for traffic spacing.",
    },
    {
      clean: (cs) => `${cs}, fly heading ${randomHeading()} until established, cleared approach.`,
      noisy: (cs) => `${cs} fly heading ${randomHeading()}... 'til established, cleared approach.`,
      explanation: "Even when bundled with an approach clearance, 'fly heading' is a heading instruction.",
    },
  ],
  altitude: [
    {
      clean: (cs) => `${cs}, climb and maintain ${randomAltitude()}.`,
      noisy: (cs) => `${cs}, climb 'n maintain ${randomAltitude()}, contact-- stand by.`,
      explanation: "Climb/descend and maintain instructions assign a target altitude.",
    },
    {
      clean: (cs) => `${cs}, descend and maintain ${randomAltitude()}, expedite through 10,000.`,
      noisy: (cs) => `${cs}, descend'n maintain ${randomAltitude()}, expedite through one-zero thousand.`,
      explanation: "This is an altitude instruction even though it includes an expedite request.",
    },
    {
      clean: (cs) => `${cs}, cross 20 miles north of the field at or above ${randomAltitude()}.`,
      noisy: (cs) => `${cs}, cross two-zero north the field at or above ${randomAltitude()}, say again if needed.`,
      explanation: "A crossing restriction still assigns an altitude to maintain by a fix.",
    },
  ],
  speed: [
    {
      clean: (cs) => `${cs}, reduce speed to ${randomSpeed()} knots.`,
      noisy: (cs) => `${cs}, reduce speed ${randomSpeed()} knots, ma-- maintain 'til advised.`,
      explanation: "Speed instructions assign a target airspeed, distinct from altitude or heading.",
    },
    {
      clean: (cs) => `${cs}, increase speed to ${randomSpeed()} knots or greater.`,
      noisy: (cs) => `${cs}, increase speed ${randomSpeed()}, or greater, traffic follow--`,
      explanation: "Increase/reduce speed instructions manage spacing between aircraft.",
    },
    {
      clean: (cs) => `${cs}, maintain ${randomSpeed()} knots until 5-mile final.`,
      noisy: (cs) => `${cs}, maintain ${randomSpeed()} knots 'til five mile final, break.`,
      explanation: "This assigns and holds an airspeed, which makes it a speed instruction.",
    },
  ],
  takeoff_clearance: [
    {
      clean: (cs) => `${cs}, runway ${randomRunway()}, cleared for takeoff.`,
      noisy: (cs) => `${cs}, runway ${randomRunway()}, cleared f-- takeoff, wind calm.`,
      explanation: "'Cleared for takeoff' authorizes departure -- it is the takeoff clearance itself.",
    },
    {
      clean: (cs) => `${cs}, wind 270 at 8, runway ${randomRunway()}, cleared for takeoff.`,
      noisy: (cs) => `${cs}, wind two-seven-zero at eight, runway ${randomRunway()}, cleared for-- takeoff.`,
      explanation: "Wind info is just context; the operative instruction is the takeoff clearance.",
    },
  ],
  landing_clearance: [
    {
      clean: (cs) => `${cs}, runway ${randomRunway()}, cleared to land.`,
      noisy: (cs) => `${cs}, runway ${randomRunway()}, cleared to l-- land, wind light.`,
      explanation: "'Cleared to land' authorizes the aircraft to touch down on that runway.",
    },
    {
      clean: (cs) => `${cs}, number two for the runway, cleared to land ${randomRunway()}.`,
      noisy: (cs) => `${cs}, number two f-- runway, cleared to land ${randomRunway()}, break.`,
      explanation: "Sequencing info is context; the clearance to land is the operative instruction.",
    },
  ],
  go_around: [
    {
      clean: (cs) => `${cs}, go around, fly runway heading, climb and maintain ${randomAltitude()}.`,
      noisy: (cs) => `${cs}, go around! fly runway heading, climb'n maintain ${randomAltitude()}.`,
      explanation: "'Go around' cancels the landing clearance and directs a climb-out.",
    },
    {
      clean: (cs) => `${cs}, go around, traffic on the runway.`,
      noisy: (cs) => `${cs}, go around-- traffic on the runway, go around.`,
      explanation: "A go-around can be issued for any unsafe landing condition, including runway occupancy.",
    },
  ],
  hold_short: [
    {
      clean: (cs) => `${cs}, hold short of runway ${randomRunway()}.`,
      noisy: (cs) => `${cs}, hold short runway ${randomRunway()}, acknowledge.`,
      explanation: "'Hold short' instructs the aircraft to stop before the specified point.",
    },
    {
      clean: (cs) => `${cs}, taxi via Alpha, hold short of runway ${randomRunway()}.`,
      noisy: (cs) => `${cs}, taxi via Alpha... hold short runway ${randomRunway()}, read back hold short.`,
      explanation: "Even bundled with taxi routing, the operative safety instruction is the hold short.",
    },
  ],
  line_up_wait: [
    {
      clean: (cs) => `${cs}, runway ${randomRunway()}, line up and wait.`,
      noisy: (cs) => `${cs}, runway ${randomRunway()}, line up'n wait, traffic landing.`,
      explanation: "'Line up and wait' positions the aircraft on the runway without a takeoff clearance.",
    },
    {
      clean: (cs) => `${cs}, taxi into position and wait, runway ${randomRunway()}.`,
      noisy: (cs) => `${cs}, taxi into position'n wait, runway ${randomRunway()}, standby for release.`,
      explanation: "This is the same instruction as 'line up and wait', using an older phrasing.",
    },
  ],
  taxi: [
    {
      clean: (cs) => `${cs}, taxi to runway ${randomRunway()} via Alpha, Bravo.`,
      noisy: (cs) => `${cs}, taxi runway ${randomRunway()} via Alpha... Bravo, contact ground point niner.`,
      explanation: "Taxi instructions route the aircraft on the ground via named taxiways.",
    },
    {
      clean: (cs) => `${cs}, taxi to parking via Charlie, Delta, monitor ramp.`,
      noisy: (cs) => `${cs}, taxi t' parking via Charlie... Delta, monitor ramp freq.`,
      explanation: "Ground routing to a parking or ramp area is still a taxi instruction.",
    },
  ],
  frequency_change: [
    {
      clean: (cs) => `${cs}, contact tower on ${randomFrequency()}.`,
      noisy: (cs) => `${cs}, contact tower ${randomFrequency()}, g'day.`,
      explanation: "Frequency changes hand the aircraft to a different controller/facility.",
    },
    {
      clean: (cs) => `${cs}, contact departure ${randomFrequency()}, good day.`,
      noisy: (cs) => `${cs}, contact departure-- ${randomFrequency()}, good day.`,
      explanation: "Handoffs between sectors are frequency change instructions.",
    },
  ],
  squawk: [
    {
      clean: (cs) => `${cs}, squawk ${randomSquawk()}.`,
      noisy: (cs) => `${cs}, squawk ${randomSquawk()}, ident.`,
      explanation: "Squawk instructions set the transponder code, unrelated to routing or altitude.",
    },
    {
      clean: (cs) => `${cs}, squawk ${randomSquawk()} and ident.`,
      noisy: (cs) => `${cs}, squawk ${randomSquawk()}'n ident, radar contact.`,
      explanation: "Ident requests accompany a transponder code assignment.",
    },
  ],
  traffic_advisory: [
    {
      clean: (cs) => `${cs}, traffic, 2 o'clock, 3 miles, opposite direction, altitude unknown.`,
      noisy: (cs) => `${cs}, traffic, two o'clock, three miles, opposite direction, alt unknown.`,
      explanation: "Traffic advisories inform the pilot of nearby aircraft -- they are not maneuvering orders.",
    },
    {
      clean: (cs) => `${cs}, traffic alert, aircraft 10 o'clock, 1 mile, same altitude.`,
      noisy: (cs) => `${cs}, traffic alert! aircraft ten o'clock, one mile, same-- altitude.`,
      explanation: "This is informational -- the controller has not issued a heading or altitude change.",
    },
  ],
};

export function randomTemplate(categoryId: string): PhraseTemplate {
  const list = QUIZ_TEMPLATES[categoryId];
  if (!list || list.length === 0) {
    throw new Error(`No quiz templates for category: ${categoryId}`);
  }
  return list[Math.floor(Math.random() * list.length)];
}

export function newCallsign(): string {
  return pad(randomCallsign());
}

export const RANDOM_TAXIWAY = randomTaxiway;
