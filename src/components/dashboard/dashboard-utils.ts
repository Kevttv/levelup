import type { SteamGame, SteamPlayerSummary } from "@/lib/steam/types";

export type GameStatus = "playing" | "completed" | "backlog";

const personaStateLabel: Record<number, string> = {
  0: "Offline",
  1: "Online",
  2: "Busy",
  3: "Away",
  4: "Snooze",
  5: "Looking to trade",
  6: "Looking to play",
};

const genres = [
  "ACTION",
  "RPG",
  "SIM",
  "SHOOTER",
  "SURVIVAL",
  "ADVENTURE",
  "CO-OP",
  "RACING",
  "STRATEGY",
  "INDIE",
] as const;

export function formatHours(hours: number): string {
  return `${hours.toLocaleString("en-US", {
    maximumFractionDigits: 1,
    minimumFractionDigits: 0,
  })}h`;
}

export function formatHoursFromMinutes(minutes: number): string {
  return formatHours(Number((minutes / 60).toFixed(1)));
}

export function getPersonaLabel(profile: SteamPlayerSummary | null): string {
  if (!profile || typeof profile.personastate !== "number") {
    return "Unknown";
  }

  return personaStateLabel[profile.personastate] || "Unknown";
}

export function getVisibilityLabel(profile: SteamPlayerSummary | null): string {
  if (!profile) {
    return "Unknown";
  }

  if (profile.communityvisibilitystate === 3) {
    return "Public";
  }

  if (profile.communityvisibilitystate === 1) {
    return "Private";
  }

  return "Unknown";
}

export function getJoinedYear(timestamp?: number): string {
  if (!timestamp) {
    return "Unknown";
  }

  return new Date(timestamp * 1000).getUTCFullYear().toString();
}

export function classifyGameStatus(game: SteamGame): GameStatus {
  const recentMinutes = game.playtime_2weeks ?? 0;

  if (recentMinutes > 0) {
    return "playing";
  }

  if (game.playtime_forever <= 120) {
    return "backlog";
  }

  return "completed";
}

export function getStatusClass(status: GameStatus): string {
  if (status === "playing") {
    return "cb-playing";
  }

  if (status === "completed") {
    return "cb-done";
  }

  return "cb-backlog";
}

export function getStatusLabel(status: GameStatus): string {
  if (status === "playing") {
    return "JUGANDO";
  }

  if (status === "completed") {
    return "COMPLETO";
  }

  return "BACKLOG";
}

export function getEngagementPercent(game: SteamGame, totalHours: number): number {
  const gameHours = game.playtime_forever / 60;
  const recentHours = (game.playtime_2weeks ?? 0) / 60;

  if (totalHours <= 0) {
    return 0;
  }

  const share = (gameHours / totalHours) * 100;
  const activityBoost = Math.min(recentHours * 1.9, 20);

  return Math.min(100, Number((share + activityBoost).toFixed(1)));
}

export function getBarClass(value: number): "bf-hi" | "bf-mid" | "bf-lo" {
  if (value >= 70) {
    return "bf-hi";
  }

  if (value >= 30) {
    return "bf-mid";
  }

  return "bf-lo";
}

export function getGenreLabel(game: SteamGame): string {
  const seed = `${game.appid}-${game.name}`;
  let hash = 0;

  for (let index = 0; index < seed.length; index += 1) {
    hash = (hash << 5) - hash + seed.charCodeAt(index);
    hash |= 0;
  }

  const safeHash = Math.abs(hash);
  const index = safeHash % genres.length;
  return genres[index];
}
