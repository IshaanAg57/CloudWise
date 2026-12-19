import { NextResponse } from "next/server";
import { ROLL_NO, PROBLEM } from "@/config";

export function GET() {
  return NextResponse.json({
    roll_no: ROLL_NO,
    problem: PROBLEM,
    commit: (process.env.VERCEL_GIT_COMMIT_SHA ?? "local").slice(0, 7),
  });
}