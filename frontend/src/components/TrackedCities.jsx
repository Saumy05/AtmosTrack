import { formatDateTime } from "../utils/helpers";
import { getIndianCityLabel } from "../utils/helpers";

export default function TrackedCities({
  cities,
  selectedCity,
  onSelect,
  onDelete,
}) {
  if (!cities.length) {
    return (
      <div className="tracked-empty">
        <p style={{ fontSize: "1.5rem", marginBottom: 6 }}>🗂️</p>
        <p>No cities tracked yet.</p>
        <p>Select a city from the browser above to begin.</p>
      </div>
    );
  }

  return (
    <div className="tracked-wrap">
      {cities.map((c) => {
        const active = selectedCity?.toLowerCase() === c.city.toLowerCase();
        return (
          <div
            key={c.city}
            className={`tracked-city ${active ? "active" : ""}`}
            onClick={() => onSelect(c.city)}
          >
            <div className="tracked-city-info">
              <div className="tracked-city-name">{getIndianCityLabel(c.city)}</div>
              <div className="tracked-city-meta">
                {c.record_count} snapshots · {formatDateTime(c.last_updated)}
              </div>
            </div>
            {active && onDelete && (
              <button
                className="tracked-delete"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(c.city);
                }}
                title="Delete all records for this city"
              >
                🗑️
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
