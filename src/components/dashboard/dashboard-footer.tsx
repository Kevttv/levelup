export function DashboardFooter(): React.JSX.Element {
  return (
    <footer className="dash-footer reveal delay-3">
      <div className="wrap">
        <div className="footer-inner">
          <span>
            LEVELUP // v0.1 - <span style={{ color: "var(--pink)" }}>kevttv</span>
          </span>

          <div className="footer-links">
            <a href="https://steamcommunity.com/dev" target="_blank" rel="noreferrer">
              STEAM API DOCS
            </a>
            <a href="https://steamcommunity.com" target="_blank" rel="noreferrer">
              STEAM
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
