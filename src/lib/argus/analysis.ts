// Pure analysis rules for ARGUS AI. No browser APIs here so it can be tested.

export type Detection = {
  label: string; // raw model class, e.g. "cannon_L4"
  building: string; // "cannon"
  level: number | null;
  score: number;
  box: { x: number; y: number; w: number; h: number }; // in original image pixels
};

export function parseLabel(label: string): { building: string; level: number | null } {
  const m = /^(.*?)[_\s-]+L(?:evel)?[_\s-]?(\d+)$/i.exec(label);
  if (m && m[1] && m[2]) return { building: m[1].toLowerCase(), level: Number(m[2]) };
  return { building: label.toLowerCase(), level: null };
}

export function prettyName(building: string): string {
  return building
    .split(/[_\s-]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

const GROUND_DEFENSE = ["cannon", "mortar", "wizard_tower", "bomb_tower", "x_bow", "inferno_tower"];
const AIR_DEFENSE = ["air_defense", "air_sweeper", "archer_tower", "wizard_tower", "x_bow", "inferno_tower", "air_bomb"];
const SPLASH = ["mortar", "wizard_tower", "bomb_tower"];

const matches = (b: string, list: string[]) => list.some((k) => b.includes(k));

export type Weakness = { title: string; detail: string; severity: "high" | "medium" | "low"; target?: Detection };

export function findWeaknesses(dets: Detection[]): Weakness[] {
  const out: Weakness[] = [];
  const defenses = dets.filter((d) => matches(d.building, GROUND_DEFENSE) || matches(d.building, AIR_DEFENSE));
  const leveled = defenses.filter((d) => d.level !== null);
  if (leveled.length > 0) {
    const avg = leveled.reduce((s, d) => s + (d.level ?? 0), 0) / leveled.length;
    for (const d of leveled) {
      if ((d.level ?? 0) <= avg - 2) {
        out.push({
          title: `Under-upgraded ${prettyName(d.building)}`,
          detail: `Level ${d.level} while defenses average level ${avg.toFixed(1)}. Attack from this side.`,
          severity: "high",
          target: d,
        });
      }
    }
  }
  if (!dets.some((d) => d.building.includes("air_defense")))
    out.push({ title: "No Air Defense found", detail: "Air troops like Balloons or Dragons can get in freely.", severity: "high" });
  if (!dets.some((d) => matches(d.building, SPLASH)))
    out.push({ title: "No splash defense found", detail: "Mass Barbarians or Archers will not be punished.", severity: "medium" });
  if (defenses.length > 0 && defenses.length < 4)
    out.push({ title: "Few defenses", detail: `Only ${defenses.length} defensive buildings detected.`, severity: "medium" });
  return out;
}

export type Strategy = { name: string; army: string; plan: string[] };

export function suggestStrategy(dets: Detection[]): Strategy {
  const air = dets.filter((d) => matches(d.building, AIR_DEFENSE)).length;
  const ground = dets.filter((d) => matches(d.building, GROUND_DEFENSE)).length;
  const hasAirDefense = dets.some((d) => d.building.includes("air_defense"));
  if (!hasAirDefense || air < ground / 2) {
    return {
      name: "Air attack",
      army: "Balloons or Dragons with Lightning spells",
      plan: ["Take out air-targeting defenses first.", "Deploy air troops in a wide line.", "Use spells on the strongest remaining defense."],
    };
  }
  if (!dets.some((d) => matches(d.building, SPLASH))) {
    return {
      name: "Mass ground swarm",
      army: "Barbarians and Archers (BARCH) with a Rage spell",
      plan: ["Spread troops around the edge.", "Follow with Archers behind the Barbarians.", "Rage the core when troops clump."],
    };
  }
  return {
    name: "Giant-led ground push",
    army: "Giants, Wall Breakers, Wizards and Healing",
    plan: ["Send Giants to tank the weakest side.", "Break walls with Wall Breakers.", "Wizards clear buildings behind the Giants; heal as needed."],
  };
}

export function buildingReport(dets: Detection[]) {
  const map = new Map<string, { building: string; count: number; levels: number[] }>();
  for (const d of dets) {
    const e = map.get(d.building) ?? { building: d.building, count: 0, levels: [] };
    e.count += 1;
    if (d.level !== null) e.levels.push(d.level);
    map.set(d.building, e);
  }
  return [...map.values()].sort((a, b) => b.count - a.count);
}
