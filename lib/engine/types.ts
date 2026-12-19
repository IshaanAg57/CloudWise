export type Workload = {
  users: number;
  rps: number[]; // 24 hourly values, requests per second
  storageGb: number;
  dataOutGb: number;
  needsOsControl: boolean;
  dataOnCampus: boolean;
};

export type CostLine = {
  compute: number;
  storage: number;
  transfer: number;
  total: number;
  detail: string;
};

export type Costs = {
  onDemandIaas: CostLine;
  reservedIaas: CostLine;
  paas: CostLine;
  saas: CostLine;
  onPremise: CostLine;
};

export type Recommendation = {
  service: "IaaS" | "PaaS" | "SaaS";
  deployment: "Public" | "Private" | "Hybrid";
  reasons: string[];
};