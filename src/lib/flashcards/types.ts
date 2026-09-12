export type FlashcardCategory =
  | "Regulation & Markets"
  | "Order Types & Trading"
  | "Equities & Corporate Actions"
  | "Debt & Fixed Income"
  | "Options"
  | "Accounts & Margin"
  | "Charting & Technicals";

export interface Flashcard {
  id: string;
  category: FlashcardCategory;
  term: string;
  definition: string;
}
