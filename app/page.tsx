"use client";
import { useState } from "react";
import Results from "@/components/Results";
import { TEMPLATES } from "@/lib/templates";
import type { EstimateResult } from "@/lib/engine";
import { useRouter } from "next/navigation";

export default function Home() {
  const [users, setUsers] = useState(500);
  const [storageGb, setStorageGb] = useState(100);
  const [dataOutGb, setDataOutGb] = useState(50);
  const [needsOsControl, setNeedsOsControl] = useState(false);
  const [dataOnCampus, setDataOnCampus] = useState(false);
  const [rps, setRps] = useState<number[]>(TEMPLATES["College ERP"]);
  const [result, setResult] = useState<EstimateResult | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const [name, setName] = useState("");

  function setHour(hour: number, value: number) {
    setRps((prev) => prev.map((v, i) => (i === hour ? value : v)));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/estimate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ users, rps, storageGb, dataOutGb, needsOsControl, dataOnCampus }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong.");
        setResult(null);
      } else {
        setResult(data);
      }
    } catch {
      setError("Could not reach the server. Check your internet and try again.");
    }
    setLoading(false);
  }

    async function save() {
    setError("");
    try {
      const res = await fetch("/api/scenarios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          workload: { users, rps, storageGb, dataOutGb, needsOsControl, dataOnCampus },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not save.");
        return;
      }
      router.push(`/scenario/${data.id}`);
    } catch {
      setError("Could not reach the server. Try again.");
    }
  }

  const input = "mt-1 w-full rounded border border-gray-300 bg-white p-2 text-black";

  return (
    <main className="min-h-screen bg-gray-50 p-4 text-gray-900 sm:p-8">
      <div className="mx-auto max-w-4xl space-y-6">
        <header className="rounded-xl bg-gradient-to-r from-blue-700 to-indigo-600 p-6 text-white shadow">
          <h1 className="text-3xl font-bold">☁️ CloudWise</h1>
          <p className="text-blue-100">
            Find the right cloud service model, deployment model and monthly cost for your workload.
          </p>
        </header>

        <form onSubmit={submit} className="space-y-4 rounded-lg border bg-white p-4">
          <h2 className="text-lg font-semibold">Your workload</h2>

          <div className="grid gap-4 sm:grid-cols-3">
            <label className="text-sm">
              Users
              <input type="number" min={0} className={input} value={users}
                onChange={(e) => setUsers(Number(e.target.value))} />
            </label>
            <label className="text-sm">
              Storage (GB)
              <input type="number" min={0} className={input} value={storageGb}
                onChange={(e) => setStorageGb(Number(e.target.value))} />
            </label>
            <label className="text-sm">
              Data out per month (GB)
              <input type="number" min={0} className={input} value={dataOutGb}
                onChange={(e) => setDataOutGb(Number(e.target.value))} />
            </label>
          </div>

          <div className="flex flex-wrap gap-6 text-sm">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={needsOsControl}
                onChange={(e) => setNeedsOsControl(e.target.checked)} />
              I need OS-level control
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={dataOnCampus}
                onChange={(e) => setDataOnCampus(e.target.checked)} />
              Data must stay on campus
            </label>
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="font-medium">24-hour traffic (requests per second). Templates:</span>
              {Object.keys(TEMPLATES).map((name) => (
                <button key={name} type="button"
                  className="rounded border border-blue-600 px-3 py-1 text-blue-700 hover:bg-blue-50"
                  onClick={() => setRps(TEMPLATES[name])}>
                  {name}
                </button>
              ))}
            </div>
            <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-12">
              {rps.map((v, h) => (
                <label key={h} className="text-xs text-gray-600">
                  {h}:00
                  <input type="number" min={0}
                    className="mt-1 w-full rounded border border-gray-300 bg-white p-1 text-black"
                    value={v} onChange={(e) => setHour(h, Number(e.target.value))} />
                </label>
              ))}
            </div>
          </div>

          <button type="submit" disabled={loading}
            className="rounded bg-blue-700 px-5 py-2 font-medium text-white hover:bg-blue-800 disabled:opacity-50">
            {loading ? "Calculating..." : "Estimate"}
          </button>
          {error && <p className="text-sm text-red-700">{error}</p>}
        </form>

                {result && (
          <div className="flex flex-wrap items-center gap-2 rounded-lg border bg-white p-4">
            <input
              className="rounded border border-gray-300 bg-white p-2 text-sm text-black"
              placeholder="Name this scenario"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <button type="button" onClick={save}
              className="rounded bg-green-700 px-4 py-2 text-sm font-medium text-white hover:bg-green-800">
              Save scenario
            </button>
            <a href="/compare" className="text-sm text-blue-700 underline">Compare scenarios</a>
            <a href="/how-we-decide" className="text-sm text-blue-700 underline">How we decide</a>
          </div>
        )}
        {result && <Results result={result} />}
      </div>
    </main>
  );
}