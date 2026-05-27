import Link from "next/link";

import type { SteamDashboardData } from "@/lib/steam/types";

import { DashboardFooter } from "./dashboard-footer";
import { DashboardHeader } from "./dashboard-header";
import { DashboardShell } from "./dashboard-shell";
import { getPersonaLabel } from "./dashboard-utils";
import { LibrarySection } from "./library-section";
import { StatusAlert } from "./status-alert";

type SteamLibraryPageProps = {
  dashboardData: SteamDashboardData;
};

export function SteamLibraryPage({ dashboardData }: SteamLibraryPageProps): React.JSX.Element {
  const playingNow = dashboardData.ownedGames.filter(
    (game) => (game.playtime_2weeks ?? 0) > 0,
  ).length;

  return (
    <DashboardShell>
      <DashboardHeader
        steamId={dashboardData.steamId}
        activeSection="library"
        liveStatusLabel={getPersonaLabel(dashboardData.profile)}
      />

      <div className="wrap">
        {!dashboardData.keyConfigured && (
          <StatusAlert
            title="[ CONFIGURACION REQUERIDA ]"
            message="Define STEAM_API_KEY en .env.local y reinicia el servidor para cargar la biblioteca completa."
          />
        )}

        {dashboardData.error && dashboardData.keyConfigured && (
          <StatusAlert title="[ DISPONIBILIDAD DE DATOS ]" message={dashboardData.error} />
        )}

        <section className="reveal delay-2 lib-page-intro">
          <div className="sec-div">
            <span className="sec-div-label">{"// BIBLIOTECA EXTENDIDA"}</span>
            <div className="sec-div-line" />
            <span className="sec-div-count">VISTA ANALITICA</span>
          </div>

          <div className="lib-kpis">
            <article className="lib-kpi">
              <span>JUEGOS</span>
              <strong>{dashboardData.totals.libraryCount}</strong>
            </article>
            <article className="lib-kpi">
              <span>ACTIVOS 2W</span>
              <strong>{playingNow}</strong>
            </article>
            <article className="lib-kpi">
              <span>HORAS TOTALES</span>
              <strong>{dashboardData.totals.totalHours}h</strong>
            </article>
          </div>

          <p className="lib-page-copy">
            Seleccione un juego para abrir una ficha completa con metricas, estado y
            contexto operativo.
          </p>
        </section>

        <LibrarySection
          games={dashboardData.ownedGames}
          totalHours={dashboardData.totals.totalHours}
          enableDetailsModal
        />

        <div className="filters reveal delay-3 page-links-row">
          <Link className="fbtn active" href={`/u/${dashboardData.steamId}`}>
            DASHBOARD
          </Link>
          <Link className="fbtn pu active" href={`/u/${dashboardData.steamId}/achievements`}>
            LOGROS
          </Link>
        </div>
      </div>

      <DashboardFooter />
    </DashboardShell>
  );
}
