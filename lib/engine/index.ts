import { onDemandIaas, reservedIaas, paasCost, saasCost, onPremCost } from "./cost";
import { simulateElasticity } from "./elasticity";
import { recommend } from "./recommend";
import { RATES } from "@/config";
import type { Workload, Costs } from "./types";

export function estimate(w: Workload) {
  const peakRps = Math.max(...w.rps);
  const od = onDemandIaas(w);
  const costs: Costs = {
    onDemandIaas: od.line,
    reservedIaas: reservedIaas(w),
    paas: paasCost(w),
    saas: saasCost(w),
    onPremise: onPremCost(w),
  };
  const vm = RATES.vm[od.size];
  const elasticity = simulateElasticity(w.rps, vm.capacity, vm.pricePerHour);
  const recommendation = recommend(w, costs, peakRps);
  return { recommendation, costs, elasticity, meta: { peakRps, vmSize: od.size } };
}
export type EstimateResult = ReturnType<typeof estimate>;