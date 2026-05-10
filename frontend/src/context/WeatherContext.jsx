import { createContext, useContext, Component } from "react";
import { useWeather } from "../hooks/useWeather";

const WeatherContext = createContext(null);

// Safe default so pages never crash when context is null
const EMPTY_WEATHER = {
  currentWeather: null, oneCallData: null, hourlyData: [], dailyData: [],
  uvi: null, aqiData: null, forecast: null, temperaturePrediction: null,
  historicalData: [], trendsData: null, trackedCities: [], cityStats: null,
  selectedCity: null, loading: false, panelLoading: false, refreshing: false,
  error: null, lastUpdated: null,
  clearError: () => {}, loadCities: () => {}, searchCity: async () => null,
  selectCity: async () => {}, removeCityData: async () => {},
  refreshDays: async () => {}, refreshCurrentCity: async () => {},
};

export function WeatherProvider({ children }) {
  let weather = EMPTY_WEATHER;
  try {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    weather = useWeather();
  } catch (e) {
    console.error("WeatherProvider init error:", e);
  }
  return (
    <WeatherContext.Provider value={weather}>
      {children}
    </WeatherContext.Provider>
  );
}

export function useWeatherContext() {
  const ctx = useContext(WeatherContext);
  return ctx ?? EMPTY_WEATHER;
}

// Page-level error boundary — catches render crashes in individual pages
export class PageErrorBoundary extends Component {
  constructor(props) { super(props); this.state = { hasError: false, error: null }; }
  static getDerivedStateFromError(error) { return { hasError: true, error }; }
  componentDidCatch(error, info) { console.error("Page render error:", error, info); }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          padding: "40px", textAlign: "center", color: "#64748b",
          background: "rgba(239,68,68,0.06)", borderRadius: "12px",
          margin: "24px", border: "1px solid rgba(239,68,68,0.2)"
        }}>
          <div style={{ fontSize: "32px", marginBottom: "12px" }}>⚠️</div>
          <h3 style={{ color: "#fca5a5", marginBottom: "8px" }}>Page Render Error</h3>
          <p style={{ fontSize: "13px", marginBottom: "16px" }}>{this.state.error?.message}</p>
          <button
            onClick={() => { this.setState({ hasError: false, error: null }); window.location.reload(); }}
            style={{
              background: "rgba(255,153,51,0.15)", border: "1px solid rgba(255,153,51,0.3)",
              color: "#ff9933", padding: "8px 20px", borderRadius: "8px", cursor: "pointer"
            }}
          >Reload Page</button>
        </div>
      );
    }
    return this.props.children;
  }
}
