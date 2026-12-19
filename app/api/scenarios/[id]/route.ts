import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const rows = await sql`select id, name, workload, result, created_at from scenarios where id = ${id}`;
    if (rows.length === 0)
      return NextResponse.json({ error: "Scenario not found." }, { status: 404 });
    return NextResponse.json(rows[0]);
  } catch {
    return NextResponse.json({ error: "Could not read from the database." }, { status: 500 });
  }
}