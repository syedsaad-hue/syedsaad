import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { transfers, players } from "@/db/schema";
import { desc, eq } from "drizzle-orm";

export async function GET() {
  try {
    const result = await db.select().from(transfers).orderBy(desc(transfers.transferDate));
    return NextResponse.json(result);
  } catch (e: unknown) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "err" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const [t] = await db.insert(transfers).values(body).returning();
    // Update player teamId
    if (body.toTeamId) {
      await db.update(players).set({ teamId: body.toTeamId }).where(eq(players.id, body.playerId));
    } else {
      await db.update(players).set({ teamId: null, status: "released" }).where(eq(players.id, body.playerId));
    }
    return NextResponse.json(t, { status: 201 });
  } catch (e: unknown) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "err" }, { status: 500 });
  }
}
