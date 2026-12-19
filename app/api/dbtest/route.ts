import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

export async function GET() {
  const rows = await sql`select count(*)::int as n from scenarios`;
  return NextResponse.json(rows[0]);
}