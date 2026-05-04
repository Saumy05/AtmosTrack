export default function LoadingSpinner() {
  return (
    <div className="skeleton-wrap">
      <div className="skeleton-hero" />
      <div className="skeleton-row">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="skeleton-card" />
        ))}
      </div>
      <div className="skeleton-bottom">
        <div className="skeleton-chart" />
        <div className="skeleton-chart" />
      </div>
    </div>
  );
}
