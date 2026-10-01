import type { Question } from "./types";

/**
 * Two dimensions, deliberately separate:
 *  - tolerance  = willingness: how you'd feel and behave when the portfolio drops.
 *  - capacity   = ability: how much loss your actual situation could absorb.
 * A person can be fearless but unable to afford a loss (money needed in two
 * years), or nervous but able to wait decades. The suggested model follows
 * the MORE cautious of the two.
 */
export const QUESTIONS: Question[] = [
  {
    id: "drop-reaction",
    dimension: "tolerance",
    text: "Your portfolio falls 20% over three months. What would you most likely do?",
    options: [
      { label: "Sell everything to stop the losses", points: 1 },
      { label: "Sell some to reduce the risk", points: 2 },
      { label: "Hold and wait for it to recover", points: 3 },
      { label: "Buy more while prices are lower", points: 4 },
    ],
  },
  {
    id: "tradeoff",
    dimension: "tolerance",
    text: "Which range of possible one-year outcomes would you pick?",
    options: [
      { label: "Best case +5%, worst case −2%", points: 1 },
      { label: "Best case +12%, worst case −8%", points: 2 },
      { label: "Best case +20%, worst case −15%", points: 3 },
      { label: "Best case +30%, worst case −25%", points: 4 },
    ],
  },
  {
    id: "experience",
    dimension: "tolerance",
    text: "How would you describe your investing experience?",
    options: [
      { label: "None — this would be my first time", points: 1 },
      { label: "Some basics, like a savings or retirement account", points: 2 },
      { label: "Several years, including at least one big market drop", points: 3 },
      { label: "Extensive — comfortable with volatile investments", points: 4 },
    ],
  },
  {
    id: "priority",
    dimension: "tolerance",
    text: "What matters most for this money?",
    options: [
      { label: "Not losing any of it", points: 1 },
      { label: "Steady, modest growth", points: 2 },
      { label: "Growth, accepting some ups and downs", points: 3 },
      { label: "Maximum long-term growth — big swings are fine", points: 4 },
    ],
  },
  {
    id: "horizon",
    dimension: "capacity",
    text: "When will you need to start using this money?",
    options: [
      { label: "Within 3 years", points: 1, capsAt: "conservative" },
      { label: "In 3–5 years", points: 2, capsAt: "moderate" },
      { label: "In 6–10 years", points: 3 },
      { label: "In more than 10 years", points: 4 },
    ],
  },
  {
    id: "runway",
    dimension: "capacity",
    text: "If your main income stopped, how long could you cover essential expenses without touching these investments?",
    options: [
      { label: "Less than 3 months", points: 1, capsAt: "moderate" },
      { label: "3–6 months", points: 2 },
      { label: "6–12 months", points: 3 },
      { label: "More than a year", points: 4 },
    ],
  },
  {
    id: "share",
    dimension: "capacity",
    text: "How much of your total savings and investments is this money?",
    options: [
      { label: "Nearly all of it (over 75%)", points: 1, capsAt: "moderate" },
      { label: "Half to three-quarters", points: 2 },
      { label: "A quarter to half", points: 3 },
      { label: "Under a quarter", points: 4 },
    ],
  },
];
