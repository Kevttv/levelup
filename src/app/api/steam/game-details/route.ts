import { NextRequest, NextResponse } from "next/server";

type SteamAppDetailsEntry = {
  success: boolean;
  data?: {
    short_description?: string;
    detailed_description?: string;
    developers?: string[];
    publishers?: string[];
    genres?: Array<{
      id?: string;
      description?: string;
    }>;
    release_date?: {
      date?: string;
      coming_soon?: boolean;
    };
  };
};

type SteamAppDetailsResponse = Record<string, SteamAppDetailsEntry>;

type GameDetailsPayload = {
  appId: number;
  description?: string;
  developers: string[];
  publishers: string[];
  genres: string[];
  releaseDate?: string;
};

const STEAM_APP_DETAILS_ENDPOINT = "https://store.steampowered.com/api/appdetails";

function decodeHtmlEntities(value: string): string {
  return value
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function sanitizeText(value?: string): string | undefined {
  if (!value) {
    return undefined;
  }

  const withoutHtml = value.replace(/<[^>]*>/g, " ");
  const normalized = withoutHtml.replace(/\s+/g, " ").trim();

  if (!normalized) {
    return undefined;
  }

  return decodeHtmlEntities(normalized);
}

function normalizeList(values?: string[]): string[] {
  if (!values || values.length === 0) {
    return [];
  }

  return values.map((item) => item.trim()).filter((item) => item.length > 0);
}

function toPayload(appId: number, entry: SteamAppDetailsEntry): GameDetailsPayload {
  const details = entry.data;
  const description =
    sanitizeText(details?.short_description) ?? sanitizeText(details?.detailed_description);

  return {
    appId,
    description,
    developers: normalizeList(details?.developers),
    publishers: normalizeList(details?.publishers),
    genres:
      details?.genres
        ?.map((genre) => genre.description?.trim())
        .filter((genre): genre is string => Boolean(genre)) ?? [],
    releaseDate: details?.release_date?.date?.trim() || undefined,
  };
}

export async function GET(request: NextRequest): Promise<NextResponse> {
  const appIdValue = request.nextUrl.searchParams.get("appId");
  const appId = Number(appIdValue);

  if (!appIdValue || !Number.isInteger(appId) || appId <= 0) {
    return NextResponse.json({ error: "Invalid appId query parameter." }, { status: 400 });
  }

  const endpoint = new URL(STEAM_APP_DETAILS_ENDPOINT);
  endpoint.searchParams.set("appids", String(appId));
  endpoint.searchParams.set("l", "spanish");
  endpoint.searchParams.set("cc", "CO");

  try {
    const response = await fetch(endpoint.toString(), {
      next: { revalidate: 86400 },
      headers: {
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: "Steam Store API unavailable." },
        { status: 502 },
      );
    }

    const body = (await response.json()) as SteamAppDetailsResponse;
    const entry = body[String(appId)];

    if (!entry?.success || !entry.data) {
      return NextResponse.json(
        { error: "No store details available for this app." },
        { status: 404 },
      );
    }

    return NextResponse.json(toPayload(appId, entry), {
      status: 200,
      headers: {
        "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to fetch Steam game details." },
      { status: 502 },
    );
  }
}
