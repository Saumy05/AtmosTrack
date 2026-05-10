import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FlaskConical, Sparkles, AlertCircle, TrendingUp, Globe, RefreshCw, Download, History, ArrowUpRight, ArrowDownRight } from "lucide-react";

import { fetchAnalysis } from "../services/api";

// ── Seasonal norms for Indian cities (monthly avg temp °C) ─────────────────
const SEASONAL_NORMS = {
  North:     [14, 17, 23, 30, 36, 38, 34, 32, 30, 26, 19, 14],
  South:     [26, 28, 30, 32, 33, 29, 27, 27, 27, 27, 26, 25],
  West:      [22, 24, 27, 32, 35, 30, 28, 27, 28, 29, 26, 22],
  East:      [19, 22, 27, 31, 33, 32, 30, 30, 30, 28, 23, 19],
  Central:   [20, 23, 28, 33, 37, 33, 28, 27, 28, 28, 23, 19],
  Northeast: [15, 18, 23, 26, 27, 27, 28, 28, 27, 24, 19, 14],
};

function getCityRegion(city) {
  const CITY_REGIONS = {
    Delhi: "North", Jaipur: "North", Lucknow: "North", Chandigarh: "North",
    Amritsar: "North", Dehradun: "North", Shimla: "North", Srinagar: "North",
    Agra: "North", Varanasi: "North", Jodhpur: "North",
    Bangalore: "South", Chennai: "South", Hyderabad: "South", Kochi: "South",
    Thiruvananthapuram: "South", Coimbatore: "South", Visakhapatnam: "South",
    Mysore: "South", Madurai: "South", Mangalore: "South",
    Mumbai: "West", Pune: "West", Ahmedabad: "West", Surat: "West",
    Vadodara: "West", Nagpur: "West", Rajkot: "West", Nashik: "West", Panaji: "West",
    Kolkata: "East", Bhubaneswar: "East", Patna: "East", Ranchi: "East", Siliguri: "East",
    Bhopal: "Central", Indore: "Central", Raipur: "Central", Jabalpur: "Central",
    Guwahati: "Northeast", Shillong: "Northeast", Agartala: "Northeast",
    Imphal: "Northeast", Dibrugarh: "Northeast",
  };
  return CITY_REGIONS[city] || "North";
}

function detectAnomalies(city, currentWeather) {
  const anomalies = [];
  if (!currentWeather) return anomalies;

  const month = new Date().getMonth();
  const region = getCityRegion(city);
  const norms = SEASONAL_NORMS[region] || SEASONAL_NORMS.North;
  const expectedTemp = norms[month];

  const tempDelta = (currentWeather.temperature || 0) - expectedTemp;
  if (Math.abs(tempDelta) > 5) {
    anomalies.push({
      type: "temperature",
      severity: Math.abs(tempDelta) > 8 ? "high" : "medium",
      icon: "🌡️",
      label: tempDelta > 0 ? "Above-Normal Temperature" : "Below-Normal Temperature",
      description: `${city} is ${Math.abs(tempDelta).toFixed(1)}°C ${tempDelta > 0 ? "warmer" : "cooler"} than the seasonal norm (${expectedTemp}°C) for this month in the ${region} region.`,
    });
  }

  const humidity = currentWeather.humidity || 0;
  if (humidity > 90) {
    anomalies.push({
      type: "humidity",
      severity: "medium",
      icon: "💧",
      label: "Extreme Humidity Event",
      description: `Relative humidity at ${humidity}% is approaching saturation point.`,
    });
  }

  const wind = (currentWeather.wind_speed || 0) * 3.6;
  if (wind > 50) {
    anomalies.push({
      type: "wind",
      severity: "high",
      icon: "🌪️",
      label: "Severe Wind Event",
      description: `Wind speeds of ${wind.toFixed(0)} km/h have been recorded.`,
    });
  }

  if (anomalies.length === 0) {
    anomalies.push({
      type: "stable",
      severity: "info",
      icon: "✅",
      label: "Atmospheric Stability",
      description: `Conditions align with regional seasonal norms for ${city}.`,
    });
  }

  return anomalies;
}

function getSeasonInsights(month, region) {
  const seasons = {
    North: [
      { months: [11, 0, 1], season: "Winter", insights: ["Dense fog events likely", "Cold wave advisories", "Stubble burning impacts AQI"] },
      { months: [2, 3, 4], season: "Pre-Summer", insights: ["Rapid temp rise in April", "Dust storms possible", "High UV index"] },
      { months: [5, 6, 7, 8], season: "Monsoon", insights: ["Heavy July-August rain", "Flooding risk", "High humidity"] },
      { months: [9, 10], season: "Post-Monsoon", insights: ["Temperature gradient stabilizing", "Air quality shift"] },
    ],
  };
  const regionData = seasons[region] || seasons.North;
  const match = regionData.find(s => s.months.includes(month));
  return match || regionData[0];
}

const SEVERITY_STYLES = {
  high:   { bg: "rgba(239,68,68,0.1)",    border: "#EF4444", color: "#EF4444" },
  medium: { bg: "rgba(251,191,36,0.1)",   border: "#FBBF24", color: "#FBBF24" },
  info:   { bg: "rgba(56,189,248,0.1)",   border: "#38BDF8", color: "#38BDF8" },
};

