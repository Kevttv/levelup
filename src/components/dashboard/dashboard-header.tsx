import Link from "next/link";

type DashboardSection = "dashboard" | "library" | "achievements";

type DashboardHeaderProps = {
  steamId?: string;
  activeSection?: DashboardSection;
};

export function DashboardHeader({
  steamId,
  activeSection,
}: DashboardHeaderProps): React.JSX.Element {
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
            <div className="live-badge" aria-label="Steam status online">
              <span className="live-dot" />
              ONLINE
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
