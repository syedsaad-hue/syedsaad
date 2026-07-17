import { NextResponse } from "next/server";
import { db } from "@/db";
import { users, teams, players, matches, playerRatings, news, transfers } from "@/db/schema";
import { hashPassword } from "@/lib/auth";

export async function POST() {
  try {
    const existing = await db.select().from(users).limit(1);
    if (existing.length > 0) return NextResponse.json({ ok: true, msg: "seeded" });

    const hash = await hashPassword("demo123");
    const [u] = await db.insert(users).values({ name: "Demo Manager", email: "demo@footscore.com", passwordHash: hash, role: "admin" }).returning();

    const tData = [
      { name: "Manchester City", shortName: "MCI", country: "England", league: "Premier League", stadium: "Etihad Stadium", founded: 1880, manager: "Pep Guardiola", primaryColor: "#6CABDD", secondaryColor: "#1C2C5B", createdBy: u.id },
      { name: "Real Madrid", shortName: "RMA", country: "Spain", league: "La Liga", stadium: "Santiago Bernabéu", founded: 1902, manager: "Carlo Ancelotti", primaryColor: "#FEBE10", secondaryColor: "#FFFFFF", createdBy: u.id },
      { name: "FC Barcelona", shortName: "FCB", country: "Spain", league: "La Liga", stadium: "Spotify Camp Nou", founded: 1899, manager: "Hansi Flick", primaryColor: "#A50044", secondaryColor: "#004D98", createdBy: u.id },
      { name: "Liverpool FC", shortName: "LIV", country: "England", league: "Premier League", stadium: "Anfield", founded: 1892, manager: "Arne Slot", primaryColor: "#C8102E", secondaryColor: "#F6EB61", createdBy: u.id },
      { name: "Bayern Munich", shortName: "BAY", country: "Germany", league: "Bundesliga", stadium: "Allianz Arena", founded: 1900, manager: "Vincent Kompany", primaryColor: "#DC052D", secondaryColor: "#0066B2", createdBy: u.id },
      { name: "Arsenal FC", shortName: "ARS", country: "England", league: "Premier League", stadium: "Emirates Stadium", founded: 1886, manager: "Mikel Arteta", primaryColor: "#EF0107", secondaryColor: "#FFFFFF", createdBy: u.id },
    ];
    const ts = await db.insert(teams).values(tData).returning();

    const pData = [
      { name: "Erling Haaland", position: "Striker", number: 9, nationality: "Norway", age: 24, foot: "Left", teamId: ts[0].id, goals: 27, assists: 5, appearances: 35, marketValue: "€180M", createdBy: u.id },
      { name: "Kevin De Bruyne", position: "Midfielder", number: 17, nationality: "Belgium", age: 33, foot: "Right", teamId: ts[0].id, goals: 7, assists: 18, appearances: 30, marketValue: "€45M", createdBy: u.id },
      { name: "Phil Foden", position: "Forward", number: 47, nationality: "England", age: 24, foot: "Left", teamId: ts[0].id, goals: 19, assists: 8, appearances: 35, marketValue: "€130M", createdBy: u.id },
      { name: "Ederson", position: "Goalkeeper", number: 31, nationality: "Brazil", age: 30, foot: "Left", teamId: ts[0].id, goals: 0, assists: 1, appearances: 35, marketValue: "€40M", createdBy: u.id },
      { name: "Rúben Dias", position: "Defender", number: 3, nationality: "Portugal", age: 27, foot: "Right", teamId: ts[0].id, goals: 1, assists: 0, appearances: 32, marketValue: "€75M", createdBy: u.id },
      { name: "Vinícius Jr", position: "Forward", number: 7, nationality: "Brazil", age: 24, foot: "Right", teamId: ts[1].id, goals: 24, assists: 11, appearances: 36, marketValue: "€200M", createdBy: u.id },
      { name: "Jude Bellingham", position: "Midfielder", number: 5, nationality: "England", age: 21, foot: "Right", teamId: ts[1].id, goals: 23, assists: 13, appearances: 37, marketValue: "€180M", createdBy: u.id },
      { name: "Kylian Mbappé", position: "Striker", number: 9, nationality: "France", age: 26, foot: "Right", teamId: ts[1].id, goals: 22, assists: 7, appearances: 34, marketValue: "€180M", createdBy: u.id },
      { name: "Lamine Yamal", position: "Forward", number: 19, nationality: "Spain", age: 17, foot: "Left", teamId: ts[2].id, goals: 9, assists: 12, appearances: 37, marketValue: "€150M", createdBy: u.id },
      { name: "Robert Lewandowski", position: "Striker", number: 9, nationality: "Poland", age: 36, foot: "Right", teamId: ts[2].id, goals: 26, assists: 8, appearances: 36, marketValue: "€15M", createdBy: u.id },
      { name: "Mohamed Salah", position: "Forward", number: 11, nationality: "Egypt", age: 32, foot: "Left", teamId: ts[3].id, goals: 20, assists: 12, appearances: 35, marketValue: "€55M", createdBy: u.id },
      { name: "Virgil van Dijk", position: "Defender", number: 4, nationality: "Netherlands", age: 33, foot: "Right", teamId: ts[3].id, goals: 3, assists: 1, appearances: 34, marketValue: "€25M", createdBy: u.id },
      { name: "Harry Kane", position: "Striker", number: 9, nationality: "England", age: 31, foot: "Right", teamId: ts[4].id, goals: 36, assists: 8, appearances: 35, marketValue: "€80M", createdBy: u.id },
      { name: "Jamal Musiala", position: "Midfielder", number: 42, nationality: "Germany", age: 21, foot: "Right", teamId: ts[4].id, goals: 12, assists: 9, appearances: 34, marketValue: "€120M", createdBy: u.id },
      { name: "Bukayo Saka", position: "Forward", number: 7, nationality: "England", age: 23, foot: "Left", teamId: ts[5].id, goals: 16, assists: 11, appearances: 37, marketValue: "€140M", createdBy: u.id },
      { name: "Martin Ødegaard", position: "Midfielder", number: 8, nationality: "Norway", age: 25, foot: "Left", teamId: ts[5].id, goals: 8, assists: 10, appearances: 28, marketValue: "€110M", createdBy: u.id },
    ];
    const ps = await db.insert(players).values(pData).returning();

    const now = Date.now();
    const mData = [
      { homeTeamId: ts[0].id, awayTeamId: ts[3].id, homeScore: 3, awayScore: 1, matchDate: new Date(now - 2*86400000), venue: "Etihad Stadium", competition: "Premier League", status: "finished", season: "2024/25", createdBy: u.id },
      { homeTeamId: ts[1].id, awayTeamId: ts[2].id, homeScore: 2, awayScore: 1, matchDate: new Date(now - 4*86400000), venue: "Bernabéu", competition: "La Liga", status: "finished", season: "2024/25", createdBy: u.id },
      { homeTeamId: ts[5].id, awayTeamId: ts[0].id, homeScore: 1, awayScore: 1, matchDate: new Date(now - 6*86400000), venue: "Emirates Stadium", competition: "Premier League", status: "finished", season: "2024/25", createdBy: u.id },
      { homeTeamId: ts[3].id, awayTeamId: ts[5].id, matchDate: new Date(now + 3*86400000), venue: "Anfield", competition: "Premier League", status: "scheduled", season: "2024/25", createdBy: u.id },
      { homeTeamId: ts[2].id, awayTeamId: ts[1].id, matchDate: new Date(now + 6*86400000), venue: "Camp Nou", competition: "La Liga", status: "scheduled", season: "2024/25", createdBy: u.id },
      { homeTeamId: ts[0].id, awayTeamId: ts[4].id, matchDate: new Date(now + 9*86400000), venue: "Etihad Stadium", competition: "Champions League", status: "scheduled", season: "2024/25", createdBy: u.id },
    ];
    const ms = await db.insert(matches).values(mData).returning();

    await db.insert(playerRatings).values([
      { playerId: ps[0].id, matchId: ms[0].id, rating: 9.2, goals: 2, assists: 0, minutesPlayed: 90, manOfTheMatch: true, ratedBy: u.id },
      { playerId: ps[1].id, matchId: ms[0].id, rating: 8.5, goals: 1, assists: 2, minutesPlayed: 90, ratedBy: u.id },
      { playerId: ps[5].id, matchId: ms[1].id, rating: 9.0, goals: 1, assists: 1, minutesPlayed: 90, manOfTheMatch: true, ratedBy: u.id },
      { playerId: ps[6].id, matchId: ms[1].id, rating: 8.3, goals: 1, assists: 0, minutesPlayed: 90, ratedBy: u.id },
      { playerId: ps[12].id, matchId: ms[0].id, rating: 7.2, goals: 1, assists: 0, minutesPlayed: 90, ratedBy: u.id },
      { playerId: ps[14].id, matchId: ms[2].id, rating: 7.9, goals: 1, assists: 0, minutesPlayed: 90, manOfTheMatch: true, ratedBy: u.id },
    ]);

    await db.insert(news).values([
      { title: "Haaland Hat-trick Sinks Liverpool", content: "Erling Haaland scored a stunning hat-trick as Manchester City demolished Liverpool 3-1 at the Etihad. Kevin De Bruyne orchestrated the midfield with two assists in a dominant display.", category: "match", teamId: ts[0].id, playerId: ps[0].id, authorId: u.id },
      { title: "Vinícius Jr Masterclass in El Clásico", content: "Vinícius Júnior was the star of El Clásico, scoring one and assisting another as Real Madrid beat Barcelona 2-1 at the Bernabéu. Jude Bellingham also scored in a thrilling encounter.", category: "match", teamId: ts[1].id, playerId: ps[5].id, authorId: u.id },
      { title: "Lamine Yamal Named Golden Boy Favourite", content: "Barcelona's 17-year-old sensation Lamine Yamal has emerged as the frontrunner for the Golden Boy award after an extraordinary season with 9 goals and 12 assists.", category: "general", teamId: ts[2].id, playerId: ps[8].id, authorId: u.id },
      { title: "Summer Transfer Window Preview", content: "Multiple high-profile transfers are expected this summer with Premier League and La Liga clubs ready to spend big. Several stars could change clubs in what promises to be a busy window.", category: "transfer", authorId: u.id },
    ]);

    return NextResponse.json({ ok: true });
  } catch (e: unknown) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "seed error" }, { status: 500 });
  }
}
