import Link from "next/link";

type DashboardSection = "dashboard" | "library" | "achievements";

type LiveStatusTone = "online" | "busy" | "away" | "offline" | "unknown";

type DashboardHeaderProps = {
  steamId?: string;
  activeSection?: DashboardSection;
  liveStatusLabel?: string;
};

function resolveLiveStatusTone(statusLabel: string): LiveStatusTone {
  const normalizedLabel = statusLabel.trim().toLowerCase();

  if (
    normalizedLabel === "online" ||
    normalizedLabel === "looking to trade" ||
    normalizedLabel === "looking to play"
  ) {
    return "online";
  }

  if (normalizedLabel === "busy") {
    return "busy";
  }

  if (normalizedLabel === "away" || normalizedLabel === "snooze") {
    return "away";
  }

  if (normalizedLabel === "offline") {
    return "offline";
  }

  return "unknown";
}

export function DashboardHeader({
  steamId,
  activeSection,
  liveStatusLabel,
}: DashboardHeaderProps): React.JSX.Element {
  const resolvedStatusLabel = liveStatusLabel?.trim() ? liveStatusLabel : "Unknown";
  const liveStatusTone = resolveLiveStatusTone(resolvedStatusLabel);

  return (
    <header className="dash-header reveal delay-1">
      <div className="wrap">
        <div className="hdr">
          <div className="logo-wrap">
            <span className="logo-main">LEVELUP</span>
            <span className="badge-alpha">PRE-ALPHA</span>
            <span className="logo-sep">{"//"}</span>
            <span className="logo-sub">STEAM DASHBOARD</span>
          </div>

          <div className="hdr-right">
            {steamId && (
              <nav className="hdr-nav" aria-label="Dashboard sections">
                <Link
                  className={`hdr-link hdr-nav-link ${
                    activeSection === "dashboard" ? "active" : ""
                  }`}
                  href={`/u/${steamId}`}
                >
                  DASHBOARD
                </Link>
                <Link
                  className={`hdr-link hdr-nav-link ${
                    activeSection === "library" ? "active" : ""
                  }`}
                  href={`/u/${steamId}/library`}
                >
                  BIBLIOTECA
                </Link>
                <Link
                  className={`hdr-link hdr-nav-link ${
                    activeSection === "achievements" ? "active" : ""
                  }`}
                  href={`/u/${steamId}/achievements`}
                >
                  LOGROS
                </Link>
              </nav>
            )}
            <div
              className={`live-badge status-${liveStatusTone}`}
              aria-label={`Steam status ${resolvedStatusLabel.toLowerCase()}`}
            >
              <span className="live-dot" />
              {resolvedStatusLabel.toUpperCase()}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
