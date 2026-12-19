"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Results from "@/components/Results";
import type { EstimateResult } from "@/lib/engine";

type Scenario = {
  id: string;
  name: string;
  created_at: string;
  workload: {
    users: number; storageGb: number; dataOutGb: number;
    needsOsControl: boolean; dataOnCampus: boolean; rps: number[];
  };
  result: EstimateResult;
};

export default function ScenarioPage() {
  const { id } = useParams<{ id: string }>();
  const [s, setS] = useState<Scenario | null>(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch(`/api/scenarios/${id}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) setError(data.error ?? "Scenario not found.");
        else setS(data);
      })
      .catch(() => setError("Could not reach the server."));
  }, [id]);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
    } catch {
      setError("Could not copy. Copy the address bar link instead.");
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 p-4 text-gray-900 sm:p-8">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex gap-4 text-sm">
          <a href="/" className="text-blue-700 underline">← New estimate</a>
          <a href="/compare" className="text-blue-700 underline">Compare scenarios</a>
        </div>
        {error && <p className="text-red-700">{error}</p>}
        {!s && !error && <p>Loading...</p>}
        {s && (
          <>
            <header className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h1 className="text-2xl font-bold">{s.name}</h1>
                <p className="text-sm text-gray-600">
                  {s.workload.users} users · {s.workload.storageGb} GB storage · {s.workload.dataOutGb} GB out ·
                  OS control: {s.workload.needsOsControl ? "yes" : "no"} · Data on campus: {s.workload.dataOnCampus ? "yes" : "no"}
                </p>
              </div>
              <button onClick={copyLink}
                className="rounded border border-blue-600 px-3 py-1 text-sm text-blue-700 hover:bg-blue-50">
                {copied ? "Link copied" : "Copy share link"}
              </button>
            </header>
            <Results result={s.result} />
          </>
        )}
      </div>
    </main>
  );
}