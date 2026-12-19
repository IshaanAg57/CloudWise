import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { estimate } from "@/lib/engine";
import { validateWorkload } from "@/lib/validate";

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }
  const b = (body ?? {}) as { name?: unknown; workload?: unknown };
  const name = typeof b.name === "string" ? b.name.trim() : "";
  if (!name || name.length > 80)
    return NextResponse.json({ error: "Give the scenario a name (1 to 80 characters)." }, { status: 400 });

  const v = validateWorkload(b.workload);
  if (!v.ok) return NextResponse.json({ error: v.error }, { status: 400 });

  const id = crypto.randomUUID().replace(/-/g, "").slice(0, 10);
  const result = estimate(v.value);
  try {
    await sql`insert into scenarios (id, name, workload, result)
              values (${id}, ${name}, ${JSON.stringify(v.value)}::jsonb, ${JSON.stringify(result)}::jsonb)`;
  } catch {
    return NextResponse.json({ error: "Could not save to the database. Try again." }, { status: 500 });
  }
  return NextResponse.json({ id }, { status: 201 });
}

export async function GET() {
  try {
    const rows = await sql`select id, name, created_at from scenarios order by created_at desc limit 50`;
    return NextResponse.json({ scenarios: rows });
  } catch (err) {
    console.error("DB READ ERROR:", err);
    return NextResponse.json({ error: "Could not read from the database." }, { status: 500 });
  }
}