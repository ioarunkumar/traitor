import { RULES } from "./ui";
export default function RulesPage() {
  return (
    <main className="mx-auto max-w-4xl space-y-6 p-8">
      <h1 className="font-display text-6xl font-extrabold text-brass">The Traitor</h1>
      <h2 className="font-display text-3xl">How to play</h2>
      <ol className="list-decimal space-y-3 pl-8 text-2xl">{RULES.map((r, i) => <li key={i}>{r}</li>)}</ol>
    </main>
  );
}
