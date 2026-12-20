import { RATES } from "@/config";
import { instancesNeeded } from "./instances";
import type { Costs } from "./types";

const LABELS = {
  onDemandIaas: "On-demand IaaS",
  reservedIaas: "Reserved IaaS",
  paas: "PaaS",
  saas: "SaaS",
} as const;

export function breakEven(costs: Costs, peakRps: number, horizon = 96) {
  const keys = Object.keys(LABELS) as (keyof typeof LABELS)[];
  const best = keys.reduce((a, b) => (costs[a].total <= costs[b].total ? a : b));
  const cloudMonthly = costs[best].total;

  const servers = instancesNeeded(peakRps, RATES.onPrem.capacity);
  const upfront = servers * RATES.onPrem.oneTime;
  const onPremMonthly =
    servers * RATES.onPrem.monthlyUpkeep + costs.onPremise.storage + costs.onPremise.transfer;

  const points: { month: number; cloud: number; onprem: number }[] = [];
  let month: number | null = null;
  for (let m = 0; m <= horizon; m++) {
    const cloud = cloudMonthly * m;
    const onprem = upfront + onPremMonthly * m;
    points.push({ month: m, cloud: Math.round(cloud), onprem: Math.round(onprem) });
    if (month === null && m > 0 && onprem <= cloud) month = m;
  }
  return { points, month, cloudLabel: LABELS[best], cloudMonthly, onPremMonthly, upfront, horizon };
}