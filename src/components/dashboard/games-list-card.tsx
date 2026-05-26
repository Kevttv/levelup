import type { SteamGame } from "@/lib/steam/types";

import { formatHoursFromMinutes } from "./dashboard-utils";

type GamesListCardProps = {
  title: string;
  subtitle: string;
  variant: "pk" | "cy";
  rankPrefix: string;
  valueMode: "total" | "recent";
  games: SteamGame[];
};

export function GamesListCard({
  title,
  subtitle,
  variant,
  rankPrefix,
  valueMode,
  games,
}: GamesListCardProps): React.JSX.Element {
  return (
    <article className="lcard reveal delay-2">
      <header className="lcard-hdr">
        <h2 className={`lcard-title ${variant}`}>{title}</h2>
        <span className="lcard-sub">{subtitle}</span>
      </header>

      {games.length === 0 ? (
        <p className="muted px-4 py-5 text-sm">No data available for this section.</p>
      ) : (
        games.map((game, index) => {
          const value =
            valueMode === "recent"
              ? formatHoursFromMinutes(game.playtime_2weeks ?? 0)
              : formatHoursFromMinutes(game.playtime_forever);

          return (
            <div className="lrow" key={game.appid}>
              <span className="lrow-rank">
                {rankPrefix === "number"
                  ? String(index + 1).padStart(2, "0")
                  : rankPrefix}
              </span>
              <p className="lrow-name">{game.name}</p>
              <p className={`lrow-val ${variant}`}>{value.toUpperCase()}</p>
            </div>
          );
        })
      )}
    </article>
  );
}
