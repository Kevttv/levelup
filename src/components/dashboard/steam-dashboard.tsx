import Link from "next/link";

import type { SteamDashboardData } from "@/lib/steam/types";

import { DashboardFooter } from "./dashboard-footer";
import { DashboardHeader } from "./dashboard-header";
import { DashboardShell } from "./dashboard-shell";
import { getPersonaLabel } from "./dashboard-utils";
import { GamesListCard } from "./games-list-card";
import { PlayerHero } from "./player-hero";
import { StatusAlert } from "./status-alert";

type SteamDashboardProps = {
  dashboardData: SteamDashboardData;
};

const TEN_HOURS_IN_MINUTES = 10 * 60;

export function SteamDashboard({ dashboardData }: SteamDashboardProps): React.JSX.Element {
  const topGames = dashboardData.topGames.slice(0, 6);
  const recentGames = dashboardData.recentGames.slice(0, 6);
  const plusTenHourGames = [...dashboardData.ownedGames]
    .filter((game) => game.playtime_forever >= TEN_HOURS_IN_MINUTES)
    .sort((left, right) => right.playtime_forever - left.playtime_forever)
    .slice(0, 10);

  return (
    <DashboardShell>
      <DashboardHeader
        steamId={dashboardData.steamId}
        activeSection="dashboard"
        liveStatusLabel={getPersonaLabel(dashboardData.profile)}
      />

      <div className="wrap">
        {!dashboardData.keyConfigured && (
          <StatusAlert
            title="[ CONFIGURACION REQUERIDA ]"
            message="Define STEAM_API_KEY en .env.local y reinicia el servidor para habilitar la carga de perfil, portadas y metricas."
          />
        )}

        {dashboardData.error && dashboardData.keyConfigured && (
          <StatusAlert
            title="[ DISPONIBILIDAD DE DATOS ]"
            message={dashboardData.error}
          />
        )}

        <PlayerHero dashboardData={dashboardData} />

        <div className="two-col">
          <GamesListCard
            title="TOP GAMES"
            subtitle="BY HOURS"
            variant="pk"
            rankPrefix="number"
            valueMode="total"
            games={topGames}
          />

          <GamesListCard
            title="RECIENTES"
            subtitle="LAST 2 WEEKS"
            variant="cy"
            rankPrefix="↻"
            valueMode="recent"
            games={recentGames}
          />
        </div>

        <section className="dash-bottom reveal delay-3">
          <div className="sec-div">
            <span className="sec-div-label">{"// RESUMEN +10H"}</span>
            <div className="sec-div-line" />
            <span className="sec-div-count">SELECCION PRIORITARIA</span>
          </div>

          <GamesListCard
            title="JUEGOS +10H"
            subtitle="TRACCION ACUMULADA"
            variant="cy"
            rankPrefix="number"
            valueMode="total"
            games={plusTenHourGames}
          />

          <div className="filters page-links-row dash-cta-links">
            <Link className="fbtn cy active" href={`/u/${dashboardData.steamId}/library`}>
              ABRIR BIBLIOTECA
            </Link>
            <Link
              className="fbtn pu active"
              href={`/u/${dashboardData.steamId}/achievements`}
            >
              REVISAR LOGROS
            </Link>
          </div>
        </section>

      </div>

      <DashboardFooter />
    </DashboardShell>
  );
}
