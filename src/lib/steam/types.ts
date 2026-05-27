export interface SteamPlayerSummary {
  steamid: string;
  personaname: string;
  profileurl: string;
  avatar: string;
  avatarmedium: string;
  avatarfull: string;
  personastate: number;
  communityvisibilitystate?: number;
  loccountrycode?: string;
  realname?: string;
  timecreated?: number;
  lastlogoff?: number;
  gameextrainfo?: string;
  gameid?: string;
}

export interface SteamBanSummary {
  communityBanned: boolean;
  vacBans: number;
  gameBans: number;
  daysSinceLastBan: number;
  economyBan: string;
}

export interface SteamAccountSnapshot {
  steamLevel?: number;
  lastLogoff?: number;
  realName?: string;
  banSummary?: SteamBanSummary;
}

export interface SteamGame {
  appid: number;
  name: string;
  playtime_forever: number;
  playtime_2weeks?: number;
  img_icon_url?: string;
  img_logo_url?: string;
}

export interface SteamAchievement {
  apiname: string;
  achieved: number;
  unlocktime: number;
  name?: string;
  description?: string;
  icon?: string;
  icongray?: string;
  hidden?: number;
}

export interface SteamGameAchievementSummary {
  game: SteamGame;
  total: number;
  unlocked: number;
  completionRate: number;
  recentUnlocks: number;
  lastUnlockTime?: number;
  latestUnlockedNames: string[];
}

export interface SteamAchievementsData {
  keyConfigured: boolean;
  steamId: string;
  profile: SteamPlayerSummary | null;
  sampledGames: number;
  summaries: SteamGameAchievementSummary[];
  error?: string;
}

export interface SteamDashboardData {
  keyConfigured: boolean;
  steamId: string;
  profile: SteamPlayerSummary | null;
  accountSnapshot: SteamAccountSnapshot;
  ownedGames: SteamGame[];
  topGames: SteamGame[];
  recentGames: SteamGame[];
  totals: {
    libraryCount: number;
    totalHours: number;
    recentHours: number;
  };
  error?: string;
}