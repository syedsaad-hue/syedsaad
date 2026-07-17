import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { players } from "@/db/schema";
import { getSessionUser } from "@/lib/auth";
import { desc } from "drizzle-orm";

export async function GET() {
  try {
    const result = await db.select().from(players).orderBy(desc(players.createdAt));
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
    const [player] = await db
      .insert(players)
      .values({ ...body, createdBy: user.userId })
      .returning();
    return NextResponse.json(player, { status: 201 });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
