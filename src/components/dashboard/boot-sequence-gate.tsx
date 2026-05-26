"use client";

import { useEffect, useMemo, useState } from "react";

type BootSequenceGateProps = {
  children: React.ReactNode;
  stageLabel: string;
  subtitle: string;
  doneLabel: string;
  durationMs?: number;
  lines?: string[];
  sessionKey?: string;
};

const defaultSessionKey = "levelup:boot-seen";

function hasBootRun(sessionKey: string): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    return window.sessionStorage.getItem(sessionKey) === "1";
  } catch {
    return false;
  }
}

function markBootRun(sessionKey: string): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.sessionStorage.setItem(sessionKey, "1");
  } catch {
    // Ignore storage write failures (private mode / blocked storage).
  }
}

const defaultLines = [
  "Estableciendo conexion con Steam Web API",
  "Sincronizando identificacion del perfil",
  "Recopilando biblioteca y actividad reciente",
  "Procesando metricas del panel",
  "Preparando interfaz de reporte",
];

type BootStage = "loading" | "finishing" | "done";

export function BootSequenceGate({
  children,
  stageLabel,
  subtitle,
  doneLabel,
  durationMs = 3200,
  lines,
  sessionKey = defaultSessionKey,
}: BootSequenceGateProps): React.JSX.Element {
  const activeLines = useMemo(
    () => (lines && lines.length > 0 ? lines : defaultLines),
    [lines],
  );

  const [visibleLines, setVisibleLines] = useState(0);
  const [progress, setProgress] = useState(0);
  const [stage, setStage] = useState<BootStage>("loading");

  useEffect(() => {
    if (hasBootRun(sessionKey)) {
      const replayDurationMs = Math.max(780, Math.min(1200, Math.floor(durationMs * 0.32)));

      const replayLineTimer = window.setInterval(() => {
        setVisibleLines((current) => {
          if (current >= activeLines.length) {
            return current;
          }

          return current + 1;
        });
      }, 120);

      const replayProgressTimer = window.setInterval(() => {
        setProgress((current) => {
          const stepped = current + (Math.random() * 7 + 5);
          return Math.min(96, stepped);
        });
      }, 70);

      const replayFinishTimer = window.setTimeout(() => {
        setVisibleLines(activeLines.length);
        setProgress(100);
        setStage("finishing");
      }, replayDurationMs);

      const replayCloseTimer = window.setTimeout(() => {
        setStage("done");
      }, replayDurationMs + 380);

      return () => {
        window.clearInterval(replayLineTimer);
        window.clearInterval(replayProgressTimer);
        window.clearTimeout(replayFinishTimer);
        window.clearTimeout(replayCloseTimer);
      };
    }

    const lineStepMs = Math.max(250, Math.floor(durationMs / (activeLines.length + 2)));
    const startedAt = Date.now();

    const lineTimer = window.setInterval(() => {
      setVisibleLines((current) => {
        if (current >= activeLines.length) {
          return current;
        }

        return current + 1;
      });
    }, lineStepMs);

    const progressTimer = window.setInterval(() => {
      setProgress((current) => {
        const elapsed = Date.now() - startedAt;
        const elapsedTarget = Math.min(96, (elapsed / durationMs) * 100);
        const stepped = current + (Math.random() * 4 + 1.5);
        return Math.min(99, Math.max(elapsedTarget, stepped));
      });
    }, 95);

    const finishTimer = window.setTimeout(() => {
      setVisibleLines(activeLines.length);
      setProgress(100);
      setStage("finishing");
    }, durationMs);

    const closeTimer = window.setTimeout(() => {
      setStage("done");
      markBootRun(sessionKey);
    }, durationMs + 520);

    return () => {
      window.clearInterval(lineTimer);
      window.clearInterval(progressTimer);
      window.clearTimeout(finishTimer);
      window.clearTimeout(closeTimer);
    };
  }, [activeLines, durationMs, sessionKey]);

  return (
    <>
      {children}

      {stage !== "done" && (
        <div className={`boot-gate ${stage === "finishing" ? "hide" : ""}`}>
          <div className="boot-grid" />

          <h1 className="boot-logo">
            <span className="l1">LEVEL</span>
            <span className="l2">UP</span>
          </h1>

          <div className="boot-term">
            {activeLines.slice(0, visibleLines).map((line) => (
              <p className="boot-line done" key={line}>
                <span className="prefix">[SYS]</span>
                <span>{line}</span>
                <span className="ok">OK</span>
              </p>
            ))}
          </div>

          <div className="boot-bar-wrap">
            <div className="boot-bar-label">
              <span>{stageLabel}</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <div className="boot-bar-track">
              <div
                className="boot-bar-fill boot-bar-fill-manual"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="boot-sub">{subtitle}</p>
          </div>

          <p className="boot-access">
            {doneLabel} <span className="blink">|</span>
          </p>
        </div>
      )}
    </>
  );
}
