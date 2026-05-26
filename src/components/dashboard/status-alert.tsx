type StatusAlertProps = {
  title: string;
  message: string;
};

export function StatusAlert({ title, message }: StatusAlertProps): React.JSX.Element {
  return (
    <section className="status-alert">
      <h2 className="status-alert-title">{title}</h2>
      <p className="status-alert-text">{message}</p>
    </section>
  );
}
