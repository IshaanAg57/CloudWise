import type { EstimateResult } from "@/lib/engine";
import ElasticityChart from "./ElasticityChart";
import BreakEvenChart from "./BreakEvenChart";

const inr = (n: number) =>
  "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: 2 });

const LABELS = {
  onDemandIaas: "On-demand IaaS",
  reservedIaas: "Reserved IaaS",
  paas: "PaaS",
  saas: "SaaS",
  onPremise: "On-premise",
} as const;

export default function Results({ result }: { result: EstimateResult }) {
  const { recommendation, costs, elasticity, meta } = result;
  const keys = Object.keys(LABELS) as (keyof typeof LABELS)[];
  const cheapest = keys.reduce((a, b) => (costs[a].total <= costs[b].total ? a : b));

  return (
    <div className="space-y-6">
      <section className="rounded-lg border bg-white p-4">
        <h2 className="text-lg font-semibold">Recommendation</h2>
        <p className="mt-1 text-xl">
          <span className="font-bold text-blue-700">{recommendation.service}</span> on a{" "}
          <span className="font-bold text-blue-700">{recommendation.deployment}</span> cloud
        </p>
        <ul className="mt-2 list-disc pl-5 text-sm">
          {recommendation.reasons.map((r, i) => (
            <li key={i}>{r}</li>
          ))}
        </ul>
        <a href="/how-we-decide" className="mt-2 inline-block text-sm text-blue-700 underline">
          How we decide
        </a>
      </section>

      <section className="rounded-lg border bg-white p-4 overflow-x-auto">
        <h2 className="text-lg font-semibold">Monthly cost (30 days)</h2>
        <table className="mt-2 w-full text-sm">
          <thead>
            <tr className="border-b text-left">
              <th className="py-2">Option</th>
              <th>Compute</th>
              <th>Storage</th>
              <th>Transfer</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {keys.map((k) => (
              <tr key={k} className={"border-b " + (k === cheapest ? "bg-green-50 font-semibold" : "")}>
                <td className="py-2">
                  {LABELS[k]}
                  {k === cheapest && <span className="ml-2 text-xs text-green-700">cheapest</span>}
                  <div className="text-xs font-normal text-gray-500">{costs[k].detail}</div>
                </td>
                <td>{inr(costs[k].compute)}</td>
                <td>{inr(costs[k].storage)}</td>
                <td>{inr(costs[k].transfer)}</td>
                <td>{inr(costs[k].total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="rounded-lg border bg-white p-4">
        <h2 className="text-lg font-semibold">Elasticity simulation ({meta.vmSize} VM)</h2>
        <div className="mt-2 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
          <Stat label="Over-provisioning waste" value={elasticity.wastePct + "%"} />
          <Stat label="Fixed for peak / month" value={inr(elasticity.fixedMonthlyCost)} />
          <Stat label="With scaling / month" value={inr(elasticity.scaledMonthlyCost)} />
          <Stat label="Money saved / month" value={inr(elasticity.monthlySaving)} />
        </div>
        <div className="mt-4">
          <ElasticityChart
            needed={elasticity.needed}
            fixed={elasticity.fixed}
            available={elasticity.available}
          />
        </div>  
        <h3 className="mt-4 font-semibold">SLA breach hours</h3>
        {elasticity.breaches.length === 0 ? (
          <p className="text-sm text-green-700">None. The scale-up delay never left you short.</p>
        ) : (
          <ul className="mt-1 list-disc pl-5 text-sm text-red-700">
            {elasticity.breaches.map((b) => (
              <li key={b.hour}>
                {b.hour}:00 needed {b.needed} instances but only {b.available} were ready (short by {b.shortfall}).
              </li>
            ))}
          </ul>
        )}
      </section>
            <section className="rounded-lg border bg-white p-4">
        <h2 className="text-lg font-semibold">Break-even: on-premise vs cloud</h2>
        <div className="mt-2">
          <BreakEvenChart costs={costs} peakRps={meta.peakRps} />
        </div>
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded bg-gray-50 p-3">
      <div className="text-xs text-gray-500">{label}</div>
      <div className="text-base font-semibold">{value}</div>
    </div>
  );
}