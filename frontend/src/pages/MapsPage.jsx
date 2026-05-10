import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { useWeatherContext } from "../context/WeatherContext";
import { Map as MapIcon, Layers, ZoomIn, Info } from "lucide-react";

// City data with coordinates for the map
const INDIA_CITIES_MAP = [
  { name: "Delhi", lat: 28.6139, lon: 77.2090, region: "North" },
  { name: "Mumbai", lat: 19.0760, lon: 72.8777, region: "West" },
  { name: "Bangalore", lat: 12.9716, lon: 77.5946, region: "South" },
  { name: "Chennai", lat: 13.0827, lon: 80.2707, region: "South" },
  { name: "Kolkata", lat: 22.5726, lon: 88.3639, region: "East" },
  { name: "Hyderabad", lat: 17.3850, lon: 78.4867, region: "South" },
  { name: "Pune", lat: 18.5204, lon: 73.8567, region: "West" },
  { name: "Ahmedabad", lat: 23.0225, lon: 72.5714, region: "West" },
  { name: "Jaipur", lat: 26.9124, lon: 75.7873, region: "North" },
  { name: "Lucknow", lat: 26.8467, lon: 80.9462, region: "North" },
  { name: "Chandigarh", lat: 30.7333, lon: 76.7794, region: "North" },
  { name: "Bhopal", lat: 23.2599, lon: 77.4126, region: "Central" },
  { name: "Kochi", lat: 9.9312, lon: 76.2673, region: "South" },
  { name: "Surat", lat: 21.1702, lon: 72.8311, region: "West" },
  { name: "Nagpur", lat: 21.1458, lon: 79.0882, region: "Central" },
  { name: "Patna", lat: 25.5941, lon: 85.1376, region: "East" },
  { name: "Bhubaneswar", lat: 20.2961, lon: 85.8245, region: "East" },
  { name: "Guwahati", lat: 26.1445, lon: 91.7362, region: "Northeast" },
  { name: "Visakhapatnam", lat: 17.6868, lon: 83.2185, region: "South" },
  { name: "Amritsar", lat: 31.6340, lon: 74.8723, region: "North" },
];

function LeafletMap({ selectedCity, activeLayer, onSelectCity }) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const layerRef = useRef(null);
  const [mapReady, setMapReady] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const initMap = async () => {
      try {
        const L = (await import("leaflet")).default;
        await import("leaflet/dist/leaflet.css");
        if (!mapRef.current || mapInstanceRef.current || !isMounted) return;

        const map = L.map(mapRef.current, {
          center: [22.5, 82],
          zoom: 5,
          zoomControl: false,
        });

        L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
          attribution: '© CARTO',
          maxZoom: 19,
        }).addTo(map);

        mapInstanceRef.current = map;
        setMapReady(true);

        // Add markers
        INDIA_CITIES_MAP.forEach((city) => {
          const marker = L.circleMarker([city.lat, city.lon], {
            radius: 6,
            fillColor: "#38bdf8",
            color: "#fff",
            weight: 1,
            opacity: 1,
            fillOpacity: 0.8
          }).addTo(map);
          marker.on("click", () => onSelectCity(city.name));
        });

      } catch (err) { console.error(err); }
    };
    initMap();
    return () => { isMounted = false; };
  }, []);

  useEffect(() => {
    if (!mapInstanceRef.current || !mapReady) return;
    const map = mapInstanceRef.current;
    const apiKey = import.meta.env.VITE_OPENWEATHERMAP_API_KEY;

    // Use the global L or the one from the closure
    import("leaflet").then((L) => {
      if (layerRef.current) map.removeLayer(layerRef.current);

      if (activeLayer !== "cities") {
        const layerName = activeLayer === "aqi" ? "precipitation_new" : activeLayer === "wind" ? "wind_new" : "temp_new";
        layerRef.current = L.tileLayer(`https://tile.openweathermap.org/map/${layerName}/{z}/{x}/{y}.png?appid=${apiKey}`, {
          opacity: 0.7,
          attribution: '© OpenWeatherMap'
        }).addTo(map);
      }
    });
  }, [activeLayer, mapReady]);

  return (
    <div className="at-leaflet-container h-full w-full relative">
      <div ref={mapRef} className="h-full w-full rounded-2xl overflow-hidden" />
      {!mapReady && <div className="absolute inset-0 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm z-50">Loading Atlas...</div>}
    </div>
  );
}

export default function MapsPage() {
  const { trackedCities, currentWeather, selectedCity, selectCity } = useWeatherContext();
  const [activeLayer, setActiveLayer] = useState("cities");

  const handleCitySelect = (cityName) => {
    selectCity(cityName, 7);
  };

  return (
    <div className="at-page at-maps-page">
      <div className="at-page-header">
        <div>
          <h1 className="at-page-title">
            <MapIcon size={22} className="at-title-icon" />
            Geospatial Observatory
          </h1>
          <p className="at-page-subtitle">
            Interactive India atmospheric atlas · Real-time layer visualization
          </p>
        </div>
        <div className="at-page-header-badge" style={{ "--badge-color": "#22c55e" }}>
          <MapIcon size={14} /> Live Atlas
        </div>
      </div>

      {/* Map Controls */}
      <div className="at-map-controls">
        <div className="at-map-layer-group">
          <Layers size={13} />
          <span>Layers:</span>
          {["cities", "aqi", "temperature", "wind"].map((layer) => (
            <button
              key={layer}
              className={`at-layer-chip ${activeLayer === layer ? "at-layer-active" : ""}`}
              onClick={() => setActiveLayer(layer)}
            >
              {layer === "cities" ? "🏙️ Cities" : layer === "aqi" ? "🌧️ Precipitation" : layer === "wind" ? "💨 Wind" : "🌡️ Temp"}
            </button>
          ))}
        </div>

        <div className="at-map-info">
          <Info size={13} />
          <span>{INDIA_CITIES_MAP.length} cities mapped · Click markers to load data</span>
        </div>
      </div>

      {/* Selected City Panel */}
      {selectedCity && currentWeather && (
        <motion.div
          className="at-map-city-panel"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <div className="at-map-city-name">📍 {selectedCity}</div>
          <div className="at-map-city-stats">
            <span>🌡️ {currentWeather.temperature?.toFixed(1)}°C</span>
            <span>💧 {currentWeather.humidity}%</span>
            <span>💨 {((currentWeather.wind_speed || 0) * 3.6).toFixed(0)} km/h</span>
            <span className="at-map-city-condition">{currentWeather.weather_condition}</span>
          </div>
        </motion.div>
      )}

      {/* Map Container */}
      <div className="at-map-wrap">
        <LeafletMap
          selectedCity={selectedCity}
          trackedCities={trackedCities}
          onSelectCity={handleCitySelect}
        />
      </div>

      {/* City Grid Below Map */}
      <div className="at-map-city-legend">
        <div className="at-section-label">📍 Mapped Indian Cities</div>
        <div className="at-map-city-grid">
          {INDIA_CITIES_MAP.map((city) => (
            <button
              key={city.name}
              className={`at-map-city-chip ${selectedCity?.toLowerCase() === city.name.toLowerCase() ? "at-map-city-active" : ""}`}
              onClick={() => handleCitySelect(city.name)}
            >
              {city.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
