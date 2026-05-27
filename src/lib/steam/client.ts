import { cache } from "react";

import type {
  SteamAchievement,
  SteamBanSummary,
  SteamAchievementsData,
  SteamDashboardData,
  SteamGame,
  SteamGameAchievementSummary,
  SteamPlayerSummary,
} from "./types";

export const DEFAULT_STEAM_ID =
  process.env.LEVELUP_DEFAULT_STEAM_ID?.trim() || "76561199143014439";

const STEAM_API_BASE_URL = "https://api.steampowered.com";
const ACHIEVEMENTS_GAME_SAMPLE_LIMIT = 18;
const RECENT_UNLOCK_WINDOW_DAYS = 45;

class SteamConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SteamConfigurationError";
  }
}

class SteamRequestError extends Error {
  status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "SteamRequestError";
    this.status = status;
  }
}

type SteamRequestParams = Record<string, string | number | boolean>;

type PlayerSummariesResponse = {
  response: {
    players: SteamPlayerSummary[];
  };
};

type OwnedGamesResponse = {
  response?: {
    game_count?: number;
    games?: SteamGame[];
  };
};

type RecentlyPlayedGamesResponse = {
  response?: {
    total_count?: number;
    games?: SteamGame[];
  };
};

type SteamLevelResponse = {
  response?: {
    player_level?: number;
  };
};

type PlayerBansResponse = {
  players?: Array<{
    CommunityBanned?: boolean;
    NumberOfVACBans?: number;
    NumberOfGameBans?: number;
    DaysSinceLastBan?: number;
    EconomyBan?: string;
  }>;
};

type PlayerAchievementsResponse = {
  playerstats?: {
    steamID?: string;
    gameName?: string;
    achievements?: SteamAchievement[];
  };
};

type GameSchemaAchievement = {
  name: string;
  displayName?: string;
  description?: string;
  icon?: string;
  icongray?: string;
  hidden?: number;
};

type GameSchemaResponse = {
  game?: {
    availableGameStats?: {
      achievements?: GameSchemaAchievement[];
    };
  };
};

function toHours(minutes: number): number {
  return Number((minutes / 60).toFixed(1));
}

function getSteamApiKey(): string {
  return process.env.STEAM_API_KEY?.trim() || "";
}

function normalizeAchievementName(value?: string): string {
  return value?.trim().toLowerCase() || "";
}

function createEmptyDashboard(
  steamId: string,
  keyConfigured: boolean,
  error?: string,
): SteamDashboardData {
  return {
    keyConfigured,
    steamId,
    profile: null,
    accountSnapshot: {},
    ownedGames: [],
    topGames: [],
    recentGames: [],
    totals: {
      libraryCount: 0,
      totalHours: 0,
      recentHours: 0,
    },
    error,
  };
}

async function steamRequest<TResponse>(
  path: string,
  params: SteamRequestParams,
  revalidate: number,
): Promise<TResponse> {
  const key = getSteamApiKey();

  if (!key) {
    throw new SteamConfigurationError(
      "Missing STEAM_API_KEY. Add it to .env.local to load Steam data.",
    );
  }

  const url = new URL(`${STEAM_API_BASE_URL}/${path}`);
  url.searchParams.set("key", key);

  for (const [param, value] of Object.entries(params)) {
    url.searchParams.set(param, String(value));
  }

  const response = await fetch(url.toString(), {
    next: { revalidate },
  });

  if (!response.ok) {
    throw new SteamRequestError(
      `Steam API request failed with status ${response.status}.`,
      response.status,
    );
  }

  return (await response.json()) as TResponse;
}

async function steamRequestOrNull<TResponse>(
  path: string,
  params: SteamRequestParams,
  revalidate: number,
): Promise<TResponse | null> {
  try {
    return await steamRequest<TResponse>(path, params, revalidate);
  } catch {
    return null;
  }
}

const getPlayerSummary = cache(async (steamId: string): Promise<SteamPlayerSummary | null> => {
  const response = await steamRequest<PlayerSummariesResponse>(
    "ISteamUser/GetPlayerSummaries/v2",
    { steamids: steamId },
    300,
  );

  return response.response.players[0] ?? null;
});

const getOwnedGames = cache(async (steamId: string): Promise<SteamGame[]> => {
  const response = await steamRequest<OwnedGamesResponse>(
    "IPlayerService/GetOwnedGames/v0001",
    {
      steamid: steamId,
      include_appinfo: 1,
      include_played_free_games: 1,
      format: "json",
    },
    300,
  );

  return response.response?.games ?? [];
});

