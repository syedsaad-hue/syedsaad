"use client";
import { useState, useEffect, useCallback, ReactNode } from "react";

// ─── Types ───
type Team = { id: number; name: string; shortName: string | null; logo: string | null; country: string | null; league: string | null; stadium: string | null; founded: number | null; manager: string | null; managerPhoto: string | null; primaryColor: string | null; secondaryColor: string | null; teamPhoto: string | null; };
type Player = { id: number; name: string; position: string; number: number | null; nationality: string | null; age: number | null; photo: string | null; teamId: number | null; goals: number | null; assists: number | null; appearances: number | null; yellowCards: number | null; redCards: number | null; marketValue: string | null; status: string | null; foot: string | null; };
type Match = { id: number; homeTeamId: number; awayTeamId: number; homeScore: number | null; awayScore: number | null; matchDate: string; venue: string | null; competition: string | null; status: string | null; season: string | null; matchPhoto: string | null; };
type Rating = { id: number; playerId: number; matchId: number; rating: number; goals: number | null; assists: number | null; minutesPlayed: number | null; manOfTheMatch: boolean | null; };
type News = { id: number; title: string; content: string; category: string | null; playerId: number | null; teamId: number | null; publishedAt: string; image: string | null; };
type Transfer = { id: number; playerId: number; fromTeamId: number | null; toTeamId: number | null; transferType: string | null; fee: string | null; transferDate: string; };
type Lineup = { id: number; matchId: number; teamId: number; formation: string | null; };
type LineupPlayer = { id: number; lineupId: number; playerId: number; positionX: number | null; positionY: number | null; isStarter: boolean | null; isCaptain: boolean | null; };
type User = { name: string; email: string; role: string; } | null;

// ─── Helpers ───
const rc = (r: number) => r >= 8 ? "#22d37e" : r >= 7 ? "#4ade80" : r >= 6 ? "#facc15" : r >= 5 ? "#f97316" : "#ef4444";
const fd = (d: string) => new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
const ft = (d: string) => new Date(d).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
const ini = (n: string) => n.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);

function Avatar({ src, name, size = 36, color = "#22d37e", number: num }: { src?: string | null; name: string; size?: number; color?: string; number?: number | null }) {
  return (
    <div className="relative shrink-0">
      <div className="rounded-full overflow-hidden border-2 flex items-center justify-center font-bold text-white bg-card" style={{ width: size, height: size, borderColor: color, fontSize: size * 0.3 }}>
        {src ? <img src={src} alt={name} className="w-full h-full object-cover" /> : <span>{ini(name)}</span>}
      </div>
      {num != null && <span className="absolute -bottom-1 -right-1 text-[8px] font-black px-1 rounded-full border border-bg" style={{ backgroundColor: color, color: "#0b1120" }}>#{num}</span>}
    </div>
  );
}

function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-card rounded-2xl border border-border w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl anim" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <h3 className="font-bold text-base">{title}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white text-lg font-bold">✕</button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

function Input({ label, ...props }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (<div><label className="block text-[11px] text-slate-400 mb-1">{label}</label><input {...props} className="w-full bg-[#0e1629] border border-border rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-accent/50" /></div>);
}

function Select({ label, children, ...props }: { label: string } & React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (<div><label className="block text-[11px] text-slate-400 mb-1">{label}</label><select {...props} className="w-full bg-[#0e1629] border border-border rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-accent/50">{children}</select></div>);
}

function Btn({ children, accent, className = "", ...props }: { accent?: boolean; children: ReactNode } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button {...props} className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all disabled:opacity-50 ${accent ? "bg-accent hover:bg-accent2 text-[#0b1120] shadow-lg shadow-accent/20" : "bg-card2 hover:bg-border text-slate-200 border border-border"} ${className}`}>{children}</button>;
}

// ─── Main App ───
export default function App() {
  const [page, setPage] = useState("home");
  const [detailId, setDetailId] = useState(0);
  const [teams, setTeams] = useState<Team[]>([]);
  const [players, setPlayers] = useState<Player[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [ratings, setRatings] = useState<Rating[]>([]);
  const [newsItems, setNews] = useState<News[]>([]);
  const [transfers, setTransfers] = useState<Transfer[]>([]);
  const [lineups, setLineups] = useState<Lineup[]>([]);
  const [lineupPlayers, setLineupPlayers] = useState<LineupPlayer[]>([]);
  const [user, setUser] = useState<User>(null);
  const [ready, setReady] = useState(false);
  const [sidebar, setSidebar] = useState(false);
  const [authModal, setAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [authForm, setAuthForm] = useState({ name: "", email: "", password: "" });
  const [authErr, setAuthErr] = useState("");

  const nav = (p: string, id = 0) => { setPage(p); setDetailId(id); setSidebar(false); window.scrollTo(0, 0); };
  const tm = (id: number) => teams.find(t => t.id === id);
  const pl = (id: number) => players.find(p => p.id === id);

  const load = useCallback(async () => {
    await fetch("/api/seed", { method: "POST" }).catch(() => {});
    const [t, p, m, r, n, tr, l] = await Promise.all([
      fetch("/api/teams").then(r => r.json()),
      fetch("/api/players").then(r => r.json()),
      fetch("/api/matches").then(r => r.json()),
      fetch("/api/ratings").then(r => r.json()),
      fetch("/api/news").then(r => r.json()),
      fetch("/api/transfers").then(r => r.json()),
      fetch("/api/lineups").then(r => r.json()),
    ]);
    setTeams(t); setPlayers(p); setMatches(m); setRatings(r); setNews(n); setTransfers(tr); setLineups(l);
    const me = await fetch("/api/auth/me").then(r => r.json()).catch(() => ({ user: null }));
    setUser(me.user);
    setReady(true);
  }, []);

  useEffect(() => { load(); }, [load]);

  async function doAuth(e: React.FormEvent) {
    e.preventDefault(); setAuthErr("");
    const url = authMode === "login" ? "/api/auth/login" : "/api/auth/register";
    const body = authMode === "login" ? { email: authForm.email, password: authForm.password } : authForm;
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await res.json();
    if (!res.ok) { setAuthErr(data.error || "Error"); return; }
    setUser(data.user); setAuthModal(false);
  }

  async function doLogout() { await fetch("/api/auth/logout", { method: "POST" }); setUser(null); }

  // ─── CRUD helpers ───
  async function apiPost(url: string, body: Record<string, unknown>) {
    const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    return r.json();
  }
  async function apiPut(url: string, body: Record<string, unknown>) {
    const r = await fetch(url, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    return r.json();
  }
  async function apiDel(url: string) { await fetch(url, { method: "DELETE" }); }

  if (!ready) return (
    <div className="min-h-screen flex items-center justify-center bg-bg">
      <div className="text-center anim">
        <div className="w-14 h-14 bg-accent rounded-2xl flex items-center justify-center mx-auto mb-4 text-2xl shadow-lg shadow-accent/30 animate-bounce">⚽</div>
        <p className="text-lg font-bold">FootScore</p>
        <p className="text-xs text-slate-400 mt-1">Loading your football hub...</p>
      </div>
    </div>
  );

  const navItems = [
    { id: "home", label: "Home", icon: "🏠" },
    { id: "matches", label: "Matches", icon: "⚽" },
    { id: "teams", label: "Teams", icon: "🏟️" },
    { id: "players", label: "Players", icon: "👤" },
    { id: "ratings", label: "Ratings", icon: "⭐" },
    { id: "lineups", label: "Lineups", icon: "📋" },
    { id: "transfers", label: "Transfers", icon: "🔄" },
    { id: "news", label: "News", icon: "📰" },
  ];

  return (
    <div className="min-h-screen flex bg-bg">
      {/* Sidebar overlay */}
      {sidebar && <div className="fixed inset-0 bg-black/70 z-40 lg:hidden" onClick={() => setSidebar(false)} />}

      {/* Sidebar */}
      <aside className={`fixed lg:sticky top-0 left-0 h-screen w-60 bg-card border-r border-border flex flex-col z-50 transition-transform duration-300 ${sidebar ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0 shrink-0`}>
        <div className="p-4 border-b border-border">
          <button onClick={() => nav("home")} className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-accent rounded-xl flex items-center justify-center shadow-lg shadow-accent/25 text-lg">⚽</div>
            <div><span className="text-base font-extrabold">FootScore</span><p className="text-[9px] text-slate-400">Complete Football Hub</p></div>
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto p-2.5 space-y-0.5">
          {navItems.map(n => (
            <button key={n.id} onClick={() => nav(n.id)} className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold transition-all text-left ${page === n.id || (n.id !== "home" && page.startsWith(n.id)) ? "bg-accent/15 text-accent border border-accent/25" : "text-slate-400 hover:bg-card2 hover:text-white"}`}>
              <span className="text-sm">{n.icon}</span>{n.label}
            </button>
          ))}
        </nav>
        <div className="p-3 border-t border-border">
          {user ? (
            <div className="space-y-2">
              <div className="flex items-center gap-2"><div className="w-7 h-7 bg-accent rounded-full flex items-center justify-center text-[10px] font-bold text-bg">{ini(user.name)}</div><div className="min-w-0"><p className="text-[11px] font-bold truncate">{user.name}</p><p className="text-[9px] text-slate-400 truncate">{user.email}</p></div></div>
              <button onClick={doLogout} className="w-full text-[10px] text-slate-400 hover:text-white bg-card2 border border-border rounded-lg py-1.5">Sign Out</button>
            </div>
          ) : (
            <button onClick={() => { setAuthModal(true); setAuthMode("login"); setAuthErr(""); }} className="w-full bg-accent text-bg font-bold py-2 rounded-xl text-xs">Sign In / Register</button>
          )}
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-bg/90 backdrop-blur-lg border-b border-border px-4 lg:px-5 py-2.5 flex items-center justify-between gap-3">
          <button onClick={() => setSidebar(true)} className="lg:hidden p-2 hover:bg-card rounded-lg text-slate-400"><svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18M3 12h18M3 18h18" /></svg></button>
          <span className="text-[11px] text-slate-400 hidden sm:block">⚽ {new Date().toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}</span>
          <div className="flex items-center gap-2">
            {!user && <button onClick={() => { setAuthModal(true); setAuthMode("register"); setAuthErr(""); }} className="bg-accent/15 text-accent border border-accent/25 font-bold px-3 py-1.5 rounded-lg text-[10px]">Create Account</button>}
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-5 max-w-6xl mx-auto w-full">
          {/* ──── HOME ──── */}
          {page === "home" && <HomePage teams={teams} players={players} matches={matches} ratings={ratings} news={newsItems} nav={nav} tm={tm} />}

          {/* ──── TEAMS ──── */}
          {page === "teams" && <TeamsPage teams={teams} setTeams={setTeams} nav={nav} apiPost={apiPost} apiDel={apiDel} />}
          {page === "team-detail" && <TeamDetail id={detailId} teams={teams} players={players} matches={matches} nav={nav} tm={tm} />}

          {/* ──── PLAYERS ──── */}
          {page === "players" && <PlayersPage players={players} setPlayers={setPlayers} teams={teams} nav={nav} apiPost={apiPost} apiDel={apiDel} />}
          {page === "player-detail" && <PlayerDetail id={detailId} players={players} teams={teams} ratings={ratings} nav={nav} tm={tm} />}

          {/* ──── MATCHES ──── */}
          {page === "matches" && <MatchesPage matches={matches} setMatches={setMatches} teams={teams} nav={nav} apiPost={apiPost} apiDel={apiDel} />}
          {page === "match-detail" && <MatchDetail id={detailId} matches={matches} teams={teams} players={players} ratings={ratings} setRatings={setRatings} lineups={lineups} setLineups={setLineups} lineupPlayers={lineupPlayers} setLineupPlayers={setLineupPlayers} nav={nav} tm={tm} pl={pl} apiPost={apiPost} />}

          {/* ──── RATINGS ──── */}
          {page === "ratings" && <RatingsPage ratings={ratings} players={players} teams={teams} nav={nav} tm={tm} pl={pl} />}

          {/* ──── LINEUPS ──── */}
          {page === "lineups" && <LineupsPage lineups={lineups} teams={teams} matches={matches} nav={nav} tm={tm} />}

          {/* ──── TRANSFERS ──── */}
          {page === "transfers" && <TransfersPage transfers={transfers} setTransfers={setTransfers} players={players} setPlayers={setPlayers} teams={teams} nav={nav} tm={tm} pl={pl} apiPost={apiPost} />}

          {/* ──── NEWS ──── */}
          {page === "news" && <NewsPage news={newsItems} setNews={setNews} teams={teams} players={players} nav={nav} tm={tm} pl={pl} apiPost={apiPost} apiDel={apiDel} />}
          {page === "news-detail" && <NewsDetail id={detailId} news={newsItems} teams={teams} players={players} nav={nav} tm={tm} pl={pl} />}
        </main>
      </div>

      {/* Auth modal */}
      <Modal open={authModal} onClose={() => setAuthModal(false)} title={authMode === "login" ? "Sign In" : "Create Account"}>
        {authErr && <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs p-2.5 rounded-lg mb-3">{authErr}</div>}
        <form onSubmit={doAuth} className="space-y-3">
          {authMode === "register" && <Input label="Full Name" required value={authForm.name} onChange={e => setAuthForm({ ...authForm, name: e.target.value })} />}
          <Input label="Email" type="email" required value={authForm.email} onChange={e => setAuthForm({ ...authForm, email: e.target.value })} />
          <Input label="Password" type="password" required minLength={5} value={authForm.password} onChange={e => setAuthForm({ ...authForm, password: e.target.value })} />
          <Btn accent type="submit" className="w-full">{authMode === "login" ? "Sign In" : "Create Account"}</Btn>
        </form>
        <p className="text-center text-[11px] text-slate-400 mt-3">
          {authMode === "login" ? "No account? " : "Have an account? "}
          <button onClick={() => { setAuthMode(authMode === "login" ? "register" : "login"); setAuthErr(""); }} className="text-accent font-bold">{authMode === "login" ? "Register" : "Sign In"}</button>
        </p>
        <p className="text-center text-[10px] text-slate-500 mt-2 bg-card2 p-2 rounded-lg">Demo: demo@footscore.com / demo123</p>
      </Modal>
    </div>
  );
}

