import { PARAMS, RATES } from "@/config";
import { hourlyInstances, instancesNeeded } from "./instances";
import type { Workload, CostLine } from "./types";

const r2 = (n: number) => Math.round(n * 100) / 100;

function makeLine(compute: number, w: Workload, detail: string, withStorage = true): CostLine {
  const storage = withStorage ? w.storageGb * RATES.storagePerGbMonth : 0;
  const transfer = withStorage ? w.dataOutGb * RATES.transferPerGb : 0;
  return {
    compute: r2(compute),
    storage: r2(storage),
    transfer: r2(transfer),
    total: r2(compute + storage + transfer),
    detail,
  };
}

type VmSize = keyof typeof RATES.vm;
const sizes = Object.keys(RATES.vm) as VmSize[];

export function onDemandIaas(w: Workload) {
  let best: { size: VmSize; compute: number } | null = null;
  for (const size of sizes) {
    const vm = RATES.vm[size];
    const perDay = hourlyInstances(w.rps, vm.capacity).reduce((s, n) => s + n * vm.pricePerHour, 0);
    const compute = perDay * PARAMS.daysPerMonth;
    if (!best || compute < best.compute) best = { size, compute };
  }
  const b = best!;
  return {
    size: b.size,
    line: makeLine(b.compute, w, `VM ${b.size}: pay each hour for the instances needed`),
  };
}

export function reservedIaas(w: Workload): CostLine {
  let best: { size: VmSize; compute: number } | null = null;
  for (const size of sizes) {
    const vm = RATES.vm[size];
    const peak = Math.max(...hourlyInstances(w.rps, vm.capacity));
    const compute = peak * vm.pricePerHour * (1 - RATES.reservedDiscount) * PARAMS.hoursPerMonth;
    if (!best || compute < best.compute) best = { size, compute };
  }
  const b = best!;
  return makeLine(b.compute, w, `VM ${b.size} reserved for peak, 40% off, charged all 720 hours`);
}

export function paasCost(w: Workload): CostLine {
  const perDay = hourlyInstances(w.rps, RATES.paas.capacity).reduce(
    (s, n) => s + n * RATES.paas.pricePerHour, 0);
  return makeLine(perDay * PARAMS.daysPerMonth, w, "PaaS instances scale one at a time");
}

export function saasCost(w: Workload): CostLine {
  return makeLine(w.users * RATES.saasPerUserPerMonth, w,
    "Per-user subscription; storage and transfer are included", false);
}

export function onPremCost(w: Workload): CostLine {
  const peak = Math.max(...w.rps);
  const servers = instancesNeeded(peak, RATES.onPrem.capacity);
  const perServer = RATES.onPrem.oneTime / RATES.onPrem.months + RATES.onPrem.monthlyUpkeep;
  return makeLine(servers * perServer, w,
    `${servers} server(s) sized for peak: 2,40,000 over 36 months plus 3,000 upkeep each`);
}