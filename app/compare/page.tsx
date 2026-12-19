"use client";
import { useEffect, useState } from "react";
import type { EstimateResult } from "@/lib/engine";

type Item = { id: string; name: string; created_at: string };
type Full = { id: string; name: string; result: EstimateResult };

const inr = (n: number) => "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: 2 });

const ROWS = [
  ["On-demand IaaS", "onDemandIaas"],
  ["Reserved IaaS", "reservedIaas"],
  ["PaaS", "paas"],
  ["SaaS", "saas"],
  ["On-premise", "onPremise"],
] as const;

async function load(id: string, set: (v: Full | null) => void) {
  if (!id) { set(null); return; }
  const res = await fetch(`/api/scenarios/${id}`);
  set(res.ok ? await res.json() : null);
}

export default function ComparePage() {
  const [list, setList] = useState<Item[]>([]);
  const [aId, setAId] = useState("");
  const [bId, setBId] = useState("");
  const [a, setA] = useState<Full | null>(null);
  const [b, setB] = useState<Full | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/scenarios")
      .then((r) => r.json())
      .then((d) => setList(d.scenarios ?? []))
      .catch(() => setError("Could not load saved scenarios."));
  }, []);

  const select = "mt-1 w-full rounded border border-gray-300 bg-white p-2 text-black";
  const both = a && b;

  return (
    <main className="min-h-screen bg-gray-50 p-4 text-gray-900 sm:p-8">
      <div className="mx-auto max-w-4xl space-y-6">
        <a href="/" className="text-sm text-blue-700 underline">← Back to CloudWise</a>
        <h1 className="text-3xl font-bold">Compare scenarios</h1>
        {error && <p className="text-red-700">{error}</p>}
        {list.length < 2 && (
          <p className="text-sm text-gray-600">Save at least two scenarios first, then pick them here.</p>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm">
            Scenario A
            <select className={select} value={aId}
              onChange={(e) => { setAId(e.target.value); load(e.target.value, setA); }}>
              <option value="">Choose...</option>
              {list.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </label>
          <label className="text-sm">
            Scenario B
            <select className={select} value={bId}
              onChange={(e) => { setBId(e.target.value); load(e.target.value, setB); }}>
              <option value="">Choose...</option>
              {list.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </label>
        </div>

        {both && (
          <div className="overflow-x-auto rounded-lg border bg-white p-4">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left">
                  <th className="py-2"></th>
                  <th>{a.name}</th>
                  <th>{b.name}</th>
                  <th>Difference (B − A)</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b">
                  <td className="py-2 font-medium">Recommendation</td>
                  <td>{a.result.recommendation.service} / {a.result.recommendation.deployment}</td>
                  <td>{b.result.recommendation.service} / {b.result.recommendation.deployment}</td>
                  <td></td>
                </tr>
                {ROWS.map(([label, key]) => {
                  const x = a.result.costs[key].total;
                  const y = b.result.costs[key].total;
                  return (
                    <tr key={key} className="border-b">
                      <td className="py-2 font-medium">{label} total</td>
                      <td>{inr(x)}</td>
                      <td>{inr(y)}</td>
                      <td>{(y - x >= 0 ? "+" : "−") + inr(Math.abs(y - x))}</td>
                    </tr>
                  );
                })}
                <tr className="border-b">
                  <td className="py-2 font-medium">Peak requests/s</td>
                  <td>{a.result.meta.peakRps}</td>
                  <td>{b.result.meta.peakRps}</td>
                  <td></td>
                </tr>
                <tr className="border-b">
                  <td className="py-2 font-medium">Over-provisioning waste</td>
                  <td>{a.result.elasticity.wastePct}%</td>
                  <td>{b.result.elasticity.wastePct}%</td>
                  <td></td>
                </tr>
                <tr className="border-b">
                  <td className="py-2 font-medium">Saved by scaling / month</td>
                  <td>{inr(a.result.elasticity.monthlySaving)}</td>
                  <td>{inr(b.result.elasticity.monthlySaving)}</td>
                  <td></td>
                </tr>
                <tr>
                  <td className="py-2 font-medium">SLA breach hours</td>
                  <td>{a.result.elasticity.breaches.length}</td>
                  <td>{b.result.elasticity.breaches.length}</td>
                  <td></td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}