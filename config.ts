export const ROLL_NO = "2500320100581";
export const PROBLEM = 2;

export const PARAMS = {
  targetUtilisation: 0.7,
  minInstances: 1,
  scaleUpDelayHours: 1,
  hoursPerMonth: 720,
  daysPerMonth: 30,
};

export const RATES = {
  vm: {
    small:  { pricePerHour: 4,  capacity: 100 },
    medium: { pricePerHour: 8,  capacity: 200 },
    large:  { pricePerHour: 16, capacity: 400 },
  },
  reservedDiscount: 0.4,
  paas: { pricePerHour: 6, capacity: 150 },
  saasPerUserPerMonth: 150,
  onPrem: { oneTime: 240000, months: 36, monthlyUpkeep: 3000, capacity: 400 },
  storagePerGbMonth: 2,
  transferPerGb: 5,
};