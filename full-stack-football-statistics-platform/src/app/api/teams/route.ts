import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { teams } from "@/db/schema";
import { getSessionUser } from "@/lib/auth";
import { desc } from "drizzle-orm";

export async function GET() {
  try {
    const result = await db.select().from(teams).orderBy(desc(teams.createdAt));
    return NextResponse.json(result);
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    const body = await req.json();
    const [team] = await db
      .insert(teams)
      .values({ ...body, createdBy: user.userId })
      .returning();
    return NextResponse.json(team, { status: 201 });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
