import type { OrderCategory } from "./types";

// The 12 "order types" the quiz asks players to identify.
export const ORDER_CATEGORIES: OrderCategory[] = [
  {
    id: "heading",
    label: "Heading Instruction",
    shortLabel: "Heading",
    description: "Turn the aircraft to fly a specific magnetic heading.",
    confusableWith: ["traffic_advisory", "taxi"],
  },
  {
    id: "altitude",
    label: "Altitude Instruction",
    shortLabel: "Altitude",
    description: "Climb or descend to and maintain a specific altitude.",
    confusableWith: ["speed", "go_around"],
  },
  {
    id: "speed",
    label: "Speed Instruction",
    shortLabel: "Speed",
    description: "Increase, reduce, or maintain a specific airspeed.",
    confusableWith: ["altitude", "heading"],
  },
  {
    id: "takeoff_clearance",
    label: "Takeoff Clearance",
    shortLabel: "Takeoff",
    description: "Authorization for an aircraft to depart from the runway.",
    confusableWith: ["line_up_wait", "landing_clearance"],
  },
  {
    id: "landing_clearance",
    label: "Landing Clearance",
    shortLabel: "Landing",
    description: "Authorization for an aircraft to land on the runway.",
    confusableWith: ["go_around", "takeoff_clearance"],
  },
  {
    id: "go_around",
    label: "Go-Around Instruction",
    shortLabel: "Go-Around",
    description: "Instruction to abandon the approach and climb away.",
    confusableWith: ["landing_clearance", "altitude"],
  },
  {
    id: "hold_short",
    label: "Hold Short Instruction",
    shortLabel: "Hold Short",
    description: "Instruction to stop before a runway or taxiway boundary.",
    confusableWith: ["line_up_wait", "taxi"],
  },
  {
    id: "line_up_wait",
    label: "Line Up and Wait",
    shortLabel: "Line Up",
    description: "Instruction to taxi onto the runway and wait, without takeoff clearance.",
    confusableWith: ["hold_short", "takeoff_clearance"],
  },
  {
    id: "taxi",
    label: "Taxi Instruction",
    shortLabel: "Taxi",
    description: "Route an aircraft along the ground to a destination via named taxiways.",
    confusableWith: ["hold_short", "heading"],
  },
  {
    id: "frequency_change",
    label: "Frequency Change",
    shortLabel: "Frequency",
    description: "Instruction to contact a different control facility on a new frequency.",
    confusableWith: ["squawk", "traffic_advisory"],
  },
  {
    id: "squawk",
    label: "Squawk / Transponder Instruction",
    shortLabel: "Squawk",
    description: "Instruction to set a specific transponder code.",
    confusableWith: ["frequency_change", "taxi"],
  },
  {
    id: "traffic_advisory",
    label: "Traffic Advisory",
    shortLabel: "Traffic",
    description: "Information about nearby traffic, not a maneuvering instruction itself.",
    confusableWith: ["heading", "frequency_change"],
  },
];

export const CATEGORY_BY_ID: Record<string, OrderCategory> = Object.fromEntries(
  ORDER_CATEGORIES.map((c) => [c.id, c]),
);

export function getCategory(id: string): OrderCategory {
  const cat = CATEGORY_BY_ID[id];
  if (!cat) {
    throw new Error(`Unknown order category id: ${id}`);
  }
  return cat;
}
