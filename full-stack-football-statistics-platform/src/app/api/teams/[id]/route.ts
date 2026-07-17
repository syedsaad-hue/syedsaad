import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { teams, players, matches } from "@/db/schema";
import { eq, or } from "drizzle-orm";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const [team] = await db.select().from(teams).where(eq(teams.id, Number(id)));
    if (!team) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const teamPlayers = await db.select().from(players).where(eq(players.teamId, Number(id)));
    const teamMatches = await db
      .select()
      .from(matches)
      .where(or(eq(matches.homeTeamId, Number(id)), eq(matches.awayTeamId, Number(id))));

    return NextResponse.json({ ...team, players: teamPlayers, matches: teamMatches });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const [team] = await db.update(teams).set(body).where(eq(teams.id, Number(id))).returning();
    return NextResponse.json(team);
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await db.delete(teams).where(eq(teams.id, Number(id)));
    return NextResponse.json({ ok: true });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
