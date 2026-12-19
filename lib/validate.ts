import type { Workload } from "@/lib/engine/types";

type Result = { ok: true; value: Workload } | { ok: false; error: string };
const isNum = (x: unknown): x is number =>
  typeof x === "number" && Number.isFinite(x) && x >= 0;

export function validateWorkload(body: unknown): Result {
  if (typeof body !== "object" || body === null)
    return { ok: false, error: "Send a JSON object." };
  const b = body as Record<string, unknown>;
  if (!isNum(b.users)) return { ok: false, error: "users must be a number, 0 or more." };
  if (!Array.isArray(b.rps) || b.rps.length !== 24)
    return { ok: false, error: "rps must be a list of exactly 24 hourly values." };
  if (!b.rps.every(isNum))
    return { ok: false, error: "Every rps value must be a number, 0 or more." };
  if (!isNum(b.storageGb)) return { ok: false, error: "storageGb must be a number, 0 or more." };
  if (!isNum(b.dataOutGb)) return { ok: false, error: "dataOutGb must be a number, 0 or more." };
  if (typeof b.needsOsControl !== "boolean" || typeof b.dataOnCampus !== "boolean")
    return { ok: false, error: "needsOsControl and dataOnCampus must be true or false." };
  return {
    ok: true,
    value: {
      users: b.users,
      rps: b.rps as number[],
      storageGb: b.storageGb,
      dataOutGb: b.dataOutGb,
      needsOsControl: b.needsOsControl,
      dataOnCampus: b.dataOnCampus,
    },
  };
}