import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { players, playerRatings } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const [player] = await db.select().from(players).where(eq(players.id, Number(id)));
    if (!player) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const ratings = await db
      .select()
      .from(playerRatings)
      .where(eq(playerRatings.playerId, Number(id)));

    return NextResponse.json({ ...player, ratings });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const [player] = await db.update(players).set(body).where(eq(players.id, Number(id))).returning();
    return NextResponse.json(player);
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await db.delete(players).where(eq(players.id, Number(id)));
    return NextResponse.json({ ok: true });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
