import { RATES, PARAMS } from "@/config";
import type { Workload, Costs, Recommendation } from "./types";

const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");

export function recommend(w: Workload, costs: Costs, peakRps: number): Recommendation {
  const reasons: string[] = [];
  const saasCheaper = costs.saas.total < costs.paas.total;
  let service: Recommendation["service"];

  if (w.needsOsControl) {
    service = "IaaS";
    reasons.push("R1: You need OS-level control and only IaaS gives you the operating system, so IaaS.");
  } else if (saasCheaper && !w.dataOnCampus) {
    service = "SaaS";
    reasons.push(`R2: No OS control needed and SaaS (${inr(costs.saas.total)}) costs less than PaaS (${inr(costs.paas.total)}), so SaaS.`);
  } else if (saasCheaper && w.dataOnCampus) {
    service = "PaaS";
    reasons.push("R3: SaaS is cheaper, but SaaS keeps your data with the vendor and your data must stay on campus, so PaaS.");
  } else {
    service = "PaaS";
    reasons.push(`R4: No OS control needed and PaaS (${inr(costs.paas.total)}) costs less than SaaS (${inr(costs.saas.total)}), so PaaS.`);
  }

  const onPremCap = RATES.onPrem.capacity * PARAMS.targetUtilisation;
  let deployment: Recommendation["deployment"];
  if (!w.dataOnCampus) {
    deployment = "Public";
    reasons.push("R5: Data may live off campus and traffic varies, so public cloud gives elasticity and pay-as-you-go.");
  } else if (peakRps > onPremCap) {
    deployment = "Hybrid";
    reasons.push(`R6: Data must stay on campus, but the peak of ${peakRps} req/s is above one on-premise server's ${onPremCap} req/s, so keep data on campus and burst to public cloud (Hybrid).`);
  } else {
    deployment = "Private";
    reasons.push(`R7: Data must stay on campus and the peak of ${peakRps} req/s fits one on-premise server (${onPremCap} req/s), so Private.`);
  }

  return { service, deployment, reasons };
}