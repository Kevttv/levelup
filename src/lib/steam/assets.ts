import type { SteamGame } from "./types";

const COMMUNITY_ASSETS_BASE =
  "https://media.steampowered.com/steamcommunity/public/images/apps";
const STORE_CDN_BASE = "https://cdn.cloudflare.steamstatic.com/steam/apps";
const STORE_SHARED_CDN_BASE =
  "https://shared.cloudflare.steamstatic.com/store_item_assets/steam/apps";
const STORE_SHARED_FASTLY_BASE =
  "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps";

export function getSteamCommunityIconUrl(game: SteamGame): string | null {
  if (!game.img_icon_url) {
    return null;
  }

  return `${COMMUNITY_ASSETS_BASE}/${game.appid}/${game.img_icon_url}.jpg`;
}

export function getSteamCommunityLogoUrl(game: SteamGame): string | null {
  if (!game.img_logo_url) {
    return null;
  }

  return `${COMMUNITY_ASSETS_BASE}/${game.appid}/${game.img_logo_url}.jpg`;
}

export function getSteamHeaderUrl(appId: number): string {
  return `${STORE_CDN_BASE}/${appId}/header.jpg`;
}

export function getSteamSharedHeaderUrl(appId: number): string {
  return `${STORE_SHARED_CDN_BASE}/${appId}/header.jpg`;
}

export function getSteamSharedFastlyHeaderUrl(appId: number): string {
  return `${STORE_SHARED_FASTLY_BASE}/${appId}/header.jpg`;
}

export function getSteamCapsuleUrl(appId: number): string {
  return `${STORE_CDN_BASE}/${appId}/capsule_616x353.jpg`;
}

export function getSteamSharedCapsuleUrl(appId: number): string {
  return `${STORE_SHARED_CDN_BASE}/${appId}/capsule_616x353.jpg`;
}

export function getSteamSharedFastlyCapsuleUrl(appId: number): string {
  return `${STORE_SHARED_FASTLY_BASE}/${appId}/capsule_616x353.jpg`;
}

export function getSteamLibraryCoverUrl(appId: number): string {
  return `${STORE_CDN_BASE}/${appId}/library_600x900_2x.jpg`;
}

export function getSteamSharedLibraryCoverUrl(appId: number): string {
  return `${STORE_SHARED_CDN_BASE}/${appId}/library_600x900_2x.jpg`;
}

export function getSteamSharedFastlyLibraryCoverUrl(appId: number): string {
  return `${STORE_SHARED_FASTLY_BASE}/${appId}/library_600x900_2x.jpg`;
}

export function getSteamSharedHeroUrl(appId: number): string {
  return `${STORE_SHARED_CDN_BASE}/${appId}/library_hero.jpg`;
}

export function getSteamSharedHero2xUrl(appId: number): string {
  return `${STORE_SHARED_CDN_BASE}/${appId}/library_hero_2x.jpg`;
}

export function getSteamStorePageUrl(appId: number): string {
  return `https://store.steampowered.com/app/${appId}`;
}

export function getSteamCoverCandidates(game: SteamGame): string[] {
  return [
    getSteamSharedLibraryCoverUrl(game.appid),
    getSteamSharedFastlyLibraryCoverUrl(game.appid),
    getSteamSharedCapsuleUrl(game.appid),
    getSteamSharedHeaderUrl(game.appid),
    getSteamLibraryCoverUrl(game.appid),
    getSteamCapsuleUrl(game.appid),
    getSteamHeaderUrl(game.appid),
  ];
}

export function getSteamModalCoverCandidates(game: SteamGame): string[] {
  return [
    getSteamSharedHero2xUrl(game.appid),
    getSteamSharedHeroUrl(game.appid),
    getSteamSharedCapsuleUrl(game.appid),
    getSteamSharedFastlyCapsuleUrl(game.appid),
    getSteamSharedHeaderUrl(game.appid),
    getSteamSharedFastlyHeaderUrl(game.appid),
    getSteamCapsuleUrl(game.appid),
    getSteamHeaderUrl(game.appid),
    getSteamSharedLibraryCoverUrl(game.appid),
    getSteamSharedFastlyLibraryCoverUrl(game.appid),
    getSteamLibraryCoverUrl(game.appid),
  ];
}
