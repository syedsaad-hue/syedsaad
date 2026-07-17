import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { matches, playerRatings, lineups, lineupPlayers } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const [match] = await db.select().from(matches).where(eq(matches.id, Number(id)));
    if (!match) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const ratings = await db
      .select()
      .from(playerRatings)
      .where(eq(playerRatings.matchId, Number(id)));

    const matchLineups = await db.select().from(lineups).where(eq(lineups.matchId, Number(id)));

    const allLineupPlayers = [];
    for (const lu of matchLineups) {
      const lp = await db.select().from(lineupPlayers).where(eq(lineupPlayers.lineupId, lu.id));
      allLineupPlayers.push(...lp.map((p) => ({ ...p, teamId: lu.teamId, formation: lu.formation })));
    }

    return NextResponse.json({ ...match, ratings, lineups: matchLineups, lineupPlayers: allLineupPlayers });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const [match] = await db.update(matches).set(body).where(eq(matches.id, Number(id))).returning();
    return NextResponse.json(match);
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await db.delete(matches).where(eq(matches.id, Number(id)));
    return NextResponse.json({ ok: true });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
