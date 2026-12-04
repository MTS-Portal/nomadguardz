import { useState } from "react";
import {
  clearDashscopeKey, clearGenmagicKey, clearLumaKey, clearMinimaxKey, clearWanKey,
  saveDashscopeKey, saveGenmagicKey, saveLumaKey, saveMinimaxKey, saveWanKey,
} from "@/lib/nomadguard/api";

type Provider = { name: string; label: string; envName: string; save: (apiKey: string) => Promise<unknown>; clear: () => Promise<unknown> };

const PROVIDERS: Provider[] = [
  { name: "minimax", label: "MiniMax", envName: "MINIMAX_API_KEY", save: (apiKey) => saveMinimaxKey({ data: { apiKey } }), clear: () => clearMinimaxKey({}) },
  { name: "wan", label: "Wan", envName: "WAN_API_KEY", save: (apiKey) => saveWanKey({ data: { apiKey } }), clear: () => clearWanKey({}) },
  { name: "dashscope", label: "DashScope / QwenCloud", envName: "DASHSCOPE_API_KEY", save: (apiKey) => saveDashscopeKey({ data: { apiKey } }), clear: () => clearDashscopeKey({}) },
  { name: "luma", label: "Luma", envName: "LUMA_API_KEY", save: (apiKey) => saveLumaKey({ data: { apiKey } }), clear: () => clearLumaKey({}) },
  { name: "genmagic", label: "GenMagic", envName: "GENMAGIC_API_KEY", save: (apiKey) => saveGenmagicKey({ data: { apiKey } }), clear: () => clearGenmagicKey({}) },
];

function ExtraKeyRow({ p }: { p: Provider }) {
  const [key, setKey] = useState("");
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="rounded-card border border-line p-4"
      onSubmit={(event) => {
        event.preventDefault();
        setBusy(true); setNote(null);
        void p.save(key)
          .then(() => { setKey(""); setNote(`${p.label} key saved. NOTE: provider route is integration-ready but not live-verified; generation isn't guaranteed.`); })
          .catch((e: unknown) => setNote(e instanceof Error ? e.message : "Could not save key."))
          .finally(() => setBusy(false));
      }}
    >
      <label className="block text-sm font-medium" htmlFor={`extra-${p.name}`}>{p.label} API key</label>
      <div className="mt-1 flex flex-wrap gap-2">
        <input id={`extra-${p.name}`} type="password" value={key} onChange={(e) => setKey(e.target.value)}
          placeholder={`Paste key or set ${p.envName}`} className="min-w-0 flex-1 rounded-card border border-line bg-paper px-3 py-2 text-sm" autoComplete="off" />
        <button type="submit" disabled={busy} className="rounded-full bg-navy px-4 py-2 text-sm text-on-navy disabled:opacity-60">Save</button>
        <button type="button" onClick={() => void p.clear().then(() => setNote("Cleared."))} className="rounded-full border border-line px-4 py-2 text-sm">Clear</button>
      </div>
      {note && <p className="mt-2 text-sm text-muted">{note}</p>}
    </form>
  );
}

export function ExtraVideoKeys() {
  return (
    <section className="mt-6 space-y-3">
      <h2 className="text-lg font-semibold">More video providers (integration-ready)</h2>
      <p className="text-sm text-muted">
        Add a key to mark the provider configured and unlock its listed models in the video dropdown. Models are listed honestly;
        provider routes are not live-verified, so generation isn't guaranteed. (Auto only picks fully-ready models.)
        GenMagic is fully wired (genmagic.co /videos + poll). DashScope / QwenCloud is wired with free-first text-to-video models that auto-swap when one model's quota runs out. MiniMax, Wan, and Luma routes are not live-verified here.
      </p>
      {PROVIDERS.map((p) => <ExtraKeyRow key={p.name} p={p} />)}
    </section>
  );
}
