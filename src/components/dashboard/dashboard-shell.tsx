type DashboardShellProps = {
  children: React.ReactNode;
};

export function DashboardShell({ children }: DashboardShellProps): React.JSX.Element {
  return (
    <div className="dashboard-shell">
      <div className="grid-bg" />
      <div className="grid-floor" />
      <div className="scanlines" />
      <div className="vignette" />
      <div className="dashboard-app">{children}</div>
    </div>
  );
}
