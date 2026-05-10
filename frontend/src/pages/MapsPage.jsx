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

function LeafletMap({ selectedCity, trackedCities, onSelectCity }) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersRef = useRef([]);
  const [mapReady, setMapReady] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const initMap = async () => {
      try {
        // Dynamically import leaflet
        const L = (await import("leaflet")).default;
        await import("leaflet/dist/leaflet.css");

        if (!mapRef.current || mapInstanceRef.current || !isMounted) return;

        // Fix default marker icons
        delete L.Icon.Default.prototype._getIconUrl;
        L.Icon.Default.mergeOptions({
          iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
          iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
          shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
        });

        const map = L.map(mapRef.current, {
          center: [22.5, 82],
          zoom: 5,
          zoomControl: true,
          attributionControl: true,
        });

        // Dark tile layer
        L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
          attribution: '© OpenStreetMap contributors, © CARTO',
          maxZoom: 19,
        }).addTo(map);

        mapInstanceRef.current = map;
        setMapReady(true);

        // Add city markers
        INDIA_CITIES_MAP.forEach((city) => {
          const isSelected = selectedCity?.toLowerCase() === city.name.toLowerCase();

          const markerHtml = `
            <div style="
              width: ${isSelected ? 16 : 12}px;
              height: ${isSelected ? 16 : 12}px;
              background: ${isSelected ? "#ff9933" : "#38bdf8"};
              border: 2px solid ${isSelected ? "#fff" : "rgba(56,189,248,0.5)"};
              border-radius: 50%;
              box-shadow: 0 0 ${isSelected ? 16 : 8}px ${isSelected ? "#ff993380" : "#38bdf840"};
              cursor: pointer;
              transition: all 0.2s;
            "></div>
          `;

          const icon = L.divIcon({
            html: markerHtml,
            className: "",
            iconSize: [isSelected ? 16 : 12, isSelected ? 16 : 12],
            iconAnchor: [isSelected ? 8 : 6, isSelected ? 8 : 6],
          });

          const marker = L.marker([city.lat, city.lon], { icon })
            .addTo(map)
            .bindPopup(`
              <div style="background:#0f172a;color:#e2e8f0;border-radius:8px;padding:10px;min-width:140px;">
                <div style="font-weight:700;font-size:14px;color:#ff9933;">📍 ${city.name}</div>
                <div style="font-size:12px;color:#94a3b8;margin-top:4px;">Region: ${city.region} India</div>
                <div style="font-size:11px;color:#64748b;margin-top:2px;">Lat: ${city.lat.toFixed(2)}, Lon: ${city.lon.toFixed(2)}</div>
              </div>
            `, {
              className: "at-map-popup",
            });

          marker.on("click", () => {
            if (onSelectCity) onSelectCity(city.name);
          });

          markersRef.current.push(marker);
        });

      } catch (err) {
        console.error("Map init error:", err);
      }
    };

    initMap();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  return (
    <div className="at-leaflet-container">
      <div ref={mapRef} style={{ width: "100%", height: "100%", borderRadius: "12px" }} />
      {!mapReady && (
        <div className="at-map-loading">
          <div className="at-map-loading-spinner" />
          <span>Loading Geospatial Observatory…</span>
        </div>
      )}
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
            Interactive India atmospheric atlas · Click any city marker to load weather data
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
          {["cities", "aqi", "temperature"].map((layer) => (
            <button
              key={layer}
              className={`at-layer-chip ${activeLayer === layer ? "at-layer-active" : ""}`}
              onClick={() => setActiveLayer(layer)}
            >
              {layer === "cities" ? "🏙️ Cities" : layer === "aqi" ? "🌫️ AQI" : "🌡️ Temperature"}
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
