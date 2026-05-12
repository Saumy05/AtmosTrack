import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useWeatherContext } from "../context/WeatherContext";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { getWeatherTheme } from "../utils/helpers";
import OpenWeatherPanel from "../components/OpenWeatherPanel";
import AQICard from "../components/AQICard";
import ForecastSection from "../components/ForecastSection";
import AIWeatherAlerts from "../components/AIWeatherAlerts";
import AIWeatherInsights from "../components/AIWeatherInsights";
import OutfitRecommender from "../components/OutfitRecommender";
import LoadingSpinner from "../components/LoadingSpinner";
import IndianCityGrid from "../components/IndianCityGrid";
import TrackedCities from "../components/TrackedCities";
import {
  Thermometer, Droplets, Wind, Eye, Gauge, Activity,
  TrendingUp, AlertTriangle, Sparkles
} from "lucide-react";
import { useNavigate } from "react-router-dom";

function QuickStatCard({ icon: Icon, label, value, unit, color, delay }) {
  return (
    <motion.div
      className="at-stat-card group relative overflow-hidden p-6"
      style={{ 
        borderRadius: '28px', 
        border: '1px solid rgba(255,255,255,0.08)',
        background: 'rgba(15, 23, 42, 0.3)',
        backdropFilter: 'blur(20px)',
      }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -8, transition: { duration: 0.3 } }}
      transition={{ delay, duration: 0.5 }}
    >
      {/* Background Glow */}
      <div 
        className="absolute -right-4 -top-4 w-24 h-24 blur-[40px] opacity-20 transition-opacity group-hover:opacity-40"
        style={{ background: color }}
      />
      
      <div className="flex flex-col gap-4 relative z-10">
        <div className="flex items-center justify-between">
          <div className="at-stat-icon p-2.5" style={{ background: `${color}15`, color, borderRadius: '12px' }}>
            <Icon size={20} strokeWidth={2.5} />
          </div>
          <div className="text-[10px] font-black text-blue-200/30 uppercase tracking-[0.2em]">{unit}</div>
        </div>
        
        <div>
          <div className="text-[11px] font-bold text-blue-200/50 uppercase tracking-widest mb-1">{label}</div>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-black text-white tracking-tight">{value}</span>
            <span className="text-sm font-bold text-blue-200/40">{unit}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function SeverityScore({ weather, aqi }) {
  const score = useMemo(() => {
    if (!weather) return null;
    let s = 100;
    const temp = weather.temperature || 25;
    if (temp > 42 || temp < 5) s -= 25;
    else if (temp > 38 || temp < 12) s -= 12;
    const hum = weather.humidity || 50;
    if (hum > 90 || hum < 15) s -= 15;
    const wind = (weather.wind_speed || 0) * 3.6;
    if (wind > 50) s -= 20;
    else if (wind > 30) s -= 10;
    const vis = weather.visibility || 10000;
    if (vis < 500) s -= 20;
    else if (vis < 2000) s -= 10;
    if (aqi?.aqi >= 4) s -= 20;
    else if (aqi?.aqi === 3) s -= 10;
    return Math.max(0, Math.min(100, Math.round(s)));
  }, [weather, aqi]);

  if (!score && score !== 0) return null;
  const color = score >= 75 ? "#10b981" : score >= 50 ? "#f59e0b" : score >= 25 ? "#f97316" : "#ef4444";
  const label = score >= 75 ? "Optimal" : score >= 50 ? "Moderate" : score >= 25 ? "Caution" : "Extreme";

  return (
    <motion.div
      className="at-severity-card relative overflow-hidden p-6 flex flex-col items-center justify-center min-w-[200px]"
      style={{ 
        borderRadius: '28px', 
        border: '1px solid rgba(255,255,255,0.08)',
        background: 'rgba(15, 23, 42, 0.4)',
        backdropFilter: 'blur(24px)',
      }}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -5 }}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none" />
      
      <div className="relative z-10 flex flex-col items-center">
        <p className="text-[10px] font-black text-blue-200/40 uppercase tracking-[0.2em] mb-4 text-center">Safety Index</p>
        
        <div className="relative w-32 h-32 flex items-center justify-center">
          <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
            <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="6" />
            <motion.circle
              cx="50" cy="50" r="42" fill="none"
              stroke={color} strokeWidth="6"
              strokeDasharray="264"
              initial={{ strokeDashoffset: 264 }}
              animate={{ strokeDashoffset: 264 - (score / 100) * 264 }}
              transition={{ duration: 1.5, ease: "easeOut" }}
              strokeLinecap="round"
              style={{ filter: `drop-shadow(0 0 8px ${color}50)` }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-black text-white leading-none">{score}%</span>
            <span className="text-[9px] font-bold uppercase tracking-widest mt-1" style={{ color }}>{label}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function DashboardPage() {
  const {
    currentWeather, aqiData, forecast, hourlyData, dailyData,
    uvi, loading, panelLoading, error, clearError,
    selectedCity, trackedCities, removeCityData, selectCity
  } = useWeatherContext();
  const { user } = useAuth() || {};
  const { isLightMode, t, language } = useTheme();
  const navigate = useNavigate();

  const [days] = useState(7);
  const isDashboardLoading = (loading || panelLoading) && !!selectedCity;

  const handleSelect = (city) => selectCity(city, days);

  return (
    <div className="at-page at-dashboard-page max-w-[1600px] mx-auto px-4 md:px-6 py-4 relative">
      {/* Cyber Grid Background */}
      <div className="absolute inset-0 pointer-events-none opacity-20" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
      {/* Dynamic Header - More Compact */}
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between gap-4 mb-6"
      >
        <div className="flex items-center gap-4">
          <div className="w-1.5 h-10 bg-orange-500 rounded-full" />
          <div>
            <h1 className="text-3xl font-black text-white tracking-tighter">
              {selectedCity ? selectedCity : "Intelligence Center"}
            </h1>
            <p className="text-[10px] text-blue-200/40 font-bold uppercase tracking-[0.2em] -mt-1">
              {selectedCity ? "Atmospheric Feed Active" : "Waiting for Input"}
            </p>
          </div>
        </div>

        {selectedCity && (
          <div className="flex items-center gap-2 bg-white/5 p-1 rounded-xl border border-white/10">
            <button className="px-3 py-1 bg-orange-500 text-white rounded-lg text-[9px] font-black uppercase tracking-widest">Live</button>
            <button className="px-3 py-1 text-blue-200/40 text-[9px] font-black uppercase tracking-widest">Archive</button>
          </div>
        )}
      </motion.div>

      <AnimatePresence mode="wait">
        {!selectedCity && !loading ? (
          <motion.div key="welcome" className="flex flex-col gap-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="at-welcome-hero bg-slate-900/60 border border-white/10 rounded-[50px] p-10 md:p-20 relative overflow-hidden flex flex-col justify-center shadow-2xl backdrop-blur-3xl">
              <div className="absolute inset-0 opacity-[0.04] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#fff 1px, transparent 0)', backgroundSize: '40px 40px' }} />
              <div className="absolute top-0 right-0 w-3/4 h-full bg-gradient-to-l from-orange-500/10 via-transparent to-transparent blur-[120px] pointer-events-none" />
              
              <div className="relative z-10">
                <motion.div 
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  className="inline-flex items-center gap-3 px-4 py-1.5 bg-orange-500/10 border border-orange-500/30 rounded-full mb-10"
                >
                  <div className="w-2 h-2 rounded-full bg-orange-500 animate-pulse shadow-[0_0_10px_#f97316]" />
                  <span className="text-[11px] font-black text-orange-400 uppercase tracking-[0.3em]">Atmospheric Intel v2.4</span>
                </motion.div>
                
                <h2 className="text-6xl md:text-9xl font-black text-white leading-[0.8] mb-8 tracking-tighter">
                  Atmos<span className="text-orange-500">Track</span>
                  <span className="block text-2xl md:text-4xl text-slate-500 mt-6 font-bold tracking-normal italic">Global Climate Intelligence.</span>
                </h2>
                
                <p className="text-lg md:text-2xl text-slate-400 max-w-2xl mb-14 leading-relaxed font-medium">
                  Harness the power of neural risk engines and real-time planetary tracking to navigate the future of weather.
                </p>

                <div className="flex flex-wrap gap-8">
                  <div className="group p-8 bg-white/5 rounded-[40px] border border-white/10 min-w-[200px] transition-all hover:bg-white/10 hover:border-orange-500/40 shadow-xl">
                    <span className="block text-5xl font-black text-white mb-2 tracking-tighter">4.8<span className="text-orange-500 text-sm ml-2">★</span></span>
                    <span className="text-xs font-black text-slate-600 uppercase tracking-widest group-hover:text-orange-400 transition-colors">Enterprise Trust</span>
                  </div>
                  <div className="group p-8 bg-white/5 rounded-[40px] border border-white/10 min-w-[200px] transition-all hover:bg-white/10 hover:border-orange-500/40 shadow-xl">
                    <span className="block text-5xl font-black text-white mb-2 tracking-tighter">99.9<span className="text-blue-500 text-sm ml-2">%</span></span>
                    <span className="text-xs font-black text-slate-600 uppercase tracking-widest group-hover:text-blue-400 transition-colors">System Uptime</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-12 gap-6">
              <div className="col-span-12 lg:col-span-4 bg-white/5 border border-white/10 rounded-[32px] p-6 backdrop-blur-xl flex flex-col h-[400px]">
                <h4 className="text-[10px] font-black text-white uppercase tracking-widest mb-4">Historical Hubs</h4>
                <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
                  <TrackedCities cities={trackedCities} selectedCity={selectedCity} onSelect={handleSelect} onDelete={removeCityData} />
                </div>
              </div>
              <div className="col-span-12 lg:col-span-8 bg-white/5 border border-white/10 rounded-[32px] p-6 h-[400px] flex flex-col overflow-hidden">
                <h4 className="text-[10px] font-black text-white uppercase tracking-widest mb-4">Indian City Grid</h4>
                <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
                  <IndianCityGrid onSelect={handleSelect} selectedCity={selectedCity} />
                </div>
              </div>
            </div>
          </motion.div>
        ) : loading ? (
          <div className="py-20"><LoadingSpinner /></div>
        ) : selectedCity ? (
          <motion.div key="dashboard" className="grid grid-cols-12 gap-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {/* Main Stats Bento - Ultra Compact Row */}
            <div className="col-span-12 xl:col-span-9 space-y-4">
              <div className="bg-slate-900/40 border border-white/10 rounded-[32px] overflow-hidden">
                <OpenWeatherPanel city={selectedCity} weather={currentWeather} hourly={hourlyData} daily={dailyData} uvi={uvi} loading={isDashboardLoading} error={error} lightMode={isLightMode} />
              </div>

              {currentWeather && (
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  <QuickStatCard icon={Thermometer} label="Feels Like" value={currentWeather.temperature?.toFixed(1)} unit="°C" color="#f97316" delay={0} />
                  <QuickStatCard icon={Droplets} label="Humidity" value={currentWeather.humidity} unit="%" color="#38bdf8" delay={0.05} />
                  <QuickStatCard icon={Wind} label="Wind" value={((currentWeather.wind_speed || 0) * 3.6).toFixed(0)} unit="km/h" color="#a78bfa" delay={0.1} />
                  <QuickStatCard icon={Eye} label="Visibility" value={((currentWeather.visibility || 10000) / 1000).toFixed(1)} unit="km" color="#10b981" delay={0.15} />
                  <QuickStatCard icon={Gauge} label="Pressure" value={currentWeather.pressure} unit="hPa" color="#fbbf24" delay={0.2} />
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white/5 border border-white/10 rounded-[32px] overflow-hidden">
                  <AIWeatherInsights selectedCity={selectedCity} currentWeather={currentWeather} forecast={forecast} aqiData={aqiData} />
                </div>
                <div className="bg-white/5 border border-white/10 rounded-[32px] overflow-hidden">
                  <OutfitRecommender weather={currentWeather} selectedCity={selectedCity} />
                </div>
              </div>
            </div>

            {/* Sidebar Analytics */}
            <div className="col-span-12 xl:col-span-3 space-y-4 max-h-[calc(100vh-180px)] overflow-y-auto pr-2 custom-scrollbar">
              <SeverityScore weather={currentWeather} aqi={aqiData} />
              <div className="bg-white/5 border border-white/10 rounded-[32px] p-5 overflow-hidden">
                <AQICard aqi={aqiData} lightMode={isLightMode} />
              </div>
              <div className="bg-white/5 border border-white/10 rounded-[32px] p-5 overflow-hidden">
                <ForecastSection forecast={forecast} />
              </div>
              <AIWeatherAlerts forecast={forecast} selected_city={selectedCity} currentWeather={currentWeather} aqiData={aqiData} />
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

    </div>
  );
}

