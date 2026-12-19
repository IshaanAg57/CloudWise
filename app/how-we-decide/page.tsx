import { PARAMS, RATES } from "@/config";

export default function HowWeDecide() {
  const util = PARAMS.targetUtilisation * 100;
  const onPremCap = RATES.onPrem.capacity * PARAMS.targetUtilisation;
  return (
    <main className="min-h-screen bg-gray-50 p-4 text-gray-900 sm:p-8">
      <div className="mx-auto max-w-3xl space-y-6">
        <a href="/" className="text-sm text-blue-700 underline">← Back to CloudWise</a>
        <h1 className="text-3xl font-bold">How we decide</h1>

        <section className="rounded-lg border bg-white p-4">
          <h2 className="text-lg font-semibold">System parameters (from config.ts)</h2>
          <ul className="mt-2 list-disc pl-5 text-sm">
            <li>Target utilisation: {util}% per instance</li>
            <li>Minimum instances: {PARAMS.minInstances} at every hour</li>
            <li>Scale-up delay: {PARAMS.scaleUpDelayHours} hour. A new instance serves traffic only from the next hour.</li>
            <li>Month: {PARAMS.daysPerMonth} days = {PARAMS.hoursPerMonth} hours</li>
          </ul>
        </section>

        <section className="rounded-lg border bg-white p-4">
          <h2 className="text-lg font-semibold">Instances needed in an hour</h2>
          <p className="mt-2 text-sm">
            ceiling(requests per second ÷ (instance capacity × {PARAMS.targetUtilisation})), never below {PARAMS.minInstances}.
          </p>
        </section>

        <section className="rounded-lg border bg-white p-4">
          <h2 className="text-lg font-semibold">How each cost is worked out</h2>
          <ul className="mt-2 list-disc pl-5 text-sm space-y-1">
            <li><b>On-demand IaaS:</b> we try Small, Medium and Large and show the cheapest. Each hour you pay for the instances needed, times 24 hours times {PARAMS.daysPerMonth} days.</li>
            <li><b>Reserved IaaS:</b> instances sized for the peak hour, {RATES.reservedDiscount * 100}% off, charged for all {PARAMS.hoursPerMonth} hours.</li>
            <li><b>PaaS:</b> ₹{RATES.paas.pricePerHour} per hour per instance of {RATES.paas.capacity} req/s, scaling one instance at a time.</li>
            <li><b>SaaS:</b> ₹{RATES.saasPerUserPerMonth} per user per month. Storage and transfer are included in the subscription (our assumption).</li>
            <li><b>On-premise:</b> servers sized for the peak hour. Each costs ₹{RATES.onPrem.oneTime.toLocaleString("en-IN")} ÷ {RATES.onPrem.months} months plus ₹{RATES.onPrem.monthlyUpkeep.toLocaleString("en-IN")} upkeep a month.</li>
            <li><b>Storage:</b> ₹{RATES.storagePerGbMonth} per GB-month. <b>Data out:</b> ₹{RATES.transferPerGb} per GB.</li>
          </ul>
        </section>

        <section className="rounded-lg border bg-white p-4">
          <h2 className="text-lg font-semibold">Elasticity simulation</h2>
          <ul className="mt-2 list-disc pl-5 text-sm space-y-1">
            <li>Instances ready in an hour = the smaller of what this hour needs and what the previous hour needed. A new instance helps only from the next hour.</li>
            <li>If an hour needs more than is ready, it is an <b>SLA breach hour</b>.</li>
            <li>Waste % = (fixed peak instance-hours − needed instance-hours) ÷ fixed peak instance-hours.</li>
            <li>Money saved = fixed-for-peak monthly cost − scaled monthly cost.</li>
          </ul>
        </section>

        <section className="rounded-lg border bg-white p-4">
          <h2 className="text-lg font-semibold">Recommendation rules</h2>
          <h3 className="mt-2 font-medium">Service model</h3>
          <ul className="list-disc pl-5 text-sm space-y-1">
            <li><b>R1:</b> OS-level control needed → IaaS.</li>
            <li><b>R2:</b> No OS control, SaaS cheaper than PaaS, data may leave campus → SaaS.</li>
            <li><b>R3:</b> No OS control, SaaS cheaper, but data must stay on campus → PaaS, because SaaS keeps data with the vendor.</li>
            <li><b>R4:</b> No OS control and PaaS is cheaper or equal → PaaS.</li>
          </ul>
          <h3 className="mt-3 font-medium">Deployment model</h3>
          <ul className="list-disc pl-5 text-sm space-y-1">
            <li><b>R5:</b> Data may live off campus → Public.</li>
            <li><b>R6:</b> Data on campus and peak above {onPremCap} req/s (one on-premise server) → Hybrid.</li>
            <li><b>R7:</b> Data on campus and peak within {onPremCap} req/s → Private.</li>
          </ul>
        </section>
      </div>
    </main>
  );
}