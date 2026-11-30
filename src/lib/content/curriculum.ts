import type { CEFR, Lesson, VocabCategory } from "./types";

export type PackEntry = [
  target: string,
  english: string,
  roman?: string,
  note?: string,
];

/** Vocabulary for the advanced lessons, keyed by lesson id. */
export type AdvancedPack = Partial<Record<string, PackEntry[]>>;

type CurriculumLesson = {
  id: string;
  level: CEFR;
  title: string;
  description: string;
  icon: string;
  category: VocabCategory;
  tip: { title: string; body: string };
};

/**
 * The B1–C2 spine shared by every course. Each language supplies six real
 * phrases per lesson in its own pack; the teaching notes and progression stay
 * consistent so the path feels like one curriculum.
 */
export const ADVANCED_CURRICULUM: CurriculumLesson[] = [
  {
    id: "feelings",
    level: "B1",
    title: "Feelings in detail",
    description: "Say how you feel, and why, without stopping at 'good' or 'bad'.",
    icon: "💭",
    category: "adjectives",
    tip: {
      title: "Feeling + reason",
      body: "Intermediate speakers stop at 'I am happy'. Add the cause: 'I'm worried about the interview', 'I'm looking forward to the trip'. The pattern feeling + about/with/of + noun carries most everyday emotional talk.",
    },
  },
  {
    id: "plans",
    level: "B1",
    title: "Plans and intentions",
    description: "Talk about what you intend to do, might do and have decided.",
    icon: "🗓️",
    category: "verbs",
    tip: {
      title: "Certainty ladder",
      body: "Sort future talk by certainty: decided ('I've decided to…'), intended ('I'm planning to…'), possible ('I might…'). Native speakers signal how firm a plan is before they give the details.",
    },
  },
  {
    id: "storytelling",
    level: "B1",
    title: "Telling a story",
    description: "Shape an anecdote with time markers and a clear ending.",
    icon: "📖",
    category: "connectors",
    tip: {
      title: "Time markers do the work",
      body: "A story becomes easy to follow when you signpost it: 'A few years ago…', 'At first…', 'Suddenly…', 'In the end…'. Learn these as a chain rather than as separate words.",
    },
  },
  {
    id: "work",
    level: "B2",
    title: "Work and study",
    description: "The vocabulary of deadlines, colleagues and career moves.",
    icon: "💼",
    category: "people",
    tip: {
      title: "Talk about the process",
      body: "Work talk is full of noun phrases: 'apply for a position', 'meet a deadline', 'take on a workload'. Learn the verb that goes with each noun and you will sound professional immediately.",
    },
  },
  {
    id: "health",
    level: "B2",
    title: "Health and appointments",
    description: "Describe symptoms, book a visit and understand the instructions.",
    icon: "🩺",
    category: "people",
    tip: {
      title: "Symptom, duration, request",
      body: "At a clinic, say three things in order: what is wrong, how long it has lasted, and what you need. 'I've had a headache for two days — can I make an appointment?' is a complete, useful script.",
    },
  },
  {
    id: "environment",
    level: "B2",
    title: "Planet and place",
    description: "Discuss climate, waste and the place you live like a local.",
    icon: "🌍",
    category: "adjectives",
    tip: {
      title: "From problem to solution",
      body: "Environmental talk pairs a problem with a response: pollution → reduce traffic, waste → recycle, floods → better drainage. Learning pairs instead of single words makes debate far easier.",
    },
  },
  {
    id: "debate",
    level: "C1",
    title: "Taking a position",
    description: "Concede, qualify and disagree without sounding hostile.",
    icon: "⚖️",
    category: "connectors",
    tip: {
      title: "Concede first",
      body: "Advanced disagreement usually starts with agreement: 'I take your point, but…'. Conceding one detail buys you the right to challenge the rest, and it keeps the tone collaborative.",
    },
  },
  {
    id: "register",
    level: "C1",
    title: "Formal and casual",
    description: "Move between a boardroom, an email and a night out.",
    icon: "🎩",
    category: "politeness",
    tip: {
      title: "Distance is politeness",
      body: "Formal register adds distance: longer requests, conditionals and passive forms. 'Could you possibly…?' is not more polite because it is complicated, but because it leaves the other person a graceful way to say no.",
    },
  },
  {
    id: "nuance",
    level: "C1",
    title: "Hedging and nuance",
    description: "Avoid overclaiming with the phrases that soften a statement.",
    icon: "🎚️",
    category: "connectors",
    tip: {
      title: "Hedges are not weakness",
      body: "Hedging ('to some extent', 'by and large', 'not necessarily') makes claims more accurate, not less confident. Academics and diplomats hedge because the world is complicated, not because they are unsure.",
    },
  },
  {
    id: "rhetoric",
    level: "C2",
    title: "Rhetoric and persuasion",
    description: "Frame an argument, name a fallacy and land your point.",
    icon: "🎤",
    category: "connectors",
    tip: {
      title: "Name the frame",
      body: "Strong speakers tell you how to read the argument: 'Let me be clear', 'The fact of the matter is…', 'That's an oversimplification'. These frames signal confidence and make the listener wait for the claim.",
    },
  },
  {
    id: "negotiation",
    level: "C2",
    title: "Negotiation and compromise",
    description: "Set a bottom line, trade concessions and close a deal.",
    icon: "🤝",
    category: "verbs",
    tip: {
      title: "Conditional distance",
      body: "Negotiators use past and conditional forms to keep proposals reversible: 'If we were to lower the price, would you commit?' The grammar creates room to retreat without losing face.",
    },
  },
  {
    id: "precision",
    level: "C2",
    title: "Precision and style",
    description: "Replace vague praise and blame with exact, memorable words.",
    icon: "✒️",
    category: "adjectives",
    tip: {
      title: "One exact word",
      body: "At C2 the win is precision: 'subtle' instead of 'a little', 'untenable' instead of 'not possible', 'meticulous' instead of 'very careful'. Choose the single word that carries the judgement.",
    },
  },

  {
    id: "time",
    level: "A1",
    title: "Time and days",
    description: "Say when things happen: today, tomorrow, later this week.",
    icon: "⏰",
    category: "essentials",
    tip: {
      title: "Anchor every plan",
      body: "Time words turn isolated nouns into usable plans. Learn today, tomorrow and later as a set, then attach them to a verb you already know: 'tomorrow I go', 'later I call'.",
    },
  },
  {
    id: "shopping",
    level: "A2",
    title: "At the market",
    description: "Ask prices, compare options and pay without switching to English.",
    icon: "🛍️",
    category: "essentials",
    tip: {
      title: "Price, compare, pay",
      body: "Shopping follows a script: ask the price, react to it, ask for a cheaper option, then choose how to pay. Rehearse the whole exchange once and every market becomes manageable.",
    },
  },
  {
    id: "arrangements",
    level: "B1",
    title: "Making arrangements",
    description: "Agree a time, warn about delays and move a plan gracefully.",
    icon: "📅",
    category: "verbs",
    tip: {
      title: "Confirm, then protect",
      body: "A good arrangement has two halves: confirm the plan ('see you at six') and protect it ('if I'm late, I'll message'). Learn both halves so a small delay does not become a cancelled plan.",
    },
  },
  {
    id: "problems",
    level: "B2",
    title: "Solving problems",
    description: "Explain what broke, ask for a fix and follow up politely.",
    icon: "🛠️",
    category: "connectors",
    tip: {
      title: "Fact, request, timeline",
      body: "Complaints work best as three calm moves: state the fact, make a specific request, give a timeline. 'It isn't working — could you check it? I'll follow up tomorrow.'",
    },
  },
  {
    id: "meetings",
    level: "C1",
    title: "Meetings that move",
    description: "Steer a meeting: revisit, add, agree, park and close with actions.",
    icon: "📊",
    category: "connectors",
    tip: {
      title: "Park it, don't fight it",
      body: "Strong facilitators protect the agenda: 'Let's park that for now' keeps a useful tangent without derailing the meeting. Always close with owners and next steps.",
    },
  },
  {
    id: "speaking",
    level: "C2",
    title: "Public speaking",
    description: "Open, signpost, concede and close a talk with poise.",
    icon: "🎙️",
    category: "connectors",
    tip: {
      title: "Signpost the journey",
      body: "Audiences relax when they know where they are: 'Let me begin with…', 'This brings me to…', 'To conclude…'. Signposting is not filler — it is the map.",
    },
  },
];

/** Build the advanced lessons for one language from its compact pack. */
export function buildAdvancedLessons(pack: AdvancedPack): Lesson[] {
  return ADVANCED_CURRICULUM.flatMap((definition) => {
    const entries = pack[definition.id];
    if (!entries) return [];
    return [
      {
        id: definition.id,
        title: definition.title,
        description: definition.description,
        unit: ["A1", "A2", "B1", "B2", "C1", "C2"].indexOf(definition.level) + 1,
        level: definition.level,
        icon: definition.icon,
        tip: definition.tip,
        vocab: entries.map(([target, english, roman, note], index) => ({
          id: `${definition.id}-${index + 1}`,
          target,
          english,
          ...(roman ? { roman } : {}),
          ...(note ? { note } : {}),
          category: definition.category,
        })),
      },
    ];
  });
}
