"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";

import {
  getSteamCoverCandidates,
  getSteamModalCoverCandidates,
  getSteamStorePageUrl,
} from "@/lib/steam/assets";
import type { SteamGame } from "@/lib/steam/types";

import { GameCoverImage } from "./game-cover-image";
import {
  classifyGameStatus,
  formatHoursFromMinutes,
  getBarClass,
  getEngagementPercent,
  getGenreLabel,
  getStatusClass,
  getStatusLabel,
  type GameStatus,
} from "./dashboard-utils";

type FilterKey = "all" | GameStatus;
type SortKey = "hours" | "name" | "engagement";

type LibrarySectionProps = {
  games: SteamGame[];
  totalHours: number;
  enableDetailsModal?: boolean;
};

type EnrichedGame = {
  game: SteamGame;
  status: GameStatus;
  engagement: number;
  genre: string;
  artColor: string;
};

type SteamGameDetails = {
  appId: number;
  description?: string;
  developers: string[];
  publishers: string[];
  genres: string[];
  releaseDate?: string;
};

const artPalette = [
  "#1a0030",
  "#001525",
  "#1a0800",
  "#0a001a",
  "#001018",
  "#120500",
  "#1a0400",
  "#001a06",
];

const filterButtons: Array<{ key: FilterKey; label: string; variant?: "cy" | "pu" }> = [
  { key: "all", label: "TODOS" },
  { key: "playing", label: "JUGANDO", variant: "cy" },
  { key: "completed", label: "COMPLETOS" },
  { key: "backlog", label: "BACKLOG", variant: "pu" },
];

function getArtColor(appid: number): string {
  return artPalette[appid % artPalette.length];
}

function getModalNarrative(game: EnrichedGame): string {
  if ((game.game.playtime_2weeks ?? 0) > 120) {
    return "Actividad significativa en las ultimas dos semanas. Recomendado para seguimiento prioritario.";
  }

  if (game.status === "completed") {
    return "Registro de uso consolidado con ciclo principal completado.";
  }

  if (game.status === "backlog") {
    return "Titulo con baja dedicacion relativa dentro de la biblioteca actual.";
  }

  return "Uso estable y contribucion relevante dentro de la distribucion total de horas.";
}

