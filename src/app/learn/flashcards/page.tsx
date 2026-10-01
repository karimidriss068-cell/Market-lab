import { FlashcardsView } from "./flashcards-view";
import { getTermOfTheDay } from "@/lib/flashcards";

// "Term of the day" depends on today's date, so this must render per request —
// a statically prerendered page would freeze the term at whatever day it was built.
export const dynamic = "force-dynamic";

export const metadata = {
  title: "Flashcards — Market Lab",
  description: "SIE/Series 7 term-of-the-day and a flip-to-reveal flashcard deck.",
};

export default function FlashcardsPage() {
  const termOfDay = getTermOfTheDay();
  return (
    <div>
      <h1 className="font-serif text-2xl tracking-tight text-ink">Flashcards</h1>
      <p className="mt-2 text-sm text-muted">
        A term of the day, plus a flip-to-reveal deck across regulation, order types, equities,
        fixed income, options, margin, and charting — general SIE/Series 7 exam-prep terms, not
        investment advice.
      </p>
      <div className="mt-6">
        <FlashcardsView termOfDay={termOfDay} />
      </div>
    </div>
  );
}
