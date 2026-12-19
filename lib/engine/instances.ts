import { PARAMS } from "@/config";

export function instancesNeeded(rps: number, capacity: number): number {
  const raw = rps / (capacity * PARAMS.targetUtilisation);
  const n = Math.ceil(Number(raw.toFixed(9))); // guards float error
  return Math.max(PARAMS.minInstances, n);
}

export function hourlyInstances(rps: number[], capacity: number): number[] {
  return rps.map((r) => instancesNeeded(r, capacity));
}