export function LibrarySection({
  games,
  totalHours,
  enableDetailsModal = false,
}: LibrarySectionProps): React.JSX.Element {
  const [filter, setFilter] = useState<FilterKey>("all");
  const [sort, setSort] = useState<SortKey>("hours");
  const [query, setQuery] = useState("");
  const [selectedGame, setSelectedGame] = useState<EnrichedGame | null>(null);
  const [details, setDetails] = useState<SteamGameDetails | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState<string | null>(null);

  const closeDetailsModal = useCallback((): void => {
    setSelectedGame(null);
    setDetails(null);
    setDetailsLoading(false);
    setDetailsError(null);
  }, []);

  const openDetailsModal = useCallback((game: EnrichedGame): void => {
    setSelectedGame(game);
    setDetails(null);
    setDetailsError(null);
    setDetailsLoading(true);
  }, []);

  useEffect(() => {
    if (!selectedGame) {
      return undefined;
    }

    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        closeDetailsModal();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [selectedGame, closeDetailsModal]);

  useEffect(() => {
    if (!selectedGame) {
      return undefined;
    }

    const selectedGameAppId = selectedGame.game.appid;
    const abortController = new AbortController();

    async function loadGameDetails(): Promise<void> {
      try {
        const response = await fetch(
          `/api/steam/game-details?appId=${selectedGameAppId}`,
          {
            signal: abortController.signal,
          },
        );

        if (!response.ok) {
          throw new Error("Steam details request failed");
        }

        const payload = (await response.json()) as SteamGameDetails;

        if (!abortController.signal.aborted) {
          setDetails(payload);
        }
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          return;
        }

        if (!abortController.signal.aborted) {
          setDetailsError("No fue posible cargar la descripcion del juego en este momento.");
        }
      } finally {
        if (!abortController.signal.aborted) {
          setDetailsLoading(false);
        }
      }
    }

    void loadGameDetails();

    return () => {
      abortController.abort();
    };
  }, [selectedGame]);

  useEffect(() => {
    if (!selectedGame) {
      return undefined;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [selectedGame]);

  const enrichedGames = useMemo<EnrichedGame[]>(
    () =>
      games.map((game) => ({
        game,
        status: classifyGameStatus(game),
        engagement: getEngagementPercent(game, totalHours),
        genre: getGenreLabel(game),
        artColor: getArtColor(game.appid),
      })),
    [games, totalHours],
  );

  const visibleGames = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    let next = enrichedGames;

    if (filter !== "all") {
      next = next.filter((item) => item.status === filter);
    }

    if (normalizedQuery) {
      next = next.filter((item) =>
        item.game.name.toLowerCase().includes(normalizedQuery),
      );
    }

    const sorted = [...next].sort((left, right) => {
      if (sort === "name") {
        return left.game.name.localeCompare(right.game.name);
      }

      if (sort === "engagement") {
        return right.engagement - left.engagement;
      }

      return right.game.playtime_forever - left.game.playtime_forever;
    });

    return sorted;
  }, [enrichedGames, filter, query, sort]);

  const selectedGameLibraryShare =
    selectedGame && totalHours > 0
      ? Number((((selectedGame.game.playtime_forever / 60) / totalHours) * 100).toFixed(1))
      : 0;

  const detailsMetadata = details
    ? [
        details.releaseDate ? `LANZAMIENTO // ${details.releaseDate}` : null,
        details.developers.length > 0
          ? `DEV // ${details.developers.slice(0, 2).join(" · ")}`
          : null,
        details.publishers.length > 0
          ? `PUB // ${details.publishers.slice(0, 2).join(" · ")}`
          : null,
        details.genres.length > 0 ? `GENERO // ${details.genres.slice(0, 2).join(" · ")}` : null,
      ].filter((item): item is string => Boolean(item))
    : [];

  const detailsDescriptionText = detailsLoading
    ? "Cargando descripcion oficial de Steam..."
    : detailsError
      ? detailsError
      : details?.description || "Steam no proporciona descripcion para este titulo.";

  const detailsDescriptionClassName = detailsLoading
    ? "lib-modal-desc-state lib-modal-desc-loading"
    : detailsError
      ? "lib-modal-desc-error"
      : details?.description
        ? "lib-modal-desc-text"
        : "lib-modal-desc-state";

  const detailsMetadataDisplay = detailsLoading
    ? ["LANZAMIENTO // ...", "DEV // ...", "PUB // ..."]
    : detailsMetadata;

  const modalNode =
    enableDetailsModal && selectedGame ? (
      <div
        className="lib-modal-backdrop"
        onClick={closeDetailsModal}
        role="presentation"
      >
        <article
          className="lib-modal panel"
          role="dialog"
          aria-modal="true"
          aria-labelledby="library-modal-title"
          onClick={(event) => event.stopPropagation()}
        >
          <header className="lib-modal-head">
            <div>
              <p className="lib-modal-tag">FICHA DEL JUEGO</p>
              <h2 id="library-modal-title" className="lib-modal-title">
                {selectedGame.game.name}
              </h2>
            </div>

            <button
              type="button"
              className="lib-modal-close"
              onClick={closeDetailsModal}
              aria-label="Cerrar ficha"
            >
              X
            </button>
          </header>

          <div className="lib-modal-body">
            <div className="lib-modal-cover">
              <GameCoverImage
                alt={`${selectedGame.game.name} cover`}
                sources={getSteamModalCoverCandidates(selectedGame.game)}
              />
            </div>

            <div className="lib-modal-content">
              <div className="lib-kpis lib-kpis-modal">
                <article className="lib-kpi">
                  <span>HORAS</span>
                  <strong>{formatHoursFromMinutes(selectedGame.game.playtime_forever)}</strong>
                </article>
                <article className="lib-kpi">
                  <span>2 SEM.</span>
                  <strong>{formatHoursFromMinutes(selectedGame.game.playtime_2weeks ?? 0)}</strong>
                </article>
                <article className="lib-kpi">
                  <span>ESTADO</span>
                  <strong>{getStatusLabel(selectedGame.status)}</strong>
                </article>
                <article className="lib-kpi">
                  <span>GENERO</span>
                  <strong>{selectedGame.genre}</strong>
                </article>
              </div>

              <div className="bar-lbl">
                <span>PESO EN BIBLIOTECA</span>
                <span>{selectedGameLibraryShare.toFixed(1)}%</span>
              </div>
              <div className="bar-track">
                <div
                  className={`bar-fill ${getBarClass(selectedGameLibraryShare)}`}
                  style={{ width: `${Math.max(selectedGameLibraryShare, 2)}%` }}
                />
              </div>

              <div className="bar-lbl">
                <span>ENGAGEMENT</span>
                <span>{selectedGame.engagement.toFixed(1)}%</span>
              </div>
              <div className="bar-track">
                <div
                  className={`bar-fill ${getBarClass(selectedGame.engagement)}`}
                  style={{ width: `${Math.max(selectedGame.engagement, 2)}%` }}
                />
              </div>

              <section className="lib-modal-desc" aria-label="Descripcion del juego">
                <p className="lib-modal-desc-title">DESCRIPCION</p>

                <div className="lib-modal-desc-body">
                  <p className={detailsDescriptionClassName}>{detailsDescriptionText}</p>
                </div>

                <div className="lib-modal-meta">
                  {detailsMetadataDisplay.map((item) => (
                    <span
                      className={`lib-modal-chip ${detailsLoading ? "placeholder" : ""}`}
                      key={item}
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </section>

              <p className="lib-modal-copy">{getModalNarrative(selectedGame)}</p>

              <div className="lib-modal-actions">
                <a
                  className="fbtn cy active"
                  href={getSteamStorePageUrl(selectedGame.game.appid)}
                  target="_blank"
                  rel="noreferrer"
                >
                  VER EN STEAM
                </a>
                <button type="button" className="fbtn" onClick={closeDetailsModal}>
                  CERRAR
                </button>
              </div>
            </div>
          </div>
        </article>
      </div>
    ) : null;

  return (
    <section className="reveal delay-2">
      <div className="sec-div">
        <span className="sec-div-label">{"// BIBLIOTECA"}</span>
        <div className="sec-div-line" />
        <span className="sec-div-count">{visibleGames.length} JUEGOS</span>
      </div>

      <div className="filters">
        {filterButtons.map((button) => (
          <button
            key={button.key}
            type="button"
            className={`fbtn ${button.variant ?? ""} ${
              filter === button.key ? "active" : ""
            }`}
            onClick={() => setFilter(button.key)}
          >
            {button.label}
          </button>
        ))}

        <select
          className="s-sel"
          value={sort}
          onChange={(event) => setSort(event.target.value as SortKey)}
        >
          <option value="hours">SORT: HORAS</option>
          <option value="name">SORT: NOMBRE</option>
          <option value="engagement">SORT: ENGAGEMENT</option>
        </select>

        <input
          className="s-inp"
          type="text"
          placeholder="> BUSCAR_"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>

      <div className="game-grid">
        {visibleGames.length === 0 && <div className="empty">&gt; SIN RESULTADOS_</div>}

        {visibleGames.map((enrichedGame) => {
          const { game, status, engagement, genre, artColor } = enrichedGame;

          const content = (
            <>
              <div className="cart-art">
                <div className="cart-art-bg" style={{ background: artColor }} />
                <GameCoverImage
                  alt={`${game.name} cover`}
                  sources={getSteamCoverCandidates(game)}
                />
                <div className="cart-art-ov" />
                <div className="cart-art-lines" />
                <span className="cart-genre">{genre}</span>
                <div className={`cart-badge ${getStatusClass(status)}`}>
                  {getStatusLabel(status)}
                </div>
              </div>

              <div className="cart-body">
                <p className="cart-name">{game.name}</p>
                <div className="cart-meta">
                  <span className="h">{formatHoursFromMinutes(game.playtime_forever)}</span>
                  <span>2W {formatHoursFromMinutes(game.playtime_2weeks ?? 0)}</span>
                </div>

                <div className="bar-lbl">
                  <span>ENGAGEMENT</span>
                  <span>{engagement.toFixed(1)}%</span>
                </div>
                <div className="bar-track">
                  <div
                    className={`bar-fill ${getBarClass(engagement)}`}
                    style={{ width: `${Math.max(engagement, 2)}%` }}
                  />
                </div>
              </div>
            </>
          );

          if (enableDetailsModal) {
            return (
              <button
                key={game.appid}
                type="button"
                className="gcard gcard-btn"
                onClick={() => openDetailsModal(enrichedGame)}
              >
                {content}
              </button>
            );
          }

          return (
            <a
              key={game.appid}
              className="gcard"
              href={getSteamStorePageUrl(game.appid)}
              target="_blank"
              rel="noreferrer"
            >
              {content}
            </a>
          );
        })}
      </div>

      {modalNode && typeof document !== "undefined" && createPortal(modalNode, document.body)}
    </section>
  );
}
