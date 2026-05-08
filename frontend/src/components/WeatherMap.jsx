import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { getIndianCityLabel } from "../utils/helpers";

// Fix for default marker icon in React-Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

// 🎨 Custom animated marker with glow effect
function AnimatedMarker({ city, isSelected, onSelect }) {
  const [showPulse, setShowPulse] = useState(!isSelected);

  useEffect(() => {
    const timer = setInterval(() => {
      setShowPulse((prev) => !prev);
    }, 2000);
    return () => clearInterval(timer);
  }, []);

  // Determine temperature color class
  const getTempColor = (temp) => {
    if (temp > 35) return "hot";
    if (temp > 25) return "warm";
    if (temp > 15) return "mild";
    return "cool";
  };

  const tempClass = getTempColor(city.temperature);

  // Create custom icon with animation
  const customIcon = L.divIcon({
    className: `custom-marker ${isSelected ? "selected" : ""} ${tempClass}`,
    html: `
      <div class="marker-wrapper" style="position: relative; width: 44px; height: 44px;">
        <div class="marker-temp-bubble ${tempClass}">${city.temperature}°</div>
        <div class="marker-main ${isSelected ? "selected" : ""} ${tempClass}">
          <div class="marker-glow"></div>
          <div class="marker-icon">
            ${city.weather_condition === "Clouds" ? "☁️" : 
              city.weather_condition === "Rain" ? "🌧️" : 
              city.weather_condition === "Clear" ? "☀️" : 
              city.weather_condition === "Thunderstorm" ? "⛈️" : "🌤️"}
          </div>
          ${city.weather_condition === "Rain" ? '<div class="rain-drops"><span></span><span></span></div>' : ""}
        </div>
        <div class="city-name-label">${city.city}</div>
      </div>
    `,
    iconSize: [44, 44],
    iconAnchor: [22, 44],
    popupAnchor: [0, -44],
  });

  return (
    <Marker
      position={[city.lat || 0, city.lon || 0]}
      icon={customIcon}
      eventHandlers={{
        click: () => onSelect(city),
      }}
    >
      <Popup closeButton={false} className="premium-popup">
        <div className="map-popup animated">
          <div className="popup-header">
            <strong className="popup-city">{city.city}</strong>
            <span className={`temp-badge ${tempClass}`}>{city.temperature}°C</span>
          </div>
          <div className="popup-body">
            <div className="popup-stat">
              <span>💧 Humidity</span>
              <strong>{city.humidity}%</strong>
            </div>
            <div className="popup-stat">
              <span>💨 Wind</span>
              <strong>{city.wind_speed} km/h</strong>
            </div>
            <div className="popup-ai-summary">
              ✨ {city.weather_condition} skies over {city.city}.
            </div>
          </div>
          <button className="popup-btn" onClick={() => onSelect(city)}>
            🚀 View AI Dashboard
          </button>
        </div>
      </Popup>
    </Marker>
  );
}

function ChangeView({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, zoom, { duration: 1.5 });
  }, [center, zoom, map]);
  return null;
}

export default function WeatherMap({ cities, selectedCity, onSelect, lightMode }) {
  const indiaCenter = [20.5937, 78.9629];
  const defaultZoom = 5;

  const center = selectedCity 
    ? [selectedCity.lat, selectedCity.lon] 
    : indiaCenter;
  
  const zoom = selectedCity ? 7 : defaultZoom;

  const tileUrl = lightMode 
    ? "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
    : "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png";

  return (
    <motion.div
      className="weather-map-container"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div className="map-overlay-title">Live Atmospheric Map</div>
      
      <MapContainer
        center={center}
        zoom={zoom}
        zoomControl={false}
        scrollWheelZoom={false}
        style={{
          height: "550px",
          width: "100%",
          background: lightMode ? "#f8fafc" : "#0f172a",
        }}
      >
        <TileLayer
          attribution='&copy; <a href="https://carto.com/attributions">CARTO</a>'
          url={tileUrl}
        />
        <ChangeView center={center} zoom={zoom} />
        
        {cities.map((city, idx) => (
          <AnimatedMarker
            key={city.city}
            city={city}
            isSelected={selectedCity?.city === city.city}
            onSelect={onSelect}
          />
        ))}
      </MapContainer>

      {/* Interactive Legend */}
      <div className="map-premium-legend">
        <div className="legend-row">
          <div className="legend-chip hot">Hot (&gt;35°)</div>
          <div className="legend-chip warm">Warm (25-35°)</div>
          <div className="legend-chip mild">Mild (15-25°)</div>
          <div className="legend-chip cool">Cool (&lt;15°)</div>
        </div>
      </div>
    </motion.div>
  );
}
