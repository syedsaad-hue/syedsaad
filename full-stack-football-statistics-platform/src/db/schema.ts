import { pgTable, serial, varchar, text, integer, timestamp, real, boolean } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: varchar("role", { length: 20 }).notNull().default("fan"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const teams = pgTable("teams", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  shortName: varchar("short_name", { length: 10 }),
  logo: text("logo"),
  country: varchar("country", { length: 60 }),
  league: varchar("league", { length: 100 }),
  stadium: varchar("stadium", { length: 120 }),
  founded: integer("founded"),
  manager: varchar("manager", { length: 100 }),
  managerPhoto: text("manager_photo"),
  primaryColor: varchar("primary_color", { length: 7 }).default("#1e3a5f"),
  secondaryColor: varchar("secondary_color", { length: 7 }).default("#ffffff"),
  teamPhoto: text("team_photo"),
  createdBy: integer("created_by"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const players = pgTable("players", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  position: varchar("position", { length: 30 }).notNull(),
  number: integer("number"),
  nationality: varchar("nationality", { length: 60 }),
  age: integer("age"),
  height: integer("height"),
  weight: integer("weight"),
  foot: varchar("foot", { length: 10 }),
  photo: text("photo"),
  teamId: integer("team_id"),
  goals: integer("goals").default(0),
  assists: integer("assists").default(0),
  appearances: integer("appearances").default(0),
  yellowCards: integer("yellow_cards").default(0),
  redCards: integer("red_cards").default(0),
  marketValue: varchar("market_value", { length: 30 }),
  status: varchar("status", { length: 20 }).default("active"),
  createdBy: integer("created_by"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const matches = pgTable("matches", {
  id: serial("id").primaryKey(),
  homeTeamId: integer("home_team_id").notNull(),
  awayTeamId: integer("away_team_id").notNull(),
  homeScore: integer("home_score"),
  awayScore: integer("away_score"),
  matchDate: timestamp("match_date").notNull(),
  venue: varchar("venue", { length: 120 }),
  competition: varchar("competition", { length: 100 }),
  status: varchar("status", { length: 20 }).default("scheduled"),
  season: varchar("season", { length: 10 }),
  matchPhoto: text("match_photo"),
  createdBy: integer("created_by"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const playerRatings = pgTable("player_ratings", {
  id: serial("id").primaryKey(),
  playerId: integer("player_id").notNull(),
  matchId: integer("match_id").notNull(),
  rating: real("rating").notNull(),
  goals: integer("goals").default(0),
  assists: integer("assists").default(0),
  minutesPlayed: integer("minutes_played").default(90),
  yellowCard: boolean("yellow_card").default(false),
  redCard: boolean("red_card").default(false),
  manOfTheMatch: boolean("man_of_the_match").default(false),
  ratedBy: integer("rated_by"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const lineups = pgTable("lineups", {
  id: serial("id").primaryKey(),
  matchId: integer("match_id").notNull(),
  teamId: integer("team_id").notNull(),
  formation: varchar("formation", { length: 20 }).default("4-3-3"),
  createdBy: integer("created_by"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const lineupPlayers = pgTable("lineup_players", {
  id: serial("id").primaryKey(),
  lineupId: integer("lineup_id").notNull(),
  playerId: integer("player_id").notNull(),
  positionX: integer("position_x"),
  positionY: integer("position_y"),
  isStarter: boolean("is_starter").default(true),
  isCaptain: boolean("is_captain").default(false),
});

export const transfers = pgTable("transfers", {
  id: serial("id").primaryKey(),
  playerId: integer("player_id").notNull(),
  fromTeamId: integer("from_team_id"),
  toTeamId: integer("to_team_id"),
  transferType: varchar("transfer_type", { length: 20 }).default("transfer"),
  fee: varchar("fee", { length: 30 }),
  transferDate: timestamp("transfer_date").defaultNow().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const news = pgTable("news", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  content: text("content").notNull(),
  image: text("image"),
  category: varchar("category", { length: 30 }).default("general"),
  playerId: integer("player_id"),
  teamId: integer("team_id"),
  authorId: integer("author_id"),
  publishedAt: timestamp("published_at").defaultNow().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
