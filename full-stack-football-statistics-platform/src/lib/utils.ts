export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(" ");
}

export function getRatingColor(rating: number): string {
  if (rating >= 8) return "bg-emerald-500";
  if (rating >= 7) return "bg-green-500";
  if (rating >= 6) return "bg-yellow-500";
  if (rating >= 5) return "bg-orange-500";
  return "bg-red-500";
}

export function getRatingTextColor(rating: number): string {
  if (rating >= 8) return "text-emerald-500";
  if (rating >= 7) return "text-green-500";
  if (rating >= 6) return "text-yellow-500";
  if (rating >= 5) return "text-orange-500";
  return "text-red-500";
}

export function formatDate(date: Date | string): string {
  const d = new Date(date);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatTime(date: Date | string): string {
  const d = new Date(date);
  return d.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function positionAbbrev(pos: string): string {
  const map: Record<string, string> = {
    Goalkeeper: "GK",
    Defender: "DEF",
    Midfielder: "MID",
    Forward: "FWD",
    "Center Back": "CB",
    "Left Back": "LB",
    "Right Back": "RB",
    "Defensive Midfielder": "DM",
    "Central Midfielder": "CM",
    "Attacking Midfielder": "AM",
    "Left Wing": "LW",
    "Right Wing": "RW",
    Striker: "ST",
  };
  return map[pos] || pos.slice(0, 3).toUpperCase();
}
