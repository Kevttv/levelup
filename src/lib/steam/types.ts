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
  gameextrainfo?: string;
  gameid?: string;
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
  sampledGames: number;
  summaries: SteamGameAchievementSummary[];
  error?: string;
}

export interface SteamDashboardData {
  keyConfigured: boolean;
  steamId: string;
  profile: SteamPlayerSummary | null;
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