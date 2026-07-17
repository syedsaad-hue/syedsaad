import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { lineups, lineupPlayers } from "@/db/schema";
import { getSessionUser } from "@/lib/auth";
import { desc, eq } from "drizzle-orm";

export async function GET() {
  try {
    const result = await db.select().from(lineups).orderBy(desc(lineups.createdAt));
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
    const { players: lineupPlayersList, ...lineupData } = body;
    const [lineup] = await db
      .insert(lineups)
      .values({ ...lineupData, createdBy: user.userId })
      .returning();

    if (lineupPlayersList && Array.isArray(lineupPlayersList)) {
      for (const lp of lineupPlayersList) {
        await db.insert(lineupPlayers).values({ lineupId: lineup.id, ...lp });
      }
    }

    const savedPlayers = await db
      .select()
      .from(lineupPlayers)
      .where(eq(lineupPlayers.lineupId, lineup.id));

    return NextResponse.json({ ...lineup, players: savedPlayers }, { status: 201 });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
