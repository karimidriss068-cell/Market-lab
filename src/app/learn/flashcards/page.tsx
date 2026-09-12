import { FlashcardsView } from "./flashcards-view";

export const metadata = {
  title: "Flashcards — Market Lab",
  description: "SIE/Series 7 term-of-the-day and a flip-to-reveal flashcard deck.",
};

export default function FlashcardsPage() {
  return (
    <div>
      <h1 className="font-serif text-2xl tracking-tight text-ink">Flashcards</h1>
      <p className="mt-2 text-sm text-muted">
        A term of the day, plus a flip-to-reveal deck across regulation, order types, equities,
        fixed income, options, margin, and charting — general SIE/Series 7 exam-prep terms, not
        investment advice.
      </p>
      <div className="mt-6">
        <FlashcardsView />
      </div>
    </div>
  );
}