const getRecentlyPlayedGames = cache(async (steamId: string): Promise<SteamGame[]> => {
  const response = await steamRequest<RecentlyPlayedGamesResponse>(
    "IPlayerService/GetRecentlyPlayedGames/v0001",
    {
      steamid: steamId,
      count: 8,
      format: "json",
    },
    180,
  );

  return response.response?.games ?? [];
});

const getSteamLevel = cache(async (steamId: string): Promise<number | undefined> => {
  const response = await steamRequestOrNull<SteamLevelResponse>(
    "IPlayerService/GetSteamLevel/v1",
    {
      steamid: steamId,
    },
    600,
  );

  const level = response?.response?.player_level;
  return typeof level === "number" ? level : undefined;
});

const getPlayerBanSummary = cache(
  async (steamId: string): Promise<SteamBanSummary | undefined> => {
    const response = await steamRequestOrNull<PlayerBansResponse>(
      "ISteamUser/GetPlayerBans/v1",
      {
        steamids: steamId,
      },
      600,
    );

    const player = response?.players?.[0];

    if (!player) {
      return undefined;
    }

    return {
      communityBanned: Boolean(player.CommunityBanned),
      vacBans: player.NumberOfVACBans ?? 0,
      gameBans: player.NumberOfGameBans ?? 0,
      daysSinceLastBan: player.DaysSinceLastBan ?? 0,
      economyBan: player.EconomyBan ?? "none",
    };
  },
);

const getGameSchemaAchievements = cache(
  async (appId: number): Promise<Map<string, GameSchemaAchievement>> => {
    const response = await steamRequestOrNull<GameSchemaResponse>(
      "ISteamUserStats/GetSchemaForGame/v2",
      {
        appid: appId,
      },
      1800,
    );

    const achievements = response?.game?.availableGameStats?.achievements ?? [];

    return new Map(
      achievements.map((achievement) => [
        normalizeAchievementName(achievement.name),
        achievement,
      ]),
    );
  },
);

const getPlayerAchievements = cache(
  async (steamId: string, appId: number): Promise<SteamAchievement[]> => {
    const response = await steamRequestOrNull<PlayerAchievementsResponse>(
      "ISteamUserStats/GetPlayerAchievements/v0001",
      {
        steamid: steamId,
        appid: appId,
        l: "en",
      },
      600,
    );

    return response?.playerstats?.achievements ?? [];
  },
);

function enrichAchievement(
  achievement: SteamAchievement,
  schemaMap: Map<string, GameSchemaAchievement>,
): SteamAchievement {
  const schema = schemaMap.get(normalizeAchievementName(achievement.apiname));

  return {
    ...achievement,
    name: achievement.name || schema?.displayName || schema?.name || achievement.apiname,
    description: achievement.description || schema?.description,
    icon: achievement.icon || schema?.icon,
    icongray: achievement.icongray || schema?.icongray,
    hidden: achievement.hidden ?? schema?.hidden,
  };
}

function summarizeGameAchievements(
  game: SteamGame,
  achievements: SteamAchievement[],
): SteamGameAchievementSummary | null {
  if (achievements.length === 0) {
    return null;
  }

  const unlocked = achievements.filter((achievement) => achievement.achieved === 1);
  const total = achievements.length;
  const completionRate = Number(((unlocked.length / total) * 100).toFixed(1));
  const nowEpoch = Math.floor(Date.now() / 1000);
  const recentUnlockThreshold = nowEpoch - RECENT_UNLOCK_WINDOW_DAYS * 24 * 60 * 60;
  const recentUnlocks = unlocked.filter(
    (achievement) => achievement.unlocktime > recentUnlockThreshold,
  ).length;

  const lastUnlockTime = unlocked.reduce(
    (latest, achievement) => Math.max(latest, achievement.unlocktime || 0),
    0,
  );

  const latestUnlockedNames = unlocked
    .filter((achievement) => achievement.unlocktime > 0)
    .sort((left, right) => right.unlocktime - left.unlocktime)
    .slice(0, 3)
    .map((achievement) => achievement.name || achievement.apiname);

  return {
    game,
    total,
    unlocked: unlocked.length,
    completionRate,
    recentUnlocks,
    lastUnlockTime: lastUnlockTime > 0 ? lastUnlockTime : undefined,
    latestUnlockedNames,
  };
}

