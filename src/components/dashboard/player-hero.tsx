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

export function PlayerHero({ dashboardData }: PlayerHeroProps): React.JSX.Element {
  const profile = dashboardData.profile;
  const personaLabel = getPersonaLabel(profile);
  const visibilityLabel = getVisibilityLabel(profile);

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
