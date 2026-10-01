import { SettingsView } from "./settings-view";

export const metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <div>
      <h1 className="font-serif text-2xl tracking-tight text-ink">Settings</h1>
      <p className="mt-2 text-sm text-muted">
        Data provider status, rate limits, and where your data actually lives.
      </p>
      <div className="mt-6">
        <SettingsView />
      </div>
    </div>
  );
}
