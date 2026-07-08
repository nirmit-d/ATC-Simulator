// Simple callsign generator -- mix of airline flights and general aviation tail numbers.

const AIRLINE_CODES = [
  "United",
  "Delta",
  "American",
  "Southwest",
  "JetBlue",
  "Skywest",
  "Envoy",
  "Frontier",
  "Spirit",
  "Alaska",
];

const GA_PREFIXES = ["Cessna", "Cirrus", "Piper", "Bonanza", "Skyhawk", "Mooney"];

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomTailNumber(): string {
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const l1 = letters[randomInt(0, letters.length - 1)];
  const l2 = letters[randomInt(0, letters.length - 1)];
  return `${randomInt(1, 9)}${randomInt(0, 9)}${randomInt(0, 9)}${l1}${l2}`;
}

export function randomCallsign(): string {
  if (Math.random() < 0.55) {
    const airline = AIRLINE_CODES[randomInt(0, AIRLINE_CODES.length - 1)];
    const flight = randomInt(100, 3899);
    return `${airline} ${flight}`;
  }
  const prefix = GA_PREFIXES[randomInt(0, GA_PREFIXES.length - 1)];
  return `${prefix} ${randomTailNumber()}`;
}

export function randomRunway(): string {
  const number = randomInt(1, 36);
  const suffix = Math.random() < 0.3 ? ["L", "R", "C"][randomInt(0, 2)] : "";
  return `${number}${suffix}`;
}

export function randomHeading(): number {
  return randomInt(1, 36) * 10;
}

export function randomAltitude(): number {
  return randomInt(2, 18) * 1000;
}

export function randomSpeed(): number {
  return randomInt(14, 25) * 10;
}

export function randomFrequency(): string {
  return `1${randomInt(10, 39)}.${randomInt(0, 9)}${randomInt(0, 9)}`;
}

export function randomTaxiway(): string {
  const letters = "ABCDEFGHJKLM";
  return letters[randomInt(0, letters.length - 1)];
}

export function randomSquawk(): string {
  return `${randomInt(1, 7)}${randomInt(0, 7)}${randomInt(0, 7)}${randomInt(0, 7)}`;
}

export { randomInt };
