// TEMPORARY, preview only: three Uzbek voices to choose from.
import { notFound } from "next/navigation";
export const dynamic = "force-dynamic";
export default function Page() {
  if (process.env.VERCEL_ENV !== "preview") notFound();
  return (
    <main className="shell stack">
      <h1>Узбекский голос Миродила</h1>
      {(["will", "liam", "eric"] as const).map((v, i) => (
        <div key={v} className="card stack">
          <h2>Голос {i + 1}: {{ will: "Will", liam: "Liam", eric: "Eric" }[v]}</h2>
          <p style={{ margin: 0 }}>Приветствие</p>
          <audio controls preload="none" src={`/api/voice-try?v=${v}&t=0`} />
          <p style={{ margin: 0 }}>Отрывок истории</p>
          <audio controls preload="none" src={`/api/voice-try?v=${v}&t=1`} />
        </div>
      ))}
    </main>
  );
}
