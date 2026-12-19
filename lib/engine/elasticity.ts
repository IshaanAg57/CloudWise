import { PARAMS } from "@/config";
import { hourlyInstances } from "./instances";

const sum = (a: number[]) => a.reduce((s, n) => s + n, 0);
const r2 = (n: number) => Math.round(n * 100) / 100;

export function simulateElasticity(rps: number[], capacity: number, pricePerHour: number) {
  const needed = hourlyInstances(rps, capacity);
  const peak = Math.max(...needed);
  const fixed = needed.map(() => peak);

  // A new instance only serves from the next hour, so capacity this hour
  // is limited by what was needed `delay` hours ago.
  const d = PARAMS.scaleUpDelayHours;
  const available = needed.map((n, h) => (h < d ? n : Math.min(n, needed[h - d])));

  const breaches = needed.flatMap((n, h) =>
    n > available[h]
      ? [{ hour: h, needed: n, available: available[h], shortfall: n - available[h] }]
      : []
  );

  const neededHours = sum(needed);
  const fixedHours = peak * 24;
  const wastePct = fixedHours ? ((fixedHours - neededHours) / fixedHours) * 100 : 0;
  const fixedMonthlyCost = fixedHours * pricePerHour * PARAMS.daysPerMonth;
  const scaledMonthlyCost = neededHours * pricePerHour * PARAMS.daysPerMonth;

  return {
    needed, fixed, available, breaches,
    wastePct: r2(wastePct),
    fixedMonthlyCost: r2(fixedMonthlyCost),
    scaledMonthlyCost: r2(scaledMonthlyCost),
    monthlySaving: r2(fixedMonthlyCost - scaledMonthlyCost),
  };
}