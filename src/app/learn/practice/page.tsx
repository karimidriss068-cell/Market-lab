import { PracticeView } from "./practice-view";

export const metadata = {
  title: "Practice — Market Lab",
  description: "Predict what a real chart does next, then see which signals actually played out.",
};

export default function PracticePage() {
  return (
    <div>
      <h1 className="font-serif text-2xl tracking-tight text-ink">Practice</h1>
      <p className="mt-2 text-sm text-muted">
        A random real chart, cut off {"~"}12 bars early. Predict the direction and pick the signal(s)
        you&apos;re reading it from, then reveal what actually happened — and which of your signals
        called it correctly.
      </p>
      <div className="mt-6">
        <PracticeView />
      </div>
    </div>
  );
}