export const getSteamDashboardData = cache(
  async (steamId: string): Promise<SteamDashboardData> => {
    const normalizedSteamId = steamId.trim();
    const keyConfigured = getSteamApiKey().length > 0;

    if (!normalizedSteamId) {
      return createEmptyDashboard(
        steamId,
        keyConfigured,
        "Steam ID is required to load profile data.",
      );
    }

    if (!keyConfigured) {
      return createEmptyDashboard(
        normalizedSteamId,
        false,
        "Missing STEAM_API_KEY. Add it to .env.local and restart the dev server.",
      );
    }

    try {
      const [profile, ownedGames, recentGames, steamLevel, banSummary] = await Promise.all([
        getPlayerSummary(normalizedSteamId),
        getOwnedGames(normalizedSteamId),
        getRecentlyPlayedGames(normalizedSteamId),
        getSteamLevel(normalizedSteamId),
        getPlayerBanSummary(normalizedSteamId),
      ]);

      const topGames = [...ownedGames]
        .sort((left, right) => right.playtime_forever - left.playtime_forever)
        .slice(0, 8);

      const totalMinutes = ownedGames.reduce(
        (minutes, game) => minutes + game.playtime_forever,
        0,
      );
      const recentMinutes = recentGames.reduce(
        (minutes, game) => minutes + (game.playtime_2weeks ?? 0),
        0,
      );

      const notFoundError = !profile
        ? "No Steam profile found for this Steam ID."
        : undefined;

      return {
        keyConfigured: true,
        steamId: normalizedSteamId,
        profile,
        accountSnapshot: {
          steamLevel,
          lastLogoff: profile?.lastlogoff,
          realName: profile?.realname?.trim() || undefined,
          banSummary,
        },
        ownedGames,
        topGames,
        recentGames,
        totals: {
          libraryCount: ownedGames.length,
          totalHours: toHours(totalMinutes),
          recentHours: toHours(recentMinutes),
        },
        error: notFoundError,
      };
    } catch (error) {
      if (error instanceof SteamConfigurationError) {
        return createEmptyDashboard(normalizedSteamId, false, error.message);
      }

      return createEmptyDashboard(
        normalizedSteamId,
        true,
        "Steam request failed. Verify the API key and check if the profile is public.",
      );
    }
  },
);

export const getSteamAchievementsData = cache(
  async (steamId: string): Promise<SteamAchievementsData> => {
    const normalizedSteamId = steamId.trim();
    const keyConfigured = getSteamApiKey().length > 0;

    if (!normalizedSteamId) {
      return {
        keyConfigured,
        steamId,
        profile: null,
        sampledGames: 0,
        summaries: [],
        error: "Steam ID is required to load achievement data.",
      };
    }

    if (!keyConfigured) {
      return {
        keyConfigured: false,
        steamId: normalizedSteamId,
        profile: null,
        sampledGames: 0,
        summaries: [],
        error: "Missing STEAM_API_KEY. Add it to .env.local and restart the dev server.",
      };
    }

    try {
      const [profile, ownedGames] = await Promise.all([
        getPlayerSummary(normalizedSteamId),
        getOwnedGames(normalizedSteamId),
      ]);
      const candidateGames = [...ownedGames]
        .sort((left, right) => right.playtime_forever - left.playtime_forever)
        .filter((game) => game.playtime_forever > 0)
        .slice(0, ACHIEVEMENTS_GAME_SAMPLE_LIMIT);

      const summaries = (
        await Promise.all(
          candidateGames.map(async (game) => {
            const [playerAchievements, schemaMap] = await Promise.all([
              getPlayerAchievements(normalizedSteamId, game.appid),
              getGameSchemaAchievements(game.appid),
            ]);

            const resolvedAchievements = playerAchievements.map((achievement) =>
              enrichAchievement(achievement, schemaMap),
            );

            return summarizeGameAchievements(game, resolvedAchievements);
          }),
        )
      )
        .filter((summary): summary is SteamGameAchievementSummary => Boolean(summary))
        .sort((left, right) => {
          if (right.completionRate !== left.completionRate) {
            return right.completionRate - left.completionRate;
          }

          if (right.unlocked !== left.unlocked) {
            return right.unlocked - left.unlocked;
          }

          return right.game.playtime_forever - left.game.playtime_forever;
        });

      return {
        keyConfigured: true,
        steamId: normalizedSteamId,
        profile,
        sampledGames: candidateGames.length,
        summaries,
      };
    } catch {
      return {
        keyConfigured: true,
        steamId: normalizedSteamId,
        profile: null,
        sampledGames: 0,
        summaries: [],
        error:
          "Steam achievements are unavailable right now. Verify profile visibility and try again.",
      };
    }
  },
);
