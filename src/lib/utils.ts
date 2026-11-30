export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

/** Keeps language accent colours readable on both the dark and light themes. */
export function readableAccent(hex: string) {
  return `color-mix(in srgb, ${hex} 55%, var(--fg))`;
}

export function todayKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function addDays(dateKey: string, days: number): string {
  const [year, month, day] = dateKey.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + days);
  return todayKey(date);
}

export function daysBetween(from: string, to: string): number {
  const [fy, fm, fd] = from.split("-").map(Number);
  const [ty, tm, td] = to.split("-").map(Number);
  const a = new Date(fy, fm - 1, fd).getTime();
  const b = new Date(ty, tm - 1, td).getTime();
  return Math.round((b - a) / 86_400_000);
}

export function greeting(name?: string): string {
  const hour = new Date().getHours();
  const part = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  return name ? `${part}, ${name}` : part;
}

export function normalizeAnswer(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\u064b-\u065f\u0670]/g, "")
    .replace(/\u0640/g, "")
    .toLowerCase()
    .replace(/[ɛ]/g, "e")
    .replace(/[ɔ]/g, "o")
    .replace(/[’‘`']/g, "")
    .replace(/ß/g, "ss")
    .replace(/[.!?¿¡,;:،؟…«»"()\[\]「」『』【】・。、，！？〜～]/g, " ")
    .replace(/[-–—]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function hashString(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** Small deterministic PRNG so server and client render the same exercises. */
export function mulberry32(seed: number) {
  let a = seed;
  return function random() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(items: T[], random: () => number = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function pickRandom<T>(items: T[], count: number, random = Math.random): T[] {
  return shuffle(items, random).slice(0, count);
}

const LEVELS = [
  { at: 0, name: "Newcomer" },
  { at: 120, name: "Wanderer" },
  { at: 300, name: "Explorer" },
  { at: 600, name: "Conversationalist" },
  { at: 1000, name: "Traveller" },
  { at: 1500, name: "Wordsmith" },
  { at: 2200, name: "Storyteller" },
  { at: 3000, name: "Linguist" },
  { at: 4000, name: "Polyglot" },
  { at: 5200, name: "World Citizen" },
];

export function levelInfo(xp: number) {
  let index = 0;
  for (let i = 0; i < LEVELS.length; i += 1) {
    if (xp >= LEVELS[i].at) index = i;
  }
  const current = LEVELS[index];
  const next = LEVELS[index + 1];
  const span = next ? next.at - current.at : 1;
  const progress = next
    ? Math.min(100, Math.round(((xp - current.at) / span) * 100))
    : 100;
  return {
    level: index + 1,
    title: current.name,
    nextAt: next?.at ?? null,
    progress,
    xpIntoLevel: xp - current.at,
    levelSpan: next ? next.at - current.at : 0,
  };
}

export function relativeDate(dateKey: string): string {
  const diff = daysBetween(dateKey, todayKey());
  if (diff === 0) return "today";
  if (diff === 1) return "yesterday";
  if (diff > 1 && diff < 7) return `${diff} days ago`;
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: year === new Date().getFullYear() ? undefined : "numeric",
  });
}

export function pluralize(count: number, singular: string, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`;
}
