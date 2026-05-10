import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { useWeatherContext } from "../context/WeatherContext";
import { useTheme } from "../context/ThemeContext";
import { FileText, Download, Printer, Calendar, CheckCircle2, Clock } from "lucide-react";

function getAQILabel(aqi) {
  const labels = { 1: "Good", 2: "Fair", 3: "Moderate", 4: "Poor", 5: "Very Poor" };
  return labels[aqi] || "Unknown";
}

function ReportCard({ title, icon, content, onDownload, timestamp }) {
  const [downloaded, setDownloaded] = useState(false);

  const handleDownload = async () => {
    if (onDownload) {
      await onDownload();
      setDownloaded(true);
      setTimeout(() => setDownloaded(false), 3000);
    }
  };

  return (
    <motion.div
      className="at-report-card"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="at-report-card-header">
        <div className="at-report-card-title">
          <span className="at-report-card-icon">{icon}</span>
          {title}
        </div>
        <button
          className={`at-report-download-btn ${downloaded ? "at-report-downloaded" : ""}`}
          onClick={handleDownload}
        >
          {downloaded ? <><CheckCircle2 size={13} /> Downloaded</> : <><Download size={13} /> Export PDF</>}
        </button>
      </div>
      <div className="at-report-card-content">{content}</div>
      <div className="at-report-card-footer">
        <Clock size={11} />
        <span>Generated: {timestamp}</span>
      </div>
    </motion.div>
  );
}

export default function ReportsPage() {
  const {
    currentWeather, aqiData, forecast, selectedCity,
    trendsData, cityStats, loading
  } = useWeatherContext();
  const { isLightMode } = useTheme();

  const reportRef = useRef(null);
  const timestamp = new Date().toLocaleString("en-IN", {
    day: "2-digit", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit", hour12: true
  });

  const downloadPDF = async (elementId, filename) => {
    try {
      const { default: jsPDF } = await import("jspdf");
      const { default: html2canvas } = await import("html2canvas");

      const element = document.getElementById(elementId);
      if (!element) return;

      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: isLightMode ? "#ffffff" : "#0f172a",
        logging: false,
      });

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({ orientation: "p", unit: "mm", format: "a4" });
      
      // Official Header
      pdf.setFillColor(15, 23, 42); // Navy Blue
      pdf.rect(0, 0, 210, 40, "F");
      
      try {
        pdf.addImage("/logo.png", "PNG", 10, 10, 50, 20);
      } catch (e) {
        pdf.setTextColor(255, 255, 255);
        pdf.setFontSize(24);
        pdf.text("AtmosTrack", 15, 25);
      }

      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(10);
      pdf.text("ATMOSPHERIC INTELLIGENCE REPORT", 140, 15);
      pdf.text(`GEN_ID: AT-${Math.random().toString(36).substr(2, 9).toUpperCase()}`, 140, 22);
      pdf.text(`STAMP: ${new Date().toISOString()}`, 140, 29);

      // Main Content
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, "PNG", 0, 45, pdfWidth, pdfHeight);

      // Watermark
      pdf.setTextColor(200, 200, 200);
      pdf.setFontSize(40);
      pdf.saveGraphicsState();
      pdf.setGState(new pdf.GState({ opacity: 0.1 }));
      pdf.text("RESEARCH GRADE", 40, 150, { angle: 45 });
      pdf.restoreGraphicsState();

      pdf.save(filename);
    } catch (err) {
      console.error("PDF export error:", err);
    }
  };

  const atmosphericSummaryContent = (
    <div id="report-atmospheric" className="at-report-content-block">
      <div className="at-report-city-header">
        <h2>📍 {selectedCity || "—"} — Atmospheric Intelligence Summary</h2>
        <p>Comprehensive atmospheric analysis report · AtmosTrack AI Platform</p>
      </div>
      <div className="at-report-metrics-grid">
        {[
          { label: "Temperature", value: `${currentWeather?.temperature?.toFixed(1) || "—"}°C`, icon: "🌡️" },
          { label: "Feels Like", value: `${currentWeather?.feels_like?.toFixed(1) || "—"}°C`, icon: "🤔" },
          { label: "Humidity", value: `${currentWeather?.humidity || "—"}%`, icon: "💧" },
          { label: "Wind Speed", value: `${((currentWeather?.wind_speed || 0) * 3.6).toFixed(0)} km/h`, icon: "💨" },
          { label: "Pressure", value: `${currentWeather?.pressure || "—"} hPa`, icon: "🌀" },
          { label: "Visibility", value: `${((currentWeather?.visibility || 10000) / 1000).toFixed(1)} km`, icon: "👁️" },
        ].map((m) => (
          <div key={m.label} className="at-report-metric">
            <span className="at-report-metric-icon">{m.icon}</span>
            <span className="at-report-metric-label">{m.label}</span>
            <span className="at-report-metric-value">{m.value}</span>
          </div>
        ))}
      </div>
      <div className="at-report-condition">
        <strong>Condition:</strong> {currentWeather?.weather_condition} — {currentWeather?.weather_description}
      </div>
    </div>
  );

  const aqiReportContent = (
    <div id="report-aqi" className="at-report-content-block">
      <div className="at-report-city-header">
        <h2>🌫️ Air Quality Intelligence Report — {selectedCity}</h2>
      </div>
      <div className="at-report-aqi-main">
        <div className="at-report-aqi-score" style={{
          color: aqiData?.aqi >= 4 ? "#ef4444" : aqiData?.aqi === 3 ? "#f97316" : "#22c55e"
        }}>
          {aqiData?.aqi || "—"}
          <span className="at-report-aqi-label">{getAQILabel(aqiData?.aqi)}</span>
        </div>
        <div className="at-report-aqi-details">
          {[
            { label: "PM2.5", value: `${aqiData?.pm2_5 || "—"} μg/m³` },
            { label: "PM10", value: `${aqiData?.pm10 || "—"} μg/m³` },
            { label: "CO", value: `${aqiData?.co || "—"} μg/m³` },
            { label: "NO2", value: `${aqiData?.no2 || "—"} μg/m³` },
            { label: "O3", value: `${aqiData?.o3 || "—"} μg/m³` },
          ].map((d) => (
            <div key={d.label} className="at-report-aqi-detail-row">
              <span>{d.label}</span>
              <span>{d.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const forecastReportContent = (
    <div id="report-forecast" className="at-report-content-block">
      <div className="at-report-city-header">
        <h2>📅 5-Day Forecast Report — {selectedCity}</h2>
      </div>
      <div className="at-report-forecast-list">
        {(forecast?.items || (Array.isArray(forecast) ? forecast : [])).slice(0, 5).map((item, i) => (
          <div key={i} className="at-report-forecast-item">
            <span className="at-report-forecast-date">
              {item.datetime ? new Date(item.datetime).toLocaleDateString("en-IN", { weekday: "short", month: "short", day: "numeric" }) : `Day ${i + 1}`}
            </span>
            <span className="at-report-forecast-condition">{item.weather_condition || "—"}</span>
            <span className="at-report-forecast-temp">{item.temperature?.toFixed(1) || "—"}°C</span>
            <span className="at-report-forecast-humidity">💧 {item.humidity || "—"}%</span>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="at-page at-reports-page">
      <div className="at-page-header">
        <div>
          <h1 className="at-page-title">
            <FileText size={22} className="at-title-icon" />
            Reports Center
          </h1>
          <p className="at-page-subtitle">
            AI-generated atmospheric intelligence reports · PDF export · Research documentation
          </p>
        </div>
        <div className="at-page-header-badge">
          <Calendar size={14} /> {timestamp}
        </div>
      </div>

      {!selectedCity && !loading ? (
        <div className="at-empty-state">
          <FileText size={48} className="at-empty-icon" />
          <h3>Select a City to Generate Reports</h3>
          <p>Navigate to the Dashboard and select a city to generate downloadable atmospheric intelligence reports.</p>
        </div>
      ) : (
        <div className="at-reports-grid">
          <ReportCard
            title="Atmospheric Intelligence Summary"
            icon="🌤️"
            content={atmosphericSummaryContent}
            onDownload={() => downloadPDF("report-atmospheric", `AtmosTrack_${selectedCity}_Atmospheric_${Date.now()}.pdf`)}
            timestamp={timestamp}
          />
          <ReportCard
            title="Air Quality Intelligence Report"
            icon="🌫️"
            content={aqiReportContent}
            onDownload={() => downloadPDF("report-aqi", `AtmosTrack_${selectedCity}_AQI_${Date.now()}.pdf`)}
            timestamp={timestamp}
          />
          <ReportCard
            title="5-Day Forecast Analysis"
            icon="📅"
            content={forecastReportContent}
            onDownload={() => downloadPDF("report-forecast", `AtmosTrack_${selectedCity}_Forecast_${Date.now()}.pdf`)}
            timestamp={timestamp}
          />
        </div>
      )}
    </div>
  );
}