export default function ClimateIntelligence({ selectedCity, currentWeather, forecast, aqiData, lightMode }) {
  const [aiSummary, setAiSummary] = useState("");
  const [loadingAI, setLoadingAI] = useState(false);
  const [aiError, setAiError] = useState(null);
  const reportRef = useRef(null);

  const anomalies = selectedCity && currentWeather ? detectAnomalies(selectedCity, currentWeather) : [];
  const month = new Date().getMonth();
  const region = getCityRegion(selectedCity || "Delhi");
  const seasonData = getSeasonInsights(month, region);
  const normTemp = SEASONAL_NORMS[region]?.[month] || 25;
  const tempDiff = currentWeather ? currentWeather.temperature - normTemp : 0;

  const generateClimateReport = useCallback(async () => {
    const cacheKey = `climate_intel_${selectedCity}_${new Date().toDateString()}`;
    const cached = sessionStorage.getItem(cacheKey);
    if (cached) { setAiSummary(cached); return; }

    setLoadingAI(true);
    try {
      const response = await fetchAnalysis(selectedCity);
      const text = response.data.summary || "Analysis unavailable.";
      setAiSummary(text);
      sessionStorage.setItem(cacheKey, text);
    } catch (err) {
      setAiError(`Analysis Error: ${err.message}`);
    } finally {
      setLoadingAI(false);
    }
  }, [selectedCity]);

  useEffect(() => {
    if (selectedCity && currentWeather) {
      generateClimateReport();
    }
  }, [selectedCity, currentWeather]);

  const downloadReport = async () => {
    try {
      const { default: jsPDF } = await import("jspdf");
      const { default: html2canvas } = await import("html2canvas");
      const element = reportRef.current;
      if (!element) return;

      const canvas = await html2canvas(element, { scale: 2, backgroundColor: lightMode ? "#ffffff" : "#0f172a" });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      
      // Official Header
      pdf.setFillColor(15, 23, 42); 
      pdf.rect(0, 0, 210, 40, "F");
      
      try {
        pdf.addImage("/logo.png", "PNG", 10, 10, 50, 20);
      } catch (e) {
        pdf.setTextColor(255, 255, 255);
        pdf.setFontSize(24);
        pdf.text("AtmosTrack Research", 15, 25);
      }

      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(10);
      pdf.text("CLIMATE INTELLIGENCE LAB", 145, 12);
      pdf.text(`DEVELOPER: SAUMYA TIWARI (B.TECH 2026)`, 145, 17);
      pdf.text(`REPORT_ID: RL-${Math.random().toString(36).substr(2, 9).toUpperCase()}`, 145, 22);
      pdf.text(`DATETIME: ${new Date().toLocaleString()}`, 145, 27);

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, "PNG", 0, 45, pdfWidth, pdfHeight);

      // Watermark
      pdf.setTextColor(220, 220, 220);
      pdf.setFontSize(40);
      pdf.text("OFFICIAL ANALYSIS", 40, 160, { angle: 45 });

      pdf.save(`AtmosTrack_Research_${selectedCity}.pdf`);
    } catch (err) {
      console.error("PDF Export Error:", err);
    }
  };

  if (!selectedCity) return null;

  return (
    <motion.div className="climate-intel-panel" initial={{ opacity: 0 }} animate={{ opacity: 1 }} ref={reportRef}>
      <div className="ci-header">
        <div className="ci-header-left">
          <FlaskConical size={22} className="ci-icon" />
          <div>
            <h3 className="ci-title">Climate Intelligence Lab — {selectedCity}</h3>
            <p className="ci-subtitle">Research-Grade Atmospheric Analysis</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={downloadReport} className="flex items-center gap-2 px-3 py-1.5 bg-blue-500/10 text-blue-400 rounded-lg text-xs font-bold hover:bg-blue-500/20 transition-all">
            <Download size={14} /> Export Report
          </button>
          <div className="ci-season-tag">{seasonData.season}</div>
        </div>
      </div>

      <div className="ci-section">
        <div className="ci-section-title"><History size={16} /> Climate Time Machine</div>
        <div className="p-4 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between">
          <div>
            <div className="text-xs text-blue-200/60 uppercase font-bold tracking-widest">Seasonal Deviation</div>
            <div className="text-2xl font-bold text-white flex items-center gap-2">
              {tempDiff > 0 ? <ArrowUpRight className="text-red-400" /> : <ArrowDownRight className="text-blue-400" />}
              {Math.abs(tempDiff).toFixed(1)}°C
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs text-blue-200/60 font-medium">Historical Normal ({seasonData.season})</div>
            <div className="text-lg font-bold text-blue-200">{normTemp}°C</div>
          </div>
        </div>
      </div>

      <div className="ci-section">
        <div className="ci-section-title"><AlertCircle size={16} /> Anomalies</div>
        <div className="ci-anomaly-grid">
          {anomalies.map((a, i) => (
            <div key={i} className="ci-anomaly-card" style={{ background: SEVERITY_STYLES[a.severity]?.bg || SEVERITY_STYLES.info.bg, borderLeft: `3px solid ${SEVERITY_STYLES[a.severity]?.border || SEVERITY_STYLES.info.border}` }}>
              <div className="ci-anomaly-top">
                <span className="ci-anomaly-icon">{a.icon}</span>
                <span className="ci-anomaly-label">{a.label}</span>
              </div>
              <p className="ci-anomaly-desc text-xs mt-1 opacity-80">{a.description}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="ci-section">
        <div className="ci-section-title"><Sparkles size={16} /> AI Research Summary</div>
        <div className="ci-ai-summary-card min-h-[100px]">
          {loadingAI ? <div className="animate-pulse space-y-2"><div className="h-4 bg-white/10 rounded w-full"/><div className="h-4 bg-white/10 rounded w-3/4"/></div> : <p className="text-sm leading-relaxed opacity-90">{aiSummary || "Select a city to generate research insights."}</p>}
        </div>
      </div>
    </motion.div>
  );
}