// ─── SUB-PAGES (all as components, no routing needed) ───

function HomePage({ teams, players, matches, ratings, news, nav, tm }: { teams: Team[]; players: Player[]; matches: Match[]; ratings: Rating[]; news: News[]; nav: (p: string, id?: number) => void; tm: (id: number) => Team | undefined }) {
  const recent = matches.filter(m => m.status === "finished").slice(0, 4);
  const upcoming = matches.filter(m => m.status === "scheduled").slice(0, 4);
  const topScorers = [...players].sort((a, b) => (b.goals || 0) - (a.goals || 0)).slice(0, 5);
  const topRated = [...ratings].sort((a, b) => b.rating - a.rating).slice(0, 5);

  return (
    <div className="space-y-5 anim">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-card rounded-2xl p-5 border border-border">
        <div><h1 className="text-xl font-black">Football Hub</h1><p className="text-[11px] text-slate-400 mt-0.5">Build your team, manage players, create lineups & rate performances</p></div>
        <div className="flex gap-2 flex-wrap">
          <Btn accent onClick={() => nav("teams")}>+ Create Team</Btn>
          <Btn onClick={() => nav("players")}>+ Add Player</Btn>
          <Btn onClick={() => nav("matches")}>+ Schedule Match</Btn>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[{ l: "Teams", v: teams.length, i: "🏟️", p: "teams" }, { l: "Players", v: players.length, i: "👤", p: "players" }, { l: "Matches", v: matches.length, i: "⚽", p: "matches" }, { l: "News", v: news.length, i: "📰", p: "news" }].map(s => (
          <button key={s.l} onClick={() => nav(s.p)} className="bg-card rounded-2xl p-4 border border-border hover:border-accent/30 transition-all text-left group">
            <span className="text-xl">{s.i}</span>
            <p className="text-xl font-black mt-2">{s.v}</p>
            <p className="text-[10px] text-slate-400 group-hover:text-accent">{s.l} →</p>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card title="🏆 Recent Results" action="All Matches" onAction={() => nav("matches")}>
          {recent.length === 0 ? <Empty text="No results yet" /> : recent.map(m => {
            const h = tm(m.homeTeamId), a = tm(m.awayTeamId);
            return <button key={m.id} onClick={() => nav("match-detail", m.id)} className="flex items-center px-4 py-2.5 hover:bg-card2 w-full text-left border-b border-border last:border-0">
              <div className="flex-1">
                <div className="flex justify-between text-xs font-bold"><span className="flex items-center gap-1.5"><TeamBadge t={h} size={18} />{h?.name}</span><span>{m.homeScore}</span></div>
                <div className="flex justify-between text-xs font-bold mt-1"><span className="flex items-center gap-1.5"><TeamBadge t={a} size={18} />{a?.name}</span><span>{m.awayScore}</span></div>
                <p className="text-[9px] text-slate-400 mt-1">{m.competition} · {fd(m.matchDate)}</p>
              </div>
            </button>;
          })}
        </Card>
        <Card title="📅 Upcoming Fixtures" action="Schedule" onAction={() => nav("matches")}>
          {upcoming.length === 0 ? <Empty text="No upcoming" /> : upcoming.map(m => {
            const h = tm(m.homeTeamId), a = tm(m.awayTeamId);
            return <div key={m.id} className="flex items-center px-4 py-2.5 border-b border-border last:border-0">
              <div className="flex-1 flex items-center justify-between text-xs"><span className="flex items-center gap-1.5 font-bold"><TeamBadge t={h} size={18} />{h?.shortName}</span><span className="text-slate-500 px-2">vs</span><span className="flex items-center gap-1.5 font-bold">{a?.shortName}<TeamBadge t={a} size={18} /></span></div>
              <span className="text-[9px] text-accent font-mono ml-3 whitespace-nowrap">{fd(m.matchDate)}</span>
            </div>;
          })}
        </Card>
        <Card title="⭐ Top Ratings" action="All Ratings" onAction={() => nav("ratings")}>
          {topRated.map((r, i) => { const p = players.find(x => x.id === r.playerId); const t = p?.teamId ? tm(p.teamId) : undefined; return (
            <button key={r.id} onClick={() => p && nav("player-detail", p.id)} className="flex items-center gap-2.5 px-4 py-2 hover:bg-card2 w-full text-left border-b border-border last:border-0">
              <span className="text-[10px] text-slate-500 w-4 font-bold">{i+1}</span>
              <Avatar src={p?.photo} name={p?.name || "?"} size={28} color={t?.primaryColor || "#22d37e"} />
              <div className="flex-1 min-w-0"><p className="text-[11px] font-bold truncate">{p?.name}</p><p className="text-[9px] text-slate-400">{t?.name}{r.manOfTheMatch ? " · ⭐ MOTM" : ""}</p></div>
              <span className="text-[11px] font-black px-2 py-0.5 rounded-md text-white" style={{ backgroundColor: rc(r.rating) }}>{r.rating.toFixed(1)}</span>
            </button>
          ); })}
        </Card>
        <Card title="🥅 Top Scorers" action="All Players" onAction={() => nav("players")}>
          {topScorers.map((p, i) => { const t = p.teamId ? tm(p.teamId) : undefined; return (
            <button key={p.id} onClick={() => nav("player-detail", p.id)} className="flex items-center gap-2.5 px-4 py-2 hover:bg-card2 w-full text-left border-b border-border last:border-0">
              <span className="text-[10px] text-slate-500 w-4 font-bold">{i+1}</span>
              <Avatar src={p.photo} name={p.name} size={28} color={t?.primaryColor || "#22d37e"} number={p.number} />
              <div className="flex-1 min-w-0"><p className="text-[11px] font-bold truncate">{p.name}</p><p className="text-[9px] text-slate-400">{t?.name}</p></div>
              <span className="text-xs font-black text-accent">{p.goals} <span className="text-slate-500 font-normal">goals</span></span>
            </button>
          ); })}
        </Card>
      </div>
      <Card title="📰 Latest News" action="All News" onAction={() => nav("news")}>
        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-border">
          {news.slice(0, 3).map(n => (
            <button key={n.id} onClick={() => nav("news-detail", n.id)} className="p-4 hover:bg-card2 text-left">
              <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded ${n.category === "match" ? "bg-blue-500/20 text-blue-400" : n.category === "transfer" ? "bg-purple-500/20 text-purple-400" : "bg-slate-500/20 text-slate-400"}`}>{n.category}</span>
              <h3 className="text-xs font-bold mt-2 line-clamp-2">{n.title}</h3>
              <p className="text-[9px] text-slate-400 mt-1.5">{fd(n.publishedAt)}</p>
            </button>
          ))}
        </div>
      </Card>
    </div>
  );
}

function Card({ title, action, onAction, children }: { title: string; action?: string; onAction?: () => void; children: ReactNode }) {
  return (
    <div className="bg-card rounded-2xl border border-border overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <h2 className="text-xs font-bold">{title}</h2>
        {action && <button onClick={onAction} className="text-[10px] text-accent font-bold hover:underline">{action} →</button>}
      </div>
      {children}
    </div>
  );
}

function Empty({ text }: { text: string }) { return <div className="p-8 text-center text-xs text-slate-500">{text}</div>; }

function TeamBadge({ t, size = 24 }: { t?: Team; size?: number }) {
  return <div className="rounded-lg flex items-center justify-center font-black shrink-0 shadow" style={{ width: size, height: size, backgroundColor: t?.primaryColor || "#1e2d4a", color: t?.secondaryColor || "#fff", fontSize: size * 0.35 }}>{t?.logo ? <img src={t.logo} alt={t.name} className="w-full h-full object-cover rounded-lg" /> : (t?.shortName || "?")}</div>;
}

// ─── TEAMS PAGE ───
function TeamsPage({ teams, setTeams, nav, apiPost, apiDel }: { teams: Team[]; setTeams: (fn: (t: Team[]) => Team[]) => void; nav: (p: string, id?: number) => void; apiPost: (u: string, b: Record<string, unknown>) => Promise<Team>; apiDel: (u: string) => Promise<void> }) {
  const [modal, setModal] = useState(false);
  const [f, sf] = useState({ name: "", shortName: "", country: "", league: "", stadium: "", founded: "", manager: "", primaryColor: "#22d37e", logo: "", teamPhoto: "", managerPhoto: "" });
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");

  const filtered = teams.filter(t => t.name.toLowerCase().includes(search.toLowerCase()));

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setSaving(true);
    const d = await apiPost("/api/teams", { ...f, founded: f.founded ? Number(f.founded) : null, shortName: f.shortName || f.name.slice(0, 3).toUpperCase() });
    setTeams(prev => [d, ...prev]); setSaving(false); setModal(false);
    sf({ name: "", shortName: "", country: "", league: "", stadium: "", founded: "", manager: "", primaryColor: "#22d37e", logo: "", teamPhoto: "", managerPhoto: "" });
  }

  return (
    <div className="space-y-5 anim">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h1 className="text-xl font-black">Teams & Clubs</h1><p className="text-[11px] text-slate-400">Create your own team with logo, manager, players & everything</p></div>
        <Btn accent onClick={() => setModal(true)}>+ Create Your Team</Btn>
      </div>
      <input placeholder="Search teams..." value={search} onChange={e => setSearch(e.target.value)} className="bg-card border border-border rounded-xl px-4 py-2.5 text-xs text-white w-full max-w-sm focus:outline-none focus:border-accent/50" />

      <Modal open={modal} onClose={() => setModal(false)} title="Create Your Team / Club">
        <form onSubmit={submit} className="space-y-3">
          <Input label="Team Name *" required value={f.name} onChange={e => sf({ ...f, name: e.target.value })} placeholder="e.g. Dream FC" />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Short Code" value={f.shortName} onChange={e => sf({ ...f, shortName: e.target.value })} placeholder="DFC" maxLength={5} />
            <Input label="Country" value={f.country} onChange={e => sf({ ...f, country: e.target.value })} placeholder="England" />
            <Input label="League" value={f.league} onChange={e => sf({ ...f, league: e.target.value })} placeholder="Premier League" />
            <Input label="Stadium" value={f.stadium} onChange={e => sf({ ...f, stadium: e.target.value })} placeholder="Home Arena" />
            <Input label="Founded Year" type="number" value={f.founded} onChange={e => sf({ ...f, founded: e.target.value })} />
            <Input label="Manager Name" value={f.manager} onChange={e => sf({ ...f, manager: e.target.value })} placeholder="Manager Name" />
          </div>
          <Input label="Team Logo URL (image)" value={f.logo} onChange={e => sf({ ...f, logo: e.target.value })} placeholder="https://..." />
          <Input label="Team Group Photo URL" value={f.teamPhoto} onChange={e => sf({ ...f, teamPhoto: e.target.value })} placeholder="https://..." />
          <Input label="Manager Photo URL" value={f.managerPhoto} onChange={e => sf({ ...f, managerPhoto: e.target.value })} placeholder="https://..." />
          <div><label className="block text-[11px] text-slate-400 mb-1">Kit Color</label><div className="flex items-center gap-2"><input type="color" value={f.primaryColor} onChange={e => sf({ ...f, primaryColor: e.target.value })} className="w-9 h-9 rounded border-0 cursor-pointer bg-transparent" /><span className="text-[10px] text-slate-400 font-mono">{f.primaryColor}</span></div></div>
          <div className="flex gap-3 pt-2"><Btn type="button" onClick={() => setModal(false)} className="flex-1">Cancel</Btn><Btn accent type="submit" disabled={saving} className="flex-1">{saving ? "Saving..." : "Create Team"}</Btn></div>
        </form>
      </Modal>

      {filtered.length === 0 ? <Empty text="No teams yet — create your first team!" /> : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(t => (
            <div key={t.id} className="bg-card rounded-2xl border border-border overflow-hidden hover:border-accent/30 transition-all group">
              {t.teamPhoto && <div className="h-28 overflow-hidden"><img src={t.teamPhoto} alt={t.name} className="w-full h-full object-cover" /></div>}
              {!t.teamPhoto && <div className="h-2" style={{ backgroundColor: t.primaryColor || "#22d37e" }} />}
              <div className="p-4">
                <div className="flex items-center gap-3 mb-3">
                  <TeamBadge t={t} size={40} />
                  <div><button onClick={() => nav("team-detail", t.id)} className="font-bold text-sm hover:text-accent">{t.name}</button><p className="text-[10px] text-slate-400">{t.country} · {t.league || "League"}</p></div>
                </div>
                {t.manager && <p className="text-[10px] text-slate-300 mb-2 flex items-center gap-1.5">{t.managerPhoto ? <img src={t.managerPhoto} alt="" className="w-4 h-4 rounded-full object-cover" /> : "👔"} Manager: {t.manager}</p>}
                <p className="text-[10px] text-slate-400">🏟️ {t.stadium || "Stadium"} {t.founded ? `· Est. ${t.founded}` : ""}</p>
                <div className="flex items-center justify-between mt-3 pt-2 border-t border-border">
                  <button onClick={() => nav("team-detail", t.id)} className="text-[10px] text-accent font-bold hover:underline">View Squad →</button>
                  <button onClick={async () => { if (confirm("Delete?")) { await apiDel(`/api/teams/${t.id}`); setTeams(prev => prev.filter(x => x.id !== t.id)); } }} className="text-[10px] text-red-400 opacity-0 group-hover:opacity-100">Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function TeamDetail({ id, teams, players, matches, nav, tm }: { id: number; teams: Team[]; players: Player[]; matches: Match[]; nav: (p: string, id?: number) => void; tm: (id: number) => Team | undefined }) {
  const t = teams.find(x => x.id === id);
  if (!t) return <Empty text="Team not found" />;
  const squad = players.filter(p => p.teamId === id);
  const tMatches = matches.filter(m => m.homeTeamId === id || m.awayTeamId === id);

  return (
    <div className="space-y-5 anim">
      <button onClick={() => nav("teams")} className="text-[11px] text-slate-400 hover:text-accent">← Back to Teams</button>
      <div className="bg-card rounded-2xl border border-border overflow-hidden">
        {t.teamPhoto && <div className="h-36 overflow-hidden"><img src={t.teamPhoto} alt={t.name} className="w-full h-full object-cover" /></div>}
        {!t.teamPhoto && <div className="h-3" style={{ backgroundColor: t.primaryColor || "#22d37e" }} />}
        <div className="p-5">
          <div className="flex items-center gap-4 mb-4"><TeamBadge t={t} size={56} /><div><h1 className="text-2xl font-black">{t.name}</h1><p className="text-xs text-slate-400">{t.league} · {t.country}</p>{t.manager && <p className="text-xs text-slate-300 mt-1 flex items-center gap-1.5">{t.managerPhoto ? <img src={t.managerPhoto} alt="" className="w-5 h-5 rounded-full object-cover" /> : "👔"} {t.manager}</p>}</div></div>
          <div className="grid grid-cols-3 gap-3"><div className="bg-card2 rounded-xl p-3 text-center border border-border"><p className="text-lg font-black">{squad.length}</p><p className="text-[9px] text-slate-400">Players</p></div><div className="bg-card2 rounded-xl p-3 text-center border border-border"><p className="text-lg font-black">{tMatches.filter(m=>m.status==="finished").length}</p><p className="text-[9px] text-slate-400">Played</p></div><div className="bg-card2 rounded-xl p-3 text-center border border-border"><p className="text-lg font-black">{tMatches.filter(m=>m.status==="scheduled").length}</p><p className="text-[9px] text-slate-400">Upcoming</p></div></div>
        </div>
      </div>
      <Card title={`Squad (${squad.length})`}>
        {squad.length === 0 ? <Empty text="No players in squad" /> : squad.map(p => (
          <button key={p.id} onClick={() => nav("player-detail", p.id)} className="flex items-center gap-3 px-4 py-2.5 hover:bg-card2 w-full text-left border-b border-border last:border-0">
            <Avatar src={p.photo} name={p.name} size={32} color={t.primaryColor || "#22d37e"} number={p.number} />
            <div className="flex-1 min-w-0"><p className="text-xs font-bold truncate">{p.name}</p><p className="text-[9px] text-slate-400">{p.position} · {p.nationality}</p></div>
            <div className="text-right text-[10px]"><span className="text-accent font-bold">{p.goals}G</span> <span className="text-slate-400">{p.assists}A</span></div>
          </button>
        ))}
      </Card>
      <Card title="Fixtures">
        {tMatches.length === 0 ? <Empty text="No matches" /> : tMatches.sort((a,b) => new Date(b.matchDate).getTime()-new Date(a.matchDate).getTime()).map(m => {
          const h = tm(m.homeTeamId), a = tm(m.awayTeamId);
          return <button key={m.id} onClick={() => nav("match-detail", m.id)} className="flex items-center px-4 py-2.5 hover:bg-card2 w-full text-left border-b border-border last:border-0">
            <div className="flex-1 flex items-center justify-between text-xs font-bold"><span className={m.homeTeamId === id ? "text-accent" : ""}>{h?.name}</span><span className="font-mono px-2">{m.status === "finished" ? `${m.homeScore} - ${m.awayScore}` : "vs"}</span><span className={m.awayTeamId === id ? "text-accent" : ""}>{a?.name}</span></div>
            <span className="text-[9px] text-slate-400 ml-3 whitespace-nowrap">{fd(m.matchDate)}</span>
          </button>;
        })}
      </Card>
    </div>
  );
}

// ─── PLAYERS PAGE ───
function PlayersPage({ players, setPlayers, teams, nav, apiPost, apiDel }: { players: Player[]; setPlayers: (fn: (p: Player[]) => Player[]) => void; teams: Team[]; nav: (p: string, id?: number) => void; apiPost: (u: string, b: Record<string, unknown>) => Promise<Player>; apiDel: (u: string) => Promise<void> }) {
  const [modal, setModal] = useState(false);
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);
  const [f, sf] = useState({ name: "", position: "Forward", number: "", nationality: "", age: "", foot: "Right", photo: "", teamId: "", goals: "0", assists: "0", appearances: "0", marketValue: "" });
  const filtered = players.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setSaving(true);
    const d = await apiPost("/api/players", { ...f, number: f.number ? +f.number : null, age: f.age ? +f.age : null, teamId: f.teamId ? +f.teamId : null, goals: +f.goals, assists: +f.assists, appearances: +f.appearances, photo: f.photo || null });
    setPlayers(prev => [d, ...prev]); setSaving(false); setModal(false);
    sf({ name: "", position: "Forward", number: "", nationality: "", age: "", foot: "Right", photo: "", teamId: "", goals: "0", assists: "0", appearances: "0", marketValue: "" });
  }

  return (
    <div className="space-y-5 anim">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h1 className="text-xl font-black">Players</h1><p className="text-[11px] text-slate-400">Add players with photos, stats & assign to your teams</p></div>
        <Btn accent onClick={() => setModal(true)}>+ Add Player</Btn>
      </div>
      <input placeholder="Search players..." value={search} onChange={e => setSearch(e.target.value)} className="bg-card border border-border rounded-xl px-4 py-2.5 text-xs text-white w-full max-w-sm focus:outline-none focus:border-accent/50" />
      <Modal open={modal} onClose={() => setModal(false)} title="Add Player Profile">
        <form onSubmit={submit} className="space-y-3">
          <Input label="Player Name *" required value={f.name} onChange={e => sf({ ...f, name: e.target.value })} placeholder="Player Full Name" />
          <Input label="Player Photo URL" value={f.photo} onChange={e => sf({ ...f, photo: e.target.value })} placeholder="https://example.com/photo.jpg" />
          <div className="grid grid-cols-2 gap-3">
            <Select label="Position" value={f.position} onChange={e => sf({ ...f, position: e.target.value })}>{["Goalkeeper","Defender","Midfielder","Forward","Striker","Left Wing","Right Wing"].map(p => <option key={p}>{p}</option>)}</Select>
            <Select label="Team" value={f.teamId} onChange={e => sf({ ...f, teamId: e.target.value })}><option value="">Free Agent</option>{teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</Select>
            <Input label="Jersey #" type="number" value={f.number} onChange={e => sf({ ...f, number: e.target.value })} />
            <Input label="Nationality" value={f.nationality} onChange={e => sf({ ...f, nationality: e.target.value })} />
            <Input label="Age" type="number" value={f.age} onChange={e => sf({ ...f, age: e.target.value })} />
            <Select label="Foot" value={f.foot} onChange={e => sf({ ...f, foot: e.target.value })}><option>Right</option><option>Left</option><option>Both</option></Select>
            <Input label="Market Value" value={f.marketValue} onChange={e => sf({ ...f, marketValue: e.target.value })} placeholder="€50M" />
            <Input label="Goals" type="number" value={f.goals} onChange={e => sf({ ...f, goals: e.target.value })} />
          </div>
          <div className="flex gap-3 pt-2"><Btn type="button" onClick={() => setModal(false)} className="flex-1">Cancel</Btn><Btn accent type="submit" disabled={saving} className="flex-1">{saving ? "Saving..." : "Save Player"}</Btn></div>
        </form>
      </Modal>
      {filtered.length === 0 ? <Empty text="No players found" /> : (
        <div className="bg-card rounded-2xl border border-border overflow-hidden">
          {filtered.map(p => {
            const t = p.teamId ? teams.find(x => x.id === p.teamId) : undefined;
            return <button key={p.id} onClick={() => nav("player-detail", p.id)} className="flex items-center gap-3 px-4 py-3 hover:bg-card2 w-full text-left border-b border-border last:border-0">
              <Avatar src={p.photo} name={p.name} size={36} color={t?.primaryColor || "#22d37e"} number={p.number} />
              <div className="flex-1 min-w-0"><p className="text-xs font-bold truncate">{p.name}</p><p className="text-[9px] text-slate-400">{t?.name || "Free Agent"} · {p.position} · {p.nationality || "—"}</p></div>
              <div className="text-right text-[10px] shrink-0"><span className="text-accent font-bold">{p.goals}G</span> <span className="text-slate-400">{p.assists}A</span> <span className="text-slate-500">{p.appearances}App</span></div>
            </button>;
          })}
        </div>
      )}
    </div>
  );
}

function PlayerDetail({ id, players, teams, ratings, nav, tm }: { id: number; players: Player[]; teams: Team[]; ratings: Rating[]; nav: (p: string, id?: number) => void; tm: (id: number) => Team | undefined }) {
  const p = players.find(x => x.id === id);
  if (!p) return <Empty text="Player not found" />;
  const t = p.teamId ? tm(p.teamId) : undefined;
  const pRatings = ratings.filter(r => r.playerId === id);
  const avg = pRatings.length ? pRatings.reduce((a, r) => a + r.rating, 0) / pRatings.length : 0;

  return (
    <div className="space-y-5 anim">
      <button onClick={() => nav("players")} className="text-[11px] text-slate-400 hover:text-accent">← Back</button>
      <div className="bg-card rounded-2xl border border-border overflow-hidden">
        <div className="h-24" style={{ background: `linear-gradient(135deg, ${t?.primaryColor || "#1e2d4a"}, #0b1120)` }}>
          <div className="relative top-14 left-5"><Avatar src={p.photo} name={p.name} size={72} color={t?.primaryColor || "#22d37e"} number={p.number} /></div>
        </div>
        <div className="pt-12 px-5 pb-5">
          <div className="flex items-start justify-between"><div><h1 className="text-2xl font-black">{p.name}</h1><p className="text-xs text-slate-400 mt-0.5">{p.position} · {t?.name || "Free Agent"} · {p.nationality}</p></div>
            {avg > 0 && <div className="text-lg font-black px-3 py-1 rounded-xl text-white" style={{ backgroundColor: rc(avg) }}>{avg.toFixed(1)}</div>}
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 mt-5">
            {[{ l: "Goals", v: p.goals || 0, c: "text-accent" }, { l: "Assists", v: p.assists || 0, c: "text-blue-400" }, { l: "Apps", v: p.appearances || 0, c: "text-white" }, { l: "Age", v: p.age || "—", c: "text-white" }, { l: "Foot", v: p.foot || "—", c: "text-white" }, { l: "Value", v: p.marketValue || "—", c: "text-white" }].map(s => (
              <div key={s.l} className="bg-card2 rounded-xl p-2.5 text-center border border-border"><p className={`text-lg font-black ${s.c}`}>{s.v}</p><p className="text-[9px] text-slate-400">{s.l}</p></div>
            ))}
          </div>
        </div>
      </div>
      <Card title="Match Ratings">
        {pRatings.length === 0 ? <Empty text="No ratings yet" /> : pRatings.map(r => (
          <button key={r.id} onClick={() => nav("match-detail", r.matchId)} className="flex items-center justify-between px-4 py-2.5 hover:bg-card2 w-full text-left border-b border-border last:border-0">
            <div><p className="text-xs font-bold">Match #{r.matchId} {r.manOfTheMatch ? "⭐ MOTM" : ""}</p><p className="text-[9px] text-slate-400">⚽{r.goals || 0} 🅰️{r.assists || 0} ⏱️{r.minutesPlayed}′</p></div>
            <span className="text-xs font-black px-2.5 py-1 rounded-lg text-white" style={{ backgroundColor: rc(r.rating) }}>{r.rating.toFixed(1)}</span>
          </button>
        ))}
      </Card>
    </div>
  );
}

// ─── MATCHES PAGE ───
function MatchesPage({ matches, setMatches, teams, nav, apiPost, apiDel }: { matches: Match[]; setMatches: (fn: (m: Match[]) => Match[]) => void; teams: Team[]; nav: (p: string, id?: number) => void; apiPost: (u: string, b: Record<string, unknown>) => Promise<Match>; apiDel: (u: string) => Promise<void> }) {
  const [modal, setModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState("all");
  const [f, sf] = useState({ homeTeamId: "", awayTeamId: "", homeScore: "", awayScore: "", matchDate: "", venue: "", competition: "", status: "scheduled", season: "2024/25", matchPhoto: "" });
  const filtered = tab === "all" ? matches : matches.filter(m => m.status === tab);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setSaving(true);
    const d = await apiPost("/api/matches", { ...f, homeTeamId: +f.homeTeamId, awayTeamId: +f.awayTeamId, homeScore: f.homeScore !== "" ? +f.homeScore : null, awayScore: f.awayScore !== "" ? +f.awayScore : null, matchDate: new Date(f.matchDate).toISOString(), matchPhoto: f.matchPhoto || null });
    setMatches(prev => [d, ...prev]); setSaving(false); setModal(false);
  }

  return (
    <div className="space-y-5 anim">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h1 className="text-xl font-black">Match Schedule & Results</h1><p className="text-[11px] text-slate-400">Create fixtures, record scores, add match photos</p></div>
        <Btn accent onClick={() => { sf({ homeTeamId: "", awayTeamId: "", homeScore: "", awayScore: "", matchDate: "", venue: "", competition: "", status: "scheduled", season: "2024/25", matchPhoto: "" }); setModal(true); }}>+ Schedule Match</Btn>
      </div>
      <div className="flex gap-1 bg-card rounded-xl p-1 w-fit border border-border">{["all","finished","scheduled"].map(t => <button key={t} onClick={() => setTab(t)} className={`px-3.5 py-1.5 rounded-lg text-[11px] font-bold capitalize ${tab===t?"bg-accent text-bg":"text-slate-400 hover:text-white"}`}>{t==="all"?"All":t==="finished"?"Results":"Upcoming"}</button>)}</div>

      <Modal open={modal} onClose={() => setModal(false)} title="Schedule New Match">
        <form onSubmit={submit} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Select label="Home Team *" required value={f.homeTeamId} onChange={e => sf({ ...f, homeTeamId: e.target.value })}><option value="">Select</option>{teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</Select>
            <Select label="Away Team *" required value={f.awayTeamId} onChange={e => sf({ ...f, awayTeamId: e.target.value })}><option value="">Select</option>{teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</Select>
            <Input label="Home Score" type="number" min={0} value={f.homeScore} onChange={e => sf({ ...f, homeScore: e.target.value })} />
            <Input label="Away Score" type="number" min={0} value={f.awayScore} onChange={e => sf({ ...f, awayScore: e.target.value })} />
          </div>
          <Input label="Date & Time *" type="datetime-local" required value={f.matchDate} onChange={e => sf({ ...f, matchDate: e.target.value })} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Competition" value={f.competition} onChange={e => sf({ ...f, competition: e.target.value })} placeholder="Premier League" />
            <Input label="Venue" value={f.venue} onChange={e => sf({ ...f, venue: e.target.value })} placeholder="Stadium name" />
            <Select label="Status" value={f.status} onChange={e => sf({ ...f, status: e.target.value })}><option value="scheduled">Scheduled</option><option value="finished">Finished</option><option value="live">Live</option></Select>
            <Input label="Season" value={f.season} onChange={e => sf({ ...f, season: e.target.value })} />
          </div>
          <Input label="Match Day Photo URL" value={f.matchPhoto} onChange={e => sf({ ...f, matchPhoto: e.target.value })} placeholder="https://..." />
          <div className="flex gap-3 pt-2"><Btn type="button" onClick={() => setModal(false)} className="flex-1">Cancel</Btn><Btn accent type="submit" disabled={saving} className="flex-1">{saving ? "Saving..." : "Save Match"}</Btn></div>
        </form>
      </Modal>

      {filtered.length === 0 ? <Empty text="No matches" /> : <div className="space-y-3">{filtered.map(m => {
        const h = teams.find(x => x.id === m.homeTeamId), a = teams.find(x => x.id === m.awayTeamId);
        return <div key={m.id} className="bg-card rounded-2xl border border-border overflow-hidden hover:border-accent/20 group">
          {m.matchPhoto && <div className="h-24 overflow-hidden"><img src={m.matchPhoto} alt="" className="w-full h-full object-cover" /></div>}
          <div className="px-3 py-1.5 border-b border-border flex items-center gap-2 text-[9px] text-slate-400"><span className={`font-bold px-1.5 py-0.5 rounded ${m.status==="finished"?"bg-slate-700/50":"bg-accent/15 text-accent"}`}>{m.status==="finished"?"FT":m.status?.toUpperCase()}</span><span className="font-bold text-slate-300">{m.competition}</span><span className="ml-auto font-mono">{fd(m.matchDate)}</span></div>
          <button onClick={() => nav("match-detail", m.id)} className="w-full px-5 py-4 hover:bg-card2 text-left">
            <div className="space-y-2">
              <div className="flex items-center justify-between"><div className="flex items-center gap-2"><TeamBadge t={h} size={28} /><span className="text-sm font-bold">{h?.name}</span></div><span className="text-lg font-black font-mono">{m.status==="finished"?m.homeScore:"—"}</span></div>
              <div className="flex items-center justify-between"><div className="flex items-center gap-2"><TeamBadge t={a} size={28} /><span className="text-sm font-bold">{a?.name}</span></div><span className="text-lg font-black font-mono">{m.status==="finished"?m.awayScore:"—"}</span></div>
            </div>
          </button>
          <div className="px-5 py-2 border-t border-border flex items-center justify-between text-[9px]"><span className="text-slate-400">🏟️ {m.venue||"Venue"}</span><button onClick={async()=>{if(confirm("Delete?")){await apiDel(`/api/matches/${m.id}`);setMatches(prev=>prev.filter(x=>x.id!==m.id));}}} className="text-red-400 opacity-0 group-hover:opacity-100">Delete</button></div>
        </div>;
      })}</div>}
    </div>
  );
}

// ─── MATCH DETAIL ───
function MatchDetail({ id, matches, teams, players, ratings, setRatings, lineups, setLineups, lineupPlayers, setLineupPlayers, nav, tm, pl, apiPost }: { id: number; matches: Match[]; teams: Team[]; players: Player[]; ratings: Rating[]; setRatings: (fn: (r: Rating[]) => Rating[]) => void; lineups: Lineup[]; setLineups: (fn: (l: Lineup[]) => Lineup[]) => void; lineupPlayers: LineupPlayer[]; setLineupPlayers: (fn: (l: LineupPlayer[]) => LineupPlayer[]) => void; nav: (p: string, id?: number) => void; tm: (id: number) => Team | undefined; pl: (id: number) => Player | undefined; apiPost: (u: string, b: Record<string, unknown>) => Promise<Record<string, unknown>> }) {
  const m = matches.find(x => x.id === id);
  const [tab, setTab] = useState<"ratings"|"lineup"|"info">("ratings");
  const [rModal, setRModal] = useState(false);
  const [lModal, setLModal] = useState(false);
  const [rf, srf] = useState({ playerId: "", rating: "7.5", goals: "0", assists: "0", minutesPlayed: "90", manOfTheMatch: false });
  const [lf, slf] = useState({ teamId: "", formation: "4-3-3", starters: [] as number[], subs: [] as number[] });
  const [saving, setSaving] = useState(false);
  if (!m) return <Empty text="Match not found" />;
  const h = tm(m.homeTeamId), a = tm(m.awayTeamId);
  const mRatings = ratings.filter(r => r.matchId === id);
  const mPlayers = players.filter(p => p.teamId === m.homeTeamId || p.teamId === m.awayTeamId);
  const mLineups = lineups.filter(l => l.matchId === id);

  async function submitRating(e: React.FormEvent) {
    e.preventDefault(); setSaving(true);
    const d = await apiPost("/api/ratings", { playerId: +rf.playerId, matchId: id, rating: +rf.rating, goals: +rf.goals, assists: +rf.assists, minutesPlayed: +rf.minutesPlayed, manOfTheMatch: rf.manOfTheMatch }) as unknown as Rating;
    setRatings(prev => [...prev, d]); setSaving(false); setRModal(false);
  }

  async function submitLineup(e: React.FormEvent) {
    e.preventDefault(); setSaving(true);
    const lPlayers = [...lf.starters.map((pid,i) => ({ playerId: pid, positionX: 15+(i%4)*23, positionY: 85-Math.floor(i/4)*22, isStarter: true, isCaptain: i===0 })), ...lf.subs.map(pid => ({ playerId: pid, positionX: 0, positionY: 0, isStarter: false, isCaptain: false }))];
    const d = await apiPost("/api/lineups", { matchId: id, teamId: +lf.teamId, formation: lf.formation, players: lPlayers }) as unknown as Lineup & { players: LineupPlayer[] };
    setLineups(prev => [...prev, d]);
    if (d.players) setLineupPlayers(prev => [...prev, ...d.players]);
    setSaving(false); setLModal(false);
  }

  const toggleStarter = (pid: number) => slf(p => ({ ...p, starters: p.starters.includes(pid) ? p.starters.filter(x=>x!==pid) : p.starters.length<11 ? [...p.starters, pid] : p.starters }));
  const toggleSub = (pid: number) => slf(p => ({ ...p, subs: p.subs.includes(pid) ? p.subs.filter(x=>x!==pid) : p.subs.length<7 ? [...p.subs, pid] : p.subs }));

  return (
    <div className="space-y-5 anim">
      <button onClick={() => nav("matches")} className="text-[11px] text-slate-400 hover:text-accent">← Back</button>
      <div className="bg-card rounded-2xl border border-border overflow-hidden">
        {m.matchPhoto && <div className="h-32 overflow-hidden"><img src={m.matchPhoto} alt="" className="w-full h-full object-cover" /></div>}
        <div className="px-4 py-2 border-b border-border flex justify-between text-[10px] text-slate-400"><span>🏆 {m.competition} · {m.season}</span><span className={`font-bold ${m.status==="finished"?"text-slate-300":"text-accent"}`}>{m.status==="finished"?"FULL TIME":m.status?.toUpperCase()}</span></div>
        <div className="p-5 flex items-center justify-between gap-3">
          <div className="flex flex-col items-center flex-1"><TeamBadge t={h} size={52} /><p className="text-xs font-bold mt-2 text-center">{h?.name}</p>{h?.manager && <p className="text-[9px] text-slate-400">👔 {h.manager}</p>}</div>
          <div className="text-center"><div className="text-4xl font-black font-mono">{m.status==="finished"?<>{m.homeScore}<span className="text-slate-500 mx-1.5">-</span>{m.awayScore}</>:<span className="text-accent text-xl">{ft(m.matchDate)}<br/><span className="text-xs text-slate-400">{fd(m.matchDate)}</span></span>}</div></div>
          <div className="flex flex-col items-center flex-1"><TeamBadge t={a} size={52} /><p className="text-xs font-bold mt-2 text-center">{a?.name}</p>{a?.manager && <p className="text-[9px] text-slate-400">👔 {a.manager}</p>}</div>
        </div>
        <p className="text-center text-[10px] text-slate-400 pb-3">🏟️ {m.venue}</p>
      </div>

      <div className="flex gap-1 bg-card rounded-xl p-1 w-fit border border-border">{(["ratings","lineup","info"] as const).map(t => <button key={t} onClick={() => setTab(t)} className={`px-3.5 py-1.5 rounded-lg text-[11px] font-bold capitalize ${tab===t?"bg-accent text-bg":"text-slate-400"}`}>{t==="lineup"?"Lineup & Subs":t}</button>)}</div>

      {tab === "ratings" && <div className="space-y-3">
        <div className="flex justify-between"><h3 className="text-sm font-bold">Player Ratings</h3><Btn accent onClick={() => { srf({ playerId: "", rating: "7.5", goals: "0", assists: "0", minutesPlayed: "90", manOfTheMatch: false }); setRModal(true); }}>+ Rate Player</Btn></div>
        <Modal open={rModal} onClose={() => setRModal(false)} title="Rate Player Performance">
          <form onSubmit={submitRating} className="space-y-3">
            <Select label="Player *" required value={rf.playerId} onChange={e => srf({ ...rf, playerId: e.target.value })}><option value="">Select</option>{mPlayers.map(p => <option key={p.id} value={p.id}>{p.name} ({tm(p.teamId!)?.shortName})</option>)}</Select>
            <div><label className="text-[11px] text-slate-400">Rating</label><input type="range" min="1" max="10" step="0.1" value={rf.rating} onChange={e => srf({ ...rf, rating: e.target.value })} className="w-full accent-accent" /><div className="flex justify-between"><span className="text-[9px] text-slate-500">1.0</span><span className="text-lg font-black px-2 py-0.5 rounded-lg text-white" style={{ backgroundColor: rc(+rf.rating) }}>{(+rf.rating).toFixed(1)}</span><span className="text-[9px] text-slate-500">10.0</span></div></div>
            <div className="grid grid-cols-3 gap-3"><Input label="Goals" type="number" min={0} value={rf.goals} onChange={e => srf({ ...rf, goals: e.target.value })} /><Input label="Assists" type="number" min={0} value={rf.assists} onChange={e => srf({ ...rf, assists: e.target.value })} /><Input label="Minutes" type="number" value={rf.minutesPlayed} onChange={e => srf({ ...rf, minutesPlayed: e.target.value })} /></div>
            <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={rf.manOfTheMatch} onChange={e => srf({ ...rf, manOfTheMatch: e.target.checked })} className="accent-accent w-4 h-4" /><span className="text-xs text-amber-400 font-bold">⭐ Man of the Match</span></label>
            <div className="flex gap-3"><Btn type="button" onClick={() => setRModal(false)} className="flex-1">Cancel</Btn><Btn accent type="submit" disabled={saving} className="flex-1">{saving ? "Saving..." : "Submit"}</Btn></div>
          </form>
        </Modal>
        <Card title="">
          {mRatings.length === 0 ? <Empty text="No ratings yet" /> : [...mRatings].sort((a,b)=>b.rating-a.rating).map(r => { const p = pl(r.playerId); const t = p?.teamId ? tm(p.teamId) : undefined; return (
            <div key={r.id} className="flex items-center gap-3 px-4 py-2.5 border-b border-border last:border-0">
              <Avatar src={p?.photo} name={p?.name||"?"} size={32} color={t?.primaryColor||"#22d37e"} number={p?.number} />
              <div className="flex-1 min-w-0"><div className="flex items-center gap-1.5"><button onClick={() => p && nav("player-detail", p.id)} className="text-xs font-bold hover:text-accent">{p?.name}</button>{r.manOfTheMatch && <span className="text-[8px] bg-amber-500/20 text-amber-400 px-1 rounded">⭐</span>}</div><p className="text-[9px] text-slate-400">{t?.name} · ⚽{r.goals||0} 🅰️{r.assists||0} ⏱️{r.minutesPlayed}′</p></div>
              <span className="text-xs font-black px-2.5 py-1 rounded-lg text-white" style={{ backgroundColor: rc(r.rating) }}>{r.rating.toFixed(1)}</span>
            </div>
          ); })}
        </Card>
      </div>}

      {tab === "lineup" && <div className="space-y-3">
        <div className="flex justify-between"><h3 className="text-sm font-bold">Matchday Lineups & Substitutes</h3><Btn accent onClick={() => { slf({ teamId: "", formation: "4-3-3", starters: [], subs: [] }); setLModal(true); }}>+ Set Lineup</Btn></div>
        <Modal open={lModal} onClose={() => setLModal(false)} title="Create Matchday Lineup">
          <form onSubmit={submitLineup} className="space-y-3">
            <Select label="Team *" required value={lf.teamId} onChange={e => slf({ ...lf, teamId: e.target.value, starters: [], subs: [] })}><option value="">Select</option>{[h,a].filter(Boolean).map(t => <option key={t!.id} value={t!.id}>{t!.name}</option>)}</Select>
            <div><label className="text-[11px] text-slate-400 mb-1 block">Formation</label><div className="flex flex-wrap gap-1.5">{["4-3-3","4-4-2","3-5-2","4-2-3-1","3-4-3","5-3-2"].map(f => <button key={f} type="button" onClick={() => slf({ ...lf, formation: f })} className={`px-2.5 py-1 rounded-lg text-[10px] font-bold ${lf.formation===f?"bg-accent text-bg":"bg-card2 text-slate-300"}`}>{f}</button>)}</div></div>
            {lf.teamId && <>
              <div><label className="text-[11px] text-slate-400 mb-1 block">Starting XI ({lf.starters.length}/11)</label><div className="grid grid-cols-2 gap-1.5 max-h-40 overflow-y-auto">{players.filter(p=>p.teamId===+lf.teamId).map(p => <button key={p.id} type="button" onClick={() => toggleStarter(p.id)} className={`flex items-center gap-1.5 p-1.5 rounded-lg text-[10px] border ${lf.starters.includes(p.id)?"bg-accent/20 border-accent text-accent font-bold":"bg-card2 border-border text-slate-300"}`}><Avatar src={p.photo} name={p.name} size={20} color={lf.starters.includes(p.id)?"#22d37e":"#1e2d4a"} /><span className="truncate">{p.name}</span></button>)}</div></div>
              <div><label className="text-[11px] text-slate-400 mb-1 block">Substitutes ({lf.subs.length}/7)</label><div className="grid grid-cols-2 gap-1.5 max-h-32 overflow-y-auto">{players.filter(p=>p.teamId===+lf.teamId && !lf.starters.includes(p.id)).map(p => <button key={p.id} type="button" onClick={() => toggleSub(p.id)} className={`flex items-center gap-1.5 p-1.5 rounded-lg text-[10px] border ${lf.subs.includes(p.id)?"bg-blue-500/20 border-blue-500 text-blue-400 font-bold":"bg-card2 border-border text-slate-300"}`}><Avatar src={p.photo} name={p.name} size={20} /><span className="truncate">{p.name}</span></button>)}</div></div>
            </>}
            <div className="flex gap-3"><Btn type="button" onClick={() => setLModal(false)} className="flex-1">Cancel</Btn><Btn accent type="submit" disabled={saving||lf.starters.length===0} className="flex-1">{saving ? "Saving..." : "Save Lineup"}</Btn></div>
          </form>
        </Modal>
        {mLineups.length === 0 ? <Empty text="No lineups set — create one!" /> : mLineups.map(l => {
          const lt = tm(l.teamId);
          const lps = lineupPlayers.filter(lp => lp.lineupId === l.id);
          const starters = lps.filter(lp => lp.isStarter);
          const subs = lps.filter(lp => !lp.isStarter);
          return <div key={l.id} className="bg-card rounded-2xl border border-border overflow-hidden">
            <div className="px-4 py-2.5 border-b border-border flex items-center justify-between"><div className="flex items-center gap-2"><TeamBadge t={lt} size={22} /><span className="text-xs font-bold">{lt?.name}</span></div><span className="text-[10px] text-accent font-mono font-bold">{l.formation}</span></div>
            {/* Pitch */}
            <div className="relative w-full aspect-[3/4] max-w-xs mx-auto m-3 rounded-xl overflow-hidden" style={{ background: "linear-gradient(to bottom, #1a472a, #2d6a3f, #1a472a)" }}>
              <div className="absolute inset-0 opacity-10 pointer-events-none flex flex-col">{[...Array(6)].map((_,i) => <div key={i} className={`flex-1 ${i%2===0?"bg-white":"bg-transparent"}`} />)}</div>
              <div className="absolute inset-3 border border-white/25 rounded" /><div className="absolute inset-x-3 top-1/2 h-px bg-white/25" /><div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 border border-white/25 rounded-full" />
              {starters.map(lp => { const p = pl(lp.playerId); return p ? <div key={lp.id} className="absolute flex flex-col items-center z-10" style={{ left: `${lp.positionX||50}%`, top: `${lp.positionY||50}%`, transform: "translate(-50%,-50%)" }}>
                {lp.isCaptain && <span className="text-[8px] -mb-0.5">©️</span>}
                <Avatar src={p.photo} name={p.name} size={30} color={lt?.primaryColor||"#22d37e"} number={p.number} />
                <span className="text-[8px] font-bold mt-0.5 bg-black/60 px-1 rounded whitespace-nowrap">{p.name.split(" ").pop()}</span>
              </div> : null; })}
            </div>
            {subs.length > 0 && <div className="px-4 py-2 border-t border-border"><p className="text-[10px] text-slate-400 font-bold mb-1.5">Substitutes</p><div className="flex flex-wrap gap-2">{subs.map(lp => { const p = pl(lp.playerId); return p ? <div key={lp.id} className="flex items-center gap-1.5 bg-card2 border border-border rounded-lg px-2 py-1"><Avatar src={p.photo} name={p.name} size={18} /><span className="text-[9px] font-bold">{p.name.split(" ").pop()}</span></div> : null; })}</div></div>}
          </div>;
        })}
      </div>}

      {tab === "info" && <Card title="Match Details"><div className="grid grid-cols-2 gap-3 p-4">{[{l:"Competition",v:m.competition||"—"},{l:"Season",v:m.season||"—"},{l:"Venue",v:m.venue||"—"},{l:"Date",v:fd(m.matchDate)},{l:"Kick-off",v:ft(m.matchDate)},{l:"Status",v:m.status||"—"}].map(i => <div key={i.l} className="bg-card2 rounded-xl p-3 border border-border"><p className="text-[9px] text-slate-400 uppercase">{i.l}</p><p className="text-xs font-bold mt-0.5">{i.v}</p></div>)}</div></Card>}
    </div>
  );
}

function RatingsPage({ ratings, players, teams, nav, tm, pl: plFn }: { ratings: Rating[]; players: Player[]; teams: Team[]; nav: (p: string, id?: number) => void; tm: (id: number) => Team | undefined; pl: (id: number) => Player | undefined }) {
  const sorted = [...ratings].sort((a,b) => b.rating - a.rating);
  return (
    <div className="space-y-5 anim">
      <div><h1 className="text-xl font-black">All Player Ratings</h1><p className="text-[11px] text-slate-400">Match performance ratings on a 1.0 - 10.0 scale</p></div>
      <Card title="🏆 Ratings Leaderboard">
        {sorted.length === 0 ? <Empty text="No ratings" /> : sorted.map((r,i) => { const p = plFn(r.playerId); const t = p?.teamId ? tm(p.teamId) : undefined; return (
          <button key={r.id} onClick={() => p && nav("player-detail", p.id)} className="flex items-center gap-2.5 px-4 py-2.5 hover:bg-card2 w-full text-left border-b border-border last:border-0">
            <span className={`text-[10px] w-5 text-center font-bold ${i<3?"text-accent":"text-slate-500"}`}>{i+1}</span>
            <Avatar src={p?.photo} name={p?.name||"?"} size={30} color={t?.primaryColor||"#22d37e"} number={p?.number} />
            <div className="flex-1 min-w-0"><p className="text-[11px] font-bold truncate">{p?.name} {r.manOfTheMatch?"⭐":""}</p><p className="text-[9px] text-slate-400">{t?.name} · Match #{r.matchId}</p></div>
            <span className="text-[11px] font-black px-2 py-0.5 rounded-md text-white" style={{ backgroundColor: rc(r.rating) }}>{r.rating.toFixed(1)}</span>
          </button>
        ); })}
      </Card>
    </div>
  );
}

function LineupsPage({ lineups, teams, matches, nav, tm }: { lineups: Lineup[]; teams: Team[]; matches: Match[]; nav: (p: string, id?: number) => void; tm: (id: number) => Team | undefined }) {
  return (
    <div className="space-y-5 anim">
      <div><h1 className="text-xl font-black">Match Lineups</h1><p className="text-[11px] text-slate-400">View lineups by opening a match detail</p></div>
      {lineups.length === 0 ? <Empty text="No lineups created — go to a match to create one" /> : <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">{lineups.map(l => {
        const t = tm(l.teamId); const m = matches.find(x=>x.id===l.matchId); const h = m?tm(m.homeTeamId):undefined; const a = m?tm(m.awayTeamId):undefined;
        return <button key={l.id} onClick={() => nav("match-detail", l.matchId)} className="bg-card rounded-2xl border border-border p-4 hover:border-accent/30 text-left">
          <div className="flex items-center gap-2 mb-2"><TeamBadge t={t} size={24} /><span className="text-xs font-bold">{t?.name}</span><span className="text-[10px] text-accent font-mono ml-auto">{l.formation}</span></div>
          <p className="text-[10px] text-slate-400">{h?.shortName} vs {a?.shortName} · {m?.competition}</p>
        </button>;
      })}</div>}
    </div>
  );
}

function TransfersPage({ transfers, setTransfers, players, setPlayers, teams, nav, tm, pl: plFn, apiPost }: { transfers: Transfer[]; setTransfers: (fn: (t: Transfer[]) => Transfer[]) => void; players: Player[]; setPlayers: (fn: (p: Player[]) => Player[]) => void; teams: Team[]; nav: (p: string, id?: number) => void; tm: (id: number) => Team | undefined; pl: (id: number) => Player | undefined; apiPost: (u: string, b: Record<string, unknown>) => Promise<Transfer> }) {
  const [modal, setModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [f, sf] = useState({ playerId: "", fromTeamId: "", toTeamId: "", transferType: "transfer", fee: "" });

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setSaving(true);
    const d = await apiPost("/api/transfers", { playerId: +f.playerId, fromTeamId: f.fromTeamId ? +f.fromTeamId : null, toTeamId: f.toTeamId ? +f.toTeamId : null, transferType: f.transferType, fee: f.fee || null });
    setTransfers(prev => [d, ...prev]);
    setPlayers(prev => prev.map(p => p.id === +f.playerId ? { ...p, teamId: f.toTeamId ? +f.toTeamId : null } : p));
    setSaving(false); setModal(false);
  }

  return (
    <div className="space-y-5 anim">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h1 className="text-xl font-black">Transfers</h1><p className="text-[11px] text-slate-400">Transfer players between teams, sign or release</p></div>
        <Btn accent onClick={() => { sf({ playerId: "", fromTeamId: "", toTeamId: "", transferType: "transfer", fee: "" }); setModal(true); }}>+ Transfer / Sign Player</Btn>
      </div>
      <Modal open={modal} onClose={() => setModal(false)} title="Transfer Player">
        <form onSubmit={submit} className="space-y-3">
          <Select label="Player *" required value={f.playerId} onChange={e => { const p = players.find(x=>x.id===+e.target.value); sf({ ...f, playerId: e.target.value, fromTeamId: p?.teamId?.toString()||"" }); }}><option value="">Select</option>{players.map(p => <option key={p.id} value={p.id}>{p.name} ({tm(p.teamId!)?.shortName||"Free"})</option>)}</Select>
          <div className="grid grid-cols-2 gap-3">
            <Select label="From Team" value={f.fromTeamId} onChange={e => sf({ ...f, fromTeamId: e.target.value })}><option value="">Free Agent</option>{teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</Select>
            <Select label="To Team" value={f.toTeamId} onChange={e => sf({ ...f, toTeamId: e.target.value })}><option value="">Release / Free</option>{teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</Select>
            <Select label="Type" value={f.transferType} onChange={e => sf({ ...f, transferType: e.target.value })}><option value="transfer">Transfer</option><option value="loan">Loan</option><option value="free">Free Transfer</option><option value="release">Release</option></Select>
            <Input label="Fee" value={f.fee} onChange={e => sf({ ...f, fee: e.target.value })} placeholder="€50M" />
          </div>
          <div className="flex gap-3"><Btn type="button" onClick={() => setModal(false)} className="flex-1">Cancel</Btn><Btn accent type="submit" disabled={saving} className="flex-1">{saving ? "Processing..." : "Confirm Transfer"}</Btn></div>
        </form>
      </Modal>
      {transfers.length === 0 ? <Empty text="No transfers recorded" /> : <Card title="Transfer History">
        {transfers.map(t => { const p = plFn(t.playerId); const from = t.fromTeamId ? tm(t.fromTeamId) : undefined; const to = t.toTeamId ? tm(t.toTeamId) : undefined; return (
          <div key={t.id} className="flex items-center gap-3 px-4 py-3 border-b border-border last:border-0">
            <Avatar src={p?.photo} name={p?.name||"?"} size={30} />
            <div className="flex-1 min-w-0"><p className="text-xs font-bold">{p?.name}</p><p className="text-[9px] text-slate-400">{from?.name||"Free Agent"} → {to?.name||"Released"} · {t.fee||"Free"}</p></div>
            <span className={`text-[9px] font-bold px-2 py-0.5 rounded ${t.transferType==="loan"?"bg-blue-500/20 text-blue-400":"bg-accent/15 text-accent"}`}>{t.transferType}</span>
            <span className="text-[9px] text-slate-400">{fd(t.transferDate)}</span>
          </div>
        ); })}
      </Card>}
    </div>
  );
}

function NewsPage({ news, setNews, teams, players, nav, tm, pl: plFn, apiPost, apiDel }: { news: News[]; setNews: (fn: (n: News[]) => News[]) => void; teams: Team[]; players: Player[]; nav: (p: string, id?: number) => void; tm: (id: number) => Team | undefined; pl: (id: number) => Player | undefined; apiPost: (u: string, b: Record<string, unknown>) => Promise<News>; apiDel: (u: string) => Promise<void> }) {
  const [modal, setModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [f, sf] = useState({ title: "", content: "", category: "general", playerId: "", teamId: "", image: "" });

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setSaving(true);
    const d = await apiPost("/api/news", { ...f, playerId: f.playerId ? +f.playerId : null, teamId: f.teamId ? +f.teamId : null, image: f.image || null });
    setNews(prev => [d, ...prev]); setSaving(false); setModal(false);
    sf({ title: "", content: "", category: "general", playerId: "", teamId: "", image: "" });
  }

  return (
    <div className="space-y-5 anim">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h1 className="text-xl font-black">Football News & Articles</h1><p className="text-[11px] text-slate-400">Post match reports, transfer news, updates for followers</p></div>
        <Btn accent onClick={() => setModal(true)}>+ Write Article</Btn>
      </div>
      <Modal open={modal} onClose={() => setModal(false)} title="Publish Article">
        <form onSubmit={submit} className="space-y-3">
          <Input label="Headline *" required value={f.title} onChange={e => sf({ ...f, title: e.target.value })} placeholder="Article headline" />
          <div><label className="text-[11px] text-slate-400 mb-1 block">Content *</label><textarea required rows={4} value={f.content} onChange={e => sf({ ...f, content: e.target.value })} className="w-full bg-[#0e1629] border border-border rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-accent/50 resize-none" placeholder="Write your article..." /></div>
          <Input label="Article Image URL" value={f.image} onChange={e => sf({ ...f, image: e.target.value })} placeholder="https://..." />
          <div className="grid grid-cols-3 gap-3">
            <Select label="Category" value={f.category} onChange={e => sf({ ...f, category: e.target.value })}><option value="general">General</option><option value="match">Match Report</option><option value="transfer">Transfer</option><option value="injury">Injury</option></Select>
            <Select label="Team" value={f.teamId} onChange={e => sf({ ...f, teamId: e.target.value })}><option value="">None</option>{teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</Select>
            <Select label="Player" value={f.playerId} onChange={e => sf({ ...f, playerId: e.target.value })}><option value="">None</option>{players.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</Select>
          </div>
          <div className="flex gap-3"><Btn type="button" onClick={() => setModal(false)} className="flex-1">Cancel</Btn><Btn accent type="submit" disabled={saving} className="flex-1">{saving ? "Publishing..." : "Publish"}</Btn></div>
        </form>
      </Modal>
      {news.length === 0 ? <Empty text="No articles published" /> : <div className="space-y-3">{news.map(n => {
        const t = n.teamId ? tm(n.teamId) : undefined; const p = n.playerId ? plFn(n.playerId) : undefined;
        return <div key={n.id} className="bg-card rounded-2xl border border-border overflow-hidden hover:border-accent/20 group">
          {n.image && <div className="h-32 overflow-hidden"><img src={n.image} alt="" className="w-full h-full object-cover" /></div>}
          <div className="p-4">
            <div className="flex items-center gap-2 mb-2"><span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded ${n.category==="match"?"bg-blue-500/20 text-blue-400":n.category==="transfer"?"bg-purple-500/20 text-purple-400":n.category==="injury"?"bg-red-500/20 text-red-400":"bg-slate-500/20 text-slate-400"}`}>{n.category}</span>{t && <span className="text-[10px] text-slate-300">{t.name}</span>}<span className="text-[9px] text-slate-400 ml-auto">{fd(n.publishedAt)}</span></div>
            <button onClick={() => nav("news-detail", n.id)} className="text-sm font-bold hover:text-accent text-left block">{n.title}</button>
            <p className="text-[11px] text-slate-300 mt-1.5 line-clamp-2">{n.content}</p>
            {p && <div className="mt-2 flex items-center gap-1.5 text-[10px] text-accent"><Avatar src={p.photo} name={p.name} size={16} /><span>{p.name}</span></div>}
            <div className="flex justify-end mt-2"><button onClick={async()=>{if(confirm("Delete?")){await apiDel(`/api/news/${n.id}`);setNews(prev=>prev.filter(x=>x.id!==n.id));}}} className="text-[9px] text-red-400 opacity-0 group-hover:opacity-100">Delete</button></div>
          </div>
        </div>;
      })}</div>}
    </div>
  );
}

function NewsDetail({ id, news, teams, players, nav, tm, pl: plFn }: { id: number; news: News[]; teams: Team[]; players: Player[]; nav: (p: string, id?: number) => void; tm: (id: number) => Team | undefined; pl: (id: number) => Player | undefined }) {
  const n = news.find(x => x.id === id);
  if (!n) return <Empty text="Article not found" />;
  const t = n.teamId ? tm(n.teamId) : undefined;
  const p = n.playerId ? plFn(n.playerId) : undefined;
  return (
    <div className="space-y-5 anim max-w-3xl mx-auto">
      <button onClick={() => nav("news")} className="text-[11px] text-slate-400 hover:text-accent">← Back to News</button>
      <div className="bg-card rounded-2xl border border-border overflow-hidden">
        {n.image && <div className="h-40 overflow-hidden"><img src={n.image} alt="" className="w-full h-full object-cover" /></div>}
        {t && !n.image && <div className="h-2" style={{ backgroundColor: t.primaryColor || "#22d37e" }} />}
        <div className="p-6">
          <div className="flex items-center gap-2 mb-3"><span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded ${n.category==="match"?"bg-blue-500/20 text-blue-400":n.category==="transfer"?"bg-purple-500/20 text-purple-400":"bg-slate-500/20 text-slate-400"}`}>{n.category}</span><span className="text-xs text-slate-400">{fd(n.publishedAt)}</span></div>
          <h1 className="text-xl font-black mb-3">{n.title}</h1>
          <div className="flex items-center gap-3 mb-4 pb-3 border-b border-border text-xs text-slate-300">
            {t && <span className="flex items-center gap-1.5"><TeamBadge t={t} size={16} />{t.name}</span>}
            {p && <button onClick={() => nav("player-detail", p.id)} className="flex items-center gap-1.5 text-accent hover:underline"><Avatar src={p.photo} name={p.name} size={18} />{p.name}</button>}
          </div>
          <div className="text-sm text-slate-200 leading-relaxed whitespace-pre-line">{n.content}</div>
        </div>
      </div>
    </div>
  );
}
