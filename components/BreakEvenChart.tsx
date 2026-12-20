"use client";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from "recharts";
import { breakEven } from "@/lib/engine/breakeven";
import type { Costs } from "@/lib/engine/types";

const inr = (n: number) => "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: 0 });

export default function BreakEvenChart({ costs, peakRps }: { costs: Costs; peakRps: number }) {
  const b = breakEven(costs, peakRps);
  return (
    <div>
      {b.month ? (
        <p className="text-sm">
          On-premise becomes cheaper than the cheapest cloud option ({b.cloudLabel}) in{" "}
          <b>month {b.month}</b> (about {(b.month / 12).toFixed(1)} years).
        </p>
      ) : (
        <p className="text-sm">
          On-premise does <b>not</b> become cheaper than the cheapest cloud option ({b.cloudLabel}) within{" "}
          {b.horizon} months for this workload.
        </p>
      )}
      <p className="mt-1 text-xs text-gray-500">
        Cloud: {inr(b.cloudMonthly)} a month. On-premise: {inr(b.upfront)} upfront plus {inr(b.onPremMonthly)} a month.
      </p>
      <div style={{ width: "100%", height: 300 }} className="mt-3">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={b.points}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" interval={11} label={{ value: "Month", position: "insideBottom", offset: -2 }} />
            <YAxis tickFormatter={(v) => "₹" + Math.round(v / 1000) + "k"} />
            <Tooltip formatter={(v) => inr(Number(v))} labelFormatter={(m) => "Month " + m} />
            <Legend />
            <Line type="linear" dataKey="cloud" name={`Cloud (${b.cloudLabel})`} stroke="#2563eb" strokeWidth={2} dot={false} />
            <Line type="linear" dataKey="onprem" name="On-premise" stroke="#dc2626" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}