import { useCallback, useEffect, useRef, useState } from "react";
import { Upload, Crosshair, ShieldAlert, Swords, ListChecks, Loader2 } from "lucide-react";
import {
  buildingReport, findWeaknesses, prettyName, suggestStrategy, type Detection,
} from "@/lib/argus/analysis";

type Tab = "detect" | "weak" | "strategy" | "report";
const TABS: { id: Tab; label: string; icon: typeof Crosshair }[] = [
  { id: "detect", label: "Detection", icon: Crosshair },
  { id: "weak", label: "Weaknesses", icon: ShieldAlert },
  { id: "strategy", label: "Attack plan", icon: Swords },
  { id: "report", label: "Building report", icon: ListChecks },
];

export default function Analyzer() {
  const [src, setSrc] = useState<string | null>(null);
  const [dets, setDets] = useState<Detection[] | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "running" | "error">("loading");
  const [err, setErr] = useState("");
  const [tab, setTab] = useState<Tab>("detect");
  const [sel, setSel] = useState<number | null>(null);
  const [minScore, setMinScore] = useState(0.35);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    import("@/lib/argus/detector")
      .then((m) => m.warmup())
      .then(() => setStatus("idle"))
      .catch((e: unknown) => { setStatus("error"); setErr(e instanceof Error ? e.message : "Model failed to load"); });
  }, []);

  const run = useCallback(async () => {
    const img = imgRef.current;
    if (!img) return;
    setStatus("running");
    try {
      const m = await import("@/lib/argus/detector");
      setDets(await m.detect(img, minScore));
      setStatus("idle");
    } catch (e) {
      setStatus("error");
      setErr(e instanceof Error ? e.message : "Detection failed");
    }
  }, [minScore]);

  const onFile = (f: File | undefined) => {
    if (!f) return;
    setDets(null); setSel(null);
    setSrc(URL.createObjectURL(f));
  };

  const weaknesses = dets ? findWeaknesses(dets) : [];
  const strategy = dets ? suggestStrategy(dets) : null;
  const report = dets ? buildingReport(dets) : [];
  const highlight = tab === "weak" ? new Set(weaknesses.map((w) => w.target).filter(Boolean)) : null;
  const img = imgRef.current;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <section className="rounded-xl border border-border bg-card p-4">
        {!src ? (
          <label
            className="flex aspect-video cursor-pointer flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed border-primary/40 text-center hover:bg-primary/5"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); onFile(e.dataTransfer.files[0]); }}
          >
            <Upload className="size-10 text-primary" />
            <span className="font-display text-xl">Drop a base screenshot</span>
            <span className="text-sm text-muted-foreground">or click to choose a file</span>
            <input aria-label="Upload screenshot" type="file" accept="image/*" className="sr-only" onChange={(e) => onFile(e.target.files?.[0])} />
          </label>
        ) : (
          <div className="relative">
            <img ref={imgRef} src={src} alt="Your base" className="w-full rounded-lg" onLoad={run} />
            {dets && img && dets.map((d, i) => {
              const sx = 100 / img.naturalWidth, sy = 100 / img.naturalHeight;
              const weak = highlight?.has(d);
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => setSel(i)}
                  title={`${prettyName(d.building)} ${d.level ? `L${d.level}` : ""}`}
                  className={`absolute rounded-sm border-2 ${weak ? "border-destructive bg-destructive/25" : sel === i ? "border-accent bg-accent/25" : "border-primary/90"} ${highlight && !weak ? "opacity-30" : ""}`}
                  style={{ left: `${d.box.x * sx}%`, top: `${d.box.y * sy}%`, width: `${d.box.w * sx}%`, height: `${d.box.h * sy}%` }}
                >
                  <span className="absolute -top-5 left-0 whitespace-nowrap rounded bg-background/85 px-1 text-[10px] font-semibold text-foreground">
                    {prettyName(d.building)}{d.level ? ` L${d.level}` : ""}
                  </span>
                </button>
              );
            })}
            {status === "running" && (
              <div className="absolute inset-0 flex items-center justify-center rounded-lg bg-background/60">
                <Loader2 className="size-8 animate-spin text-primary" />
              </div>
            )}
          </div>
        )}
        <div className="mt-4 flex flex-wrap items-center gap-4 text-sm">
          {src && (
            <label className="cursor-pointer rounded-md border border-border px-3 py-1.5 hover:bg-muted">
              New screenshot
              <input type="file" accept="image/*" className="sr-only" onChange={(e) => onFile(e.target.files?.[0])} />
            </label>
          )}
          <label className="flex items-center gap-2">
            Confidence {Math.round(minScore * 100)}%
            <input type="range" min={0.1} max={0.9} step={0.05} value={minScore} onChange={(e) => setMinScore(Number(e.target.value))} onMouseUp={run} onTouchEnd={run} />
          </label>
          <span className="text-muted-foreground">
            {status === "loading" ? "Loading AI model…" : status === "error" ? `Error: ${err}` : "Runs on your device — images are never uploaded."}
          </span>
        </div>
      </section>

      <section className="rounded-xl border border-border bg-card">
        <div className="grid grid-cols-4 border-b border-border">
          {TABS.map((t) => (
            <button key={t.id} type="button" onClick={() => setTab(t.id)}
              className={`flex flex-col items-center gap-1 px-2 py-3 text-xs font-semibold ${tab === t.id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"}`}>
              <t.icon className="size-4" />{t.label}
            </button>
          ))}
        </div>
        <div className="p-5">
          {!dets ? (
            <p className="text-muted-foreground">Upload a screenshot to see the analysis.</p>
          ) : tab === "detect" ? (
            <div className="space-y-3">
              <p className="font-display text-3xl">{dets.length} <span className="text-base text-muted-foreground">buildings found</span></p>
              {sel !== null && dets[sel] ? (
                <div className="rounded-lg bg-muted p-3">
                  <p className="font-semibold">{prettyName(dets[sel].building)}</p>
                  <p className="text-sm">Level: {dets[sel].level ?? "Unknown"} · Confidence {Math.round(dets[sel].score * 100)}%</p>
                </div>
              ) : <p className="text-sm text-muted-foreground">Tap a box on the screenshot for details.</p>}
            </div>
          ) : tab === "weak" ? (
            <ul className="space-y-3">
              {weaknesses.length === 0 && <li className="text-muted-foreground">No obvious weaknesses found.</li>}
              {weaknesses.map((w, i) => (
                <li key={i} className="rounded-lg border-l-4 border-destructive bg-muted p-3">
                  <p className="font-semibold">{w.title} <span className="text-xs uppercase text-muted-foreground">{w.severity}</span></p>
                  <p className="text-sm">{w.detail}</p>
                </li>
              ))}
            </ul>
          ) : tab === "strategy" && strategy ? (
            <div className="space-y-3">
              <p className="font-display text-2xl text-primary">{strategy.name}</p>
              <p className="text-sm"><span className="font-semibold">Army:</span> {strategy.army}</p>
              <ol className="list-decimal space-y-1 pl-5 text-sm">{strategy.plan.map((p) => <li key={p}>{p}</li>)}</ol>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead><tr className="text-left text-muted-foreground"><th className="pb-2">Building</th><th>Count</th><th>Levels</th></tr></thead>
              <tbody>
                {report.map((r) => (
                  <tr key={r.building} className="border-t border-border">
                    <td className="py-2">{prettyName(r.building)}</td><td>{r.count}</td>
                    <td>{r.levels.length ? [...r.levels].sort((a, b) => a - b).join(", ") : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </div>
  );
}
