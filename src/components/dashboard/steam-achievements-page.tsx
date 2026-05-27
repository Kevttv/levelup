import Link from "next/link";

import { getSteamCoverCandidates, getSteamStorePageUrl } from "@/lib/steam/assets";
import type { SteamAchievementsData } from "@/lib/steam/types";

import { DashboardFooter } from "./dashboard-footer";
import { DashboardHeader } from "./dashboard-header";
import { DashboardShell } from "./dashboard-shell";
import { formatHoursFromMinutes, getBarClass, getPersonaLabel } from "./dashboard-utils";
import { GameCoverImage } from "./game-cover-image";
import { StatusAlert } from "./status-alert";

type SteamAchievementsPageProps = {
  achievementsData: SteamAchievementsData;
};

function formatUnlockDate(unlockTime?: number): string {
  if (!unlockTime) {
    return "Sin registro disponible";
  }

  return new Date(unlockTime * 1000).toLocaleDateString("es-CO", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function SteamAchievementsPage({
  achievementsData,
}: SteamAchievementsPageProps): React.JSX.Element {
  const summaries = achievementsData.summaries.slice(0, 24);

  return (
    <DashboardShell>
      <DashboardHeader
        steamId={achievementsData.steamId}
        activeSection="achievements"
        liveStatusLabel={getPersonaLabel(achievementsData.profile)}
      />

      <div className="wrap">
        {!achievementsData.keyConfigured && (
          <StatusAlert
            title="[ CONFIGURACION REQUERIDA ]"
            message="Define STEAM_API_KEY en .env.local y reinicia el servidor para cargar el progreso de logros."
          />
        )}

        {achievementsData.error && achievementsData.keyConfigured && (
          <StatusAlert title="[ DISPONIBILIDAD DE DATOS ]" message={achievementsData.error} />
        )}

        <section className="reveal delay-2 ach-page-intro">
          <div className="sec-div">
            <span className="sec-div-label">{"// LOGROS"}</span>
            <div className="sec-div-line" />
            <span className="sec-div-count">AVANCE CONSOLIDADO</span>
          </div>

          <p className="ach-page-copy">
            Se presenta el progreso de logros en {summaries.length} juegos (muestra
            analizada: {achievementsData.sampledGames}).
          </p>
        </section>

        <section className="ach-grid reveal delay-3">
          {summaries.length === 0 && <div className="empty">&gt; SIN LOGROS DISPONIBLES_</div>}

          {summaries.map((summary) => (
            <article className="ach-card" key={summary.game.appid}>
              <div className="ach-cover">
                <GameCoverImage
                  alt={`${summary.game.name} cover`}
                  sources={getSteamCoverCandidates(summary.game)}
                />
                <div className="ach-cover-ov" />
                <p className="ach-rate">{summary.completionRate.toFixed(1)}%</p>
              </div>

              <div className="ach-body">
                <h2 className="ach-title">{summary.game.name}</h2>

                <div className="ach-meta">
                  <span>
                    {summary.unlocked}/{summary.total} desbloqueados
                  </span>
                  <span>{formatHoursFromMinutes(summary.game.playtime_forever)}</span>
                </div>

                <div className="bar-lbl">
                  <span>COMPLETADO</span>
                  <span>{summary.completionRate.toFixed(1)}%</span>
                </div>
                <div className="bar-track">
                  <div
                    className={`bar-fill ${getBarClass(summary.completionRate)}`}
                    style={{ width: `${Math.max(summary.completionRate, 2)}%` }}
                  />
                </div>

                <p className="ach-last">Ultimo desbloqueo: {formatUnlockDate(summary.lastUnlockTime)}</p>

                {summary.latestUnlockedNames.length > 0 ? (
                  <div className="ach-recent-list">
                    {summary.latestUnlockedNames.map((name) => (
                      <p className="ach-recent-item" key={`${summary.game.appid}-${name}`}>
                        - {name}
                      </p>
                    ))}
                  </div>
                ) : (
                  <p className="ach-last">No se registran desbloqueos recientes.</p>
                )}

                <div className="ach-actions">
                  <Link className="fbtn" href={`/u/${achievementsData.steamId}/library`}>
                    ABRIR BIBLIOTECA
                  </Link>
                  <a
                    className="fbtn cy active"
                    href={getSteamStorePageUrl(summary.game.appid)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    ABRIR EN STEAM
                  </a>
                </div>
              </div>
            </article>
          ))}
        </section>
      </div>

      <DashboardFooter />
    </DashboardShell>
  );
}
