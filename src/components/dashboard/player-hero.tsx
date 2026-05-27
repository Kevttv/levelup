import Image from "next/image";

import type { SteamDashboardData } from "@/lib/steam/types";

import {
  formatHours,
  getJoinedYear,
  getPersonaLabel,
  getVisibilityLabel,
} from "./dashboard-utils";

type PlayerHeroProps = {
  dashboardData: SteamDashboardData;
};

function formatLastSeen(lastLogoff?: number): string {
  if (!lastLogoff) {
    return "Ultimo acceso no disponible";
  }

  return new Date(lastLogoff * 1000).toLocaleString("es-CO", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function PlayerHero({ dashboardData }: PlayerHeroProps): React.JSX.Element {
  const profile = dashboardData.profile;
  const personaLabel = getPersonaLabel(profile);
  const visibilityLabel = getVisibilityLabel(profile);
  const activeSessionGame = profile?.gameextrainfo?.trim();
  const steamLevel = dashboardData.accountSnapshot.steamLevel;
  const realName = dashboardData.accountSnapshot.realName;
  const banSummary = dashboardData.accountSnapshot.banSummary;

  const hasAnySanction =
    Boolean(banSummary?.communityBanned) ||
    (banSummary?.vacBans ?? 0) > 0 ||
    (banSummary?.gameBans ?? 0) > 0 ||
    (banSummary?.economyBan?.toLowerCase() || "none") !== "none";

  const securityHeadline = !banSummary
    ? "Sin visibilidad de sanciones"
    : hasAnySanction
      ? "Sanciones registradas"
      : "Sin sanciones registradas";

  const securityDetail = !banSummary
    ? "Steam no expone este dato para este perfil"
    : `VAC ${banSummary.vacBans} | GAME ${banSummary.gameBans} | ECON ${banSummary.economyBan.toUpperCase()}`;

  return (
    <section className="hero reveal delay-1">
      <article className="player-card">
        <div className="p-head">
          <div>
            <p className="p-tag">{"// PRIMARY PLAYER FEED"}</p>
            <h1 className="p-name">{profile?.personaname ?? "STEAM PROFILE"}</h1>
          </div>

          <div className="p-avatar">
            {profile?.avatarfull ? (
              <Image
                src={profile.avatarfull}
                alt={`${profile.personaname} avatar`}
                fill
                sizes="68px"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-xs uppercase text-slate-500">
                n/a
              </div>
            )}
          </div>
        </div>

        <div className="tags">
          <span className="tag c">STATUS // {personaLabel.toUpperCase()}</span>
          {profile?.loccountrycode && (
            <span className="tag a">COUNTRY // {profile.loccountrycode}</span>
          )}
          <span className="tag p">JOINED // {getJoinedYear(profile?.timecreated)}</span>
          <span className="tag">VISIBILITY // {visibilityLabel.toUpperCase()}</span>
        </div>

        <p className="p-id">SteamID {dashboardData.steamId}</p>
        {profile?.profileurl && (
          <a className="p-link" href={profile.profileurl} target="_blank" rel="noreferrer">
            ↗ VER PERFIL EN STEAM
          </a>
        )}

        <section className="p-ops" aria-label="Operational profile summary">
          <p className="p-ops-title">{"// SNAPSHOT OPERATIVO"}</p>

          <div className="p-ops-grid">
            <article className="p-ops-item">
              <span className="p-ops-label">EN SESION</span>
              <p className="p-ops-value">
                {activeSessionGame || "Sin sesion activa en este momento"}
              </p>
              <span className="p-ops-meta">
                Ult. acceso: {formatLastSeen(dashboardData.accountSnapshot.lastLogoff)}
              </span>
            </article>

            <article className="p-ops-item">
              <span className="p-ops-label">NIVEL DE CUENTA</span>
              <p className="p-ops-value">
                {steamLevel !== undefined ? `Nivel ${steamLevel}` : "Nivel no disponible"}
              </p>
              <span className="p-ops-meta">
                {realName ? `Nombre real: ${realName}` : "Nombre real no publico"}
              </span>
            </article>

            <article className="p-ops-item">
              <span className="p-ops-label">SEGURIDAD DE CUENTA</span>
              <p className="p-ops-value">{securityHeadline}</p>
              <span className="p-ops-meta">{securityDetail}</span>
            </article>
          </div>
        </section>
      </article>

      <aside className="qs-col">
        <article className="qs">
          <p className="qs-lbl">JUEGOS</p>
          <p className="qs-val cy">{dashboardData.totals.libraryCount}</p>
        </article>

        <article className="qs">
          <p className="qs-lbl">HORAS TOTALES</p>
          <p className="qs-val am">
            {dashboardData.totals.totalHours}
            <em>h</em>
          </p>
        </article>

        <article className="qs">
          <p className="qs-lbl">ULTIMAS 2 SEM.</p>
          <p className="qs-val pk">
            {dashboardData.totals.recentHours}
            <em>h</em>
          </p>
        </article>

        <article className="qs">
          <p className="qs-lbl">PROMEDIO/JUEGO</p>
          <p className="qs-val cy">
            {dashboardData.totals.libraryCount > 0
              ? formatHours(
                  Number(
                    (
                      dashboardData.totals.totalHours / dashboardData.totals.libraryCount
                    ).toFixed(1),
                  ),
                )
              : "0h"}
          </p>
        </article>
      </aside>
    </section>
  );
}
