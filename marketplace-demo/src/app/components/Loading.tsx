export function Loading({ label }: { label?: string }) {
  return (
    <div className="centerWrap">
      <div className="spinner" aria-label="loading" />
      <div className="muted" style={{ marginTop: 10 }}>
        {label ?? "Loading…"}
      </div>
    </div>
  );
}
