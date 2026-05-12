import { INDIAN_CITIES } from "../data/indianCities";

export function windDirection(deg) {
  const dirs = ['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'];
  return dirs[Math.round(deg / 22.5) % 16];
}

/** OWM timestamps are UTC — convert to IST (+5:30) for display */
export function formatIST(isoString) {
  if (!isoString) return 'N/A';
  return new Intl.DateTimeFormat('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Asia/Kolkata',
  }).format(new Date(isoString));
}

export function formatDateTime(isoString) {
  if (!isoString) return '';
  return new Date(isoString).toLocaleString('en-IN', {
    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

export function formatVisibility(v) {
  if (v == null) return 'N/A';
  return v >= 1000 ? `${(v / 1000).toFixed(1)} km` : `${v} m`;
}

export function getIndianCityInfo(cityName) {
  if (!cityName) return null;
  return INDIAN_CITIES.find(
    (city) => city.name.toLowerCase() === cityName.toLowerCase(),
  ) || null;
}

export function getIndianCityLabel(cityName) {
  const info = getIndianCityInfo(cityName);
  return info ? `${info.name}, ${info.state}` : cityName;
}

/** Returns season info for the current Indian meteorological calendar */
export function getIndianSeason(month) {
  if (month === 11 || month <= 1) return { name: 'Winter',       icon: '❄️',  color: '#93C5FD' };
  if (month <= 4)                 return { name: 'Pre-Monsoon',  icon: '☀️',  color: '#FCD34D' };
  if (month <= 8)                 return { name: 'Monsoon',      icon: '🌧️', color: '#60A5FA' };
  return                                 { name: 'Post-Monsoon', icon: '🍂',  color: '#FB923C' };
}

export const CONDITION_CONFIG = {
  Clear: {
    icon: "☀️",
    gradient: "linear-gradient(135deg,#92400e 0%,#b45309 40%,#d97706 100%)",
    lightGradient: "linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%)",
  },
  Clouds: {
    icon: "☁️",
    gradient: "linear-gradient(135deg,#1e3a5f 0%,#2a4f7c 50%,#335f94 100%)",
    lightGradient: "linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)",
  },
  Rain: {
    icon: "🌧️",
    gradient: "linear-gradient(135deg,#0a1628 0%,#0f2746 50%,#1a3a5e 100%)",
    lightGradient: "linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)",
  },
  Drizzle: {
    icon: "🌦️",
    gradient: "linear-gradient(135deg,#0d1f35 0%,#1a3352 50%,#2a4a6e 100%)",
    lightGradient: "linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)",
  },
  Thunderstorm: {
    icon: "⛈️",
    gradient: "linear-gradient(135deg,#0a0a1a 0%,#1a0a30 50%,#2a1045 100%)",
    lightGradient: "linear-gradient(135deg, #f5f3ff 0%, #ede9fe 100%)",
  },
  Snow: {
    icon: "❄️",
    gradient: "linear-gradient(135deg,#1a2a3a 0%,#2a3a5a 50%,#3a5080 100%)",
    lightGradient: "linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)",
  },
  Mist: {
    icon: "🌫️",
    gradient: "linear-gradient(135deg,#1a1a28 0%,#262636 50%,#32324a 100%)",
    lightGradient: "linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)",
  },
  Fog: {
    icon: "🌫️",
    gradient: "linear-gradient(135deg,#1a1a28 0%,#262636 50%,#32324a 100%)",
    lightGradient: "linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)",
  },
  Haze: {
    icon: "🌫️",
    gradient: "linear-gradient(135deg,#2a1a08 0%,#3d2710 50%,#5a3818 100%)",
    lightGradient: "linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)",
  },
  Smoke: {
    icon: "🌫️",
    gradient: "linear-gradient(135deg,#181210 0%,#261c14 50%,#362818 100%)",
    lightGradient: "linear-gradient(135deg, #fafaf9 0%, #f5f5f4 100%)",
  },
  Dust: {
    icon: "🌪️",
    gradient: "linear-gradient(135deg,#2a1a08 0%,#3a2510 50%,#5a3818 100%)",
    lightGradient: "linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)",
  },
  Sand: {
    icon: "🏜️",
    gradient: "linear-gradient(135deg,#2c2008 0%,#4a3410 50%,#5e4218 100%)",
    lightGradient: "linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)",
  },
  Squall: {
    icon: "💨",
    gradient: "linear-gradient(135deg,#0a1828 0%,#0f2a3e 50%,#1a3a50 100%)",
    lightGradient: "linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)",
  },
  Tornado: {
    icon: "🌪️",
    gradient: "linear-gradient(135deg,#0a0a1a 0%,#1a0a2a 50%,#1a1a2a 100%)",
    lightGradient: "linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)",
  },
};

export function getConditionConfig(condition, isNight = false) {
  const config = CONDITION_CONFIG[condition] || CONDITION_CONFIG.Clouds;
  
  if (isNight) {
    if (condition === "Clear") {
      return {
        ...config,
        icon: "🌙",
        gradient: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
      };
    }
    if (condition === "Clouds") {
      return {
        ...config,
        icon: "☁️",
        gradient: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
      };
    }
  }

  return config;
}

export function getWeatherTheme(condition) {
  const themes = {
    Clear: {
      primary: "#f59e0b",
      secondary: "#ea580c",
      accent: "#2563eb",
      glow: "rgba(245, 158, 11, 0.18)",
    },
    Clouds: {
      primary: "#64748b",
      secondary: "#475569",
      accent: "#38bdf8",
      glow: "rgba(100, 116, 139, 0.18)",
    },
    Rain: {
      primary: "#2563eb",
      secondary: "#1d4ed8",
      accent: "#7dd3fc",
      glow: "rgba(37, 99, 235, 0.2)",
    },
    Drizzle: {
      primary: "#38bdf8",
      secondary: "#0ea5e9",
      accent: "#cbd5e1",
      glow: "rgba(14, 165, 233, 0.18)",
    },
    Thunderstorm: {
      primary: "#8b5cf6",
      secondary: "#4c1d95",
      accent: "#c4b5fd",
      glow: "rgba(139, 92, 246, 0.18)",
    },
    Snow: {
      primary: "#94a3b8",
      secondary: "#64748b",
      accent: "#e2e8f0",
      glow: "rgba(148, 163, 184, 0.18)",
    },
    Mist: {
      primary: "#94a3b8",
      secondary: "#64748b",
      accent: "#e2e8f0",
      glow: "rgba(148, 163, 184, 0.18)",
    },
    Fog: {
      primary: "#94a3b8",
      secondary: "#64748b",
      accent: "#e2e8f0",
      glow: "rgba(148, 163, 184, 0.18)",
    },
    Haze: {
      primary: "#f59e0b",
      secondary: "#d97706",
      accent: "#fdba74",
      glow: "rgba(245, 158, 11, 0.16)",
    },
  };

  return themes[condition] || themes.Clouds;
}

export function getAQIDescription(aqi) {
  return ({
    1: 'Air quality is satisfactory — little or no risk to health.',
    2: 'Acceptable quality. Sensitive individuals may notice mild effects.',
    3: 'Sensitive groups may experience health effects. Reduce outdoor activity.',
    4: 'Health effects possible for everyone. Limit prolonged outdoor exposure.',
    5: 'Emergency conditions — serious risk for the entire population.',
  })[aqi] || '';
}

export function getAQILabel(aqi) {
  return ({
    1: 'Good',
    2: 'Fair',
    3: 'Moderate',
    4: 'Poor',
    5: 'Severe',
  })[aqi] || 'Unknown';
}
