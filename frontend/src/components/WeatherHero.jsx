import { useEffect, useState, useRef } from "react";
import { getConditionConfig, formatIST } from "../utils/helpers";
import { useTheme } from "../context/ThemeContext";
import { Share2 } from "lucide-react";

export default function WeatherHero({ data, lightMode }) {
  const { t } = useTheme();
  const heroRef = useRef(null);

  const isNight = (() => {
    if (!data.sunrise || !data.sunset) return false;
    const now = new Date().getTime();
    const rise = new Date(data.sunrise).getTime();
    const set = new Date(data.sunset).getTime();
    // Night is if now is before sunrise OR after sunset
    return now < rise || now > set;
  })();

  const cfg = getConditionConfig(data.weather_condition, isNight);

  const [currentTime, setCurrentTime] = useState("");
  const [temp, setTemp] = useState(0);

  // ⏰ Live clock
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // 🔢 Smooth temperature animation
  useEffect(() => {
    let start = 0;
    const end = typeof data.temperature === 'number' ? data.temperature : 0;
    const duration = 1200;
    const stepTime = 30;
    const steps = duration / stepTime;
    const increment = steps > 0 ? end / steps : 0;

    const interval = setInterval(() => {
      if (isNaN(increment)) {
        setTemp(end);
        clearInterval(interval);
        return;
      }
      start += increment;
      if (start >= end) {
        start = end;
        clearInterval(interval);
      }
      setTemp(start);
    }, stepTime);

    return () => clearInterval(interval);
  }, [data.temperature]);

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `AtmosTrack — ${data.city}`,
          text: `Current weather in ${data.city}: ${data.temperature}°C, ${data.weather_description}. Shared via AtmosTrack India.`,
          url: window.location.href,
        });
      } catch (err) { console.log(err); }
    } else {
      alert("Sharing not supported in this browser. Link copied to clipboard!");
      navigator.clipboard.writeText(window.location.href);
    }
  };

  return (
    <div
      ref={heroRef}
      className={`weather-hero advanced-hero shadow-2xl transition-all duration-500 hover:shadow-3xl transform hover:-translate-y-1 ${(data.weather_condition || "Clouds").toLowerCase()}`}
      style={{ background: lightMode ? cfg.lightGradient : cfg.gradient, borderRadius: '24px', overflow: 'hidden' }}
    >
      {/* 🌫 Dynamic animated background layers */}
      <div className={`hero-overlay ${data.weather_condition}`} />
      
      {/* ✨ Glow backdrop */}
      <div className="hero-backdrop" />

      {/* 🎭 Main Glass Content */}
      <div className="hero-glass">
        <div className="hero-content">
          {/* ◀ LEFT SECTION */}
          <div className="hero-left">
            {/* 📍 Location Header */}
            <div className="hero-location">
              <div className="flex justify-between items-start">
                <div>
                  <h1 className="hero-city-name">{data.city}</h1>
                  <p className="hero-country">{t("india")} 🇮🇳</p>
                </div>
                <button onClick={handleShare} className="p-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors text-white" title={t("share")}>
                  <Share2 size={18} />
                </button>
              </div>
            </div>

            {/* 🌡️ Main Temperature Display */}
            <div className="hero-temp-row">
              <div className="hero-icon-container">
                <span className="hero-weather-icon">{cfg.icon}</span>
                <div className="icon-glow" />
              </div>

              <div className="hero-temp-info">
                <div className="hero-temperature-wrapper">
                  <span className="hero-temperature">
                    {temp.toFixed(1)}
                  </span>
                  <span className="hero-degree">°C</span>
                </div>

                <div className="hero-feels">
                  {t("feelsLike")} {data.feels_like.toFixed(1)}°
                </div>

                <div className="hero-desc">
                  {data.weather_description}
                </div>
              </div>
            </div>
          </div>

          {/* ▶ RIGHT SECTION */}
          <div className="hero-right">
            {/* ⏱️ Time Display */}
            <div className="hero-time-card">
              <div className="time-icon">🕐</div>
              <div className="time-content">
                <div className="time-label">{t("localTime")}</div>
                <div className="hero-time">{currentTime}</div>
              </div>
            </div>

            {/* 🌅 Sunrise/Sunset */}
            {data.sunrise && data.sunset && (
              <div className="hero-sun-row">
                <div className="hero-sun-card">
                  <div className="sun-icon-wrap">🌅</div>
                  <div>
                    <div className="sun-label">{t("sunrise")}</div>
                    <div className="sun-time">
                      {formatIST(data.sunrise)}
                    </div>
                  </div>
                </div>

                <div className="hero-sun-card">
                  <div className="sun-icon-wrap">🌇</div>
                  <div>
                    <div className="sun-label">{t("sunset")}</div>
                    <div className="sun-time">
                      {formatIST(data.sunset)}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 📍 Coordinates */}
            {(data.lat || data.latitude) && (data.lon || data.longitude) && (
              <div className="hero-coords">
                <span>📌</span>
                {(data.lat || data.latitude).toFixed(2)}°, {(data.lon || data.longitude).toFixed(2)}°
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 🌊 Bottom SVG accent wave */}
      <svg
        className="hero-wave"
        viewBox="0 0 1440 54"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M0,28 C240,56 480,0 720,28 C960,56 1200,0 1440,28 L1440,54 L0,54 Z"
          fill={cfg.waveColor || 'var(--bg-1)'}
        />
      </svg>
    </div>
  );
}