import { useState, useEffect } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, TrendingUp, FlaskConical, GitCompare,
  Clock, Map, FileText, Bell, LogIn, Menu, X,
  Zap, ChevronRight, Settings, Lock
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import CitySearch from "../components/CitySearch";
import { useWeatherContext } from "../context/WeatherContext";
import { getIndianSeason } from "../utils/helpers";
import AtmosphereParticles from "../components/AtmosphereParticles";
import { useTheme } from "../context/ThemeContext";
import VoiceAssistant from "../components/VoiceAssistant";
import AIWeatherAssistant from "../components/AIWeatherAssistant";

function LiveClock() {
  const [time, setTime] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <span className="at-clock">
      <Clock size={12} />
      {time.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true })}
    </span>
  );
}

export default function AppLayout({ children }) {
  const { t } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth > 768);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [isVoiceEnabled, setVoiceEnabled] = useState(true);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth() || {};
  const { searchCity, loading, panelLoading, selectedCity, currentWeather } = useWeatherContext();
  const season = getIndianSeason(new Date().getMonth());

  // Close mobile sidebar on route change
  useEffect(() => {
    setMobileSidebarOpen(false);
  }, [location.pathname]);

  // Handle window resize to adjust sidebar state
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth <= 768) {
        setSidebarOpen(false);
      } else {
        setSidebarOpen(true);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const NAV_ITEMS = [
    { to: "/dashboard",    icon: LayoutDashboard, label: t("dashboard"),    sub: "Overview & Live Data", premium: false },
    { to: "/predictions",  icon: TrendingUp,      label: "ML Analytics",    sub: "ML Risk Engine",       premium: false },
    { to: "/research-lab", icon: FlaskConical,    label: t("researchLab"),  sub: "Research Laboratory",  premium: true },
    { to: "/comparison",   icon: GitCompare,      label: t("comparison"),   sub: "City vs City",         premium: false },
    { to: "/maps",         icon: Map,             label: t("maps"),         sub: "Interactive Atlas",    premium: false },
    { to: "/alerts",       icon: Bell,            label: t("alerts"),       sub: "Smart Notifications",  premium: false },
    { to: "/settings",     icon: Settings,        label: t("settings"),     sub: "System Configuration", premium: false },
  ];

  const handleSearch = (city) => searchCity(city, 7);

  return (
    <div className="at-shell relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-800 via-blue-900 to-slate-800">
      <div className="absolute inset-0 pointer-events-none z-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-orange-400/20 via-transparent to-transparent opacity-80 mix-blend-screen animate-pulse" style={{ animationDuration: '4s' }}></div>
        <div className="absolute -top-[50%] -left-[50%] w-[200%] h-[200%] bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-500/15 via-transparent to-transparent rotate-12 opacity-50 animate-spin" style={{ animationDuration: '60s' }}></div>
      </div>
      
      <AtmosphereParticles />

      <div className="relative z-10 flex flex-col h-screen">
        <header className="at-navbar bg-white/5 backdrop-blur-md border-b border-white/10 shadow-[0_4px_30px_rgba(0,0,0,0.1)]">
          <div className="at-navbar-left">
            <button className="at-sidebar-toggle text-white/80 hover:text-white hidden md:flex" onClick={() => setSidebarOpen(p => !p)}>
              {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
            <button className="at-mobile-menu-btn text-white md:hidden" onClick={() => setMobileSidebarOpen(p => !p)}>
              {mobileSidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <div className="at-logo flex items-center gap-3 group cursor-pointer" onClick={() => navigate("/")}>
              <div className="at-logo-icon w-11 h-11 bg-gradient-to-br from-orange-400 to-orange-600 text-white shadow-xl shadow-orange-500/40 flex items-center justify-center rounded-2xl transition-transform group-hover:scale-110 group-hover:rotate-6">🌪️</div>
              <div className="at-logo-text flex flex-col">
                <span className="at-logo-name text-white text-xl font-black tracking-tighter leading-none">AtmosTrack</span>
                <span className="at-logo-tagline text-blue-200/40 text-[9px] font-black uppercase tracking-[0.2em] mt-1">Intelligence Platform</span>
              </div>
            </div>
          </div>

          <div className="at-navbar-center">
            <CitySearch onSearch={handleSearch} loading={loading || panelLoading} isVoiceActive={isVoiceEnabled} />
          </div>
          <div className="at-navbar-right flex items-center gap-3">
            <div className="hidden lg:flex items-center gap-4">
              <div className="flex items-center gap-3 px-4 py-2 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-md">
                <span className={`text-[10px] font-black uppercase tracking-widest transition-colors ${isVoiceEnabled ? "text-orange-500" : "text-white/30"}`}>
                  Voice Intelligence
                </span>
                <button 
                  onClick={() => setVoiceEnabled(!isVoiceEnabled)}
                  className={`relative w-10 h-5 rounded-full transition-all duration-500 outline-none ${
                    isVoiceEnabled ? "bg-orange-500 shadow-[0_0_15px_rgba(255,153,51,0.4)]" : "bg-white/10"
                  }`}
                >
                  <motion.div 
                    animate={{ x: isVoiceEnabled ? 22 : 2 }}
                    className="absolute top-1 w-3 h-3 bg-white rounded-full shadow-lg"
                  />
                </button>
              </div>
              <LiveClock />
              <span className="at-india-badge bg-white/10 text-white border-white/20">🇮🇳 {t("india")}</span>
            </div>
            {user ? (
              <div className="at-user-menu text-white flex items-center gap-2">
                <img src={user.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.displayName || user.email)}&background=ff9933&color=fff`} alt="User" className="at-user-avatar ring-2 ring-orange-500/50 w-8 h-8 rounded-full" />
                <span className="at-user-name hidden sm:inline">{user.displayName?.split(" ")[0] || "User"}</span>
                <button className="at-logout-btn hover:bg-white/10 text-[10px] py-1 px-2" onClick={logout}>{t("logout")}</button>
              </div>
            ) : (
              <NavLink to="/login" className="at-login-btn bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 text-white shadow-lg shadow-orange-500/30 border-none text-xs py-1.5 px-3">
                <LogIn size={14} /> {t("home")}
              </NavLink>
            )}
          </div>
        </header>

        <div className="at-body flex-1 overflow-hidden relative">
          <AnimatePresence>
            {(sidebarOpen || mobileSidebarOpen) && (
              <>
                {/* Mobile Overlay */}
                {mobileSidebarOpen && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setMobileSidebarOpen(false)}
                    className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[999] md:hidden"
                  />
                )}
                <motion.aside
                  className={`at-sidebar bg-white/5 backdrop-blur-xl border-r border-white/10 shadow-[4px_0_24px_rgba(0,0,0,0.1)] ${mobileSidebarOpen ? "at-sidebar-mobile-open fixed top-0 left-0 bottom-0 z-[1000] w-[280px] h-full" : "relative"}`}
                  initial={mobileSidebarOpen ? { x: -280 } : { width: sidebarOpen ? 260 : 0, opacity: sidebarOpen ? 1 : 0 }}
                  animate={mobileSidebarOpen ? { x: 0 } : { width: sidebarOpen ? 260 : 0, opacity: sidebarOpen ? 1 : 0 }}
                  exit={mobileSidebarOpen ? { x: -280 } : { width: 0, opacity: 0 }}
                  transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
                >
                  <div className="at-sidebar-inner h-full flex flex-col">
                    {mobileSidebarOpen && (
                      <div className="p-6 flex items-center justify-between border-b border-white/10 md:hidden">
                        <div className="at-logo">
                          <div className="at-logo-icon bg-gradient-to-br from-orange-400 to-orange-600 text-white shadow-lg shadow-orange-500/30 w-8 h-8 flex items-center justify-center rounded-lg">🌪️</div>
                          <span className="at-logo-name text-white font-bold ml-2">AtmosTrack</span>
                        </div>
                        <button onClick={() => setMobileSidebarOpen(false)} className="text-white/60 hover:text-white">
                          <X size={20} />
                        </button>
                      </div>
                    )}
                    <nav className="at-nav flex-1 py-4 overflow-y-auto custom-scrollbar">
                      {NAV_ITEMS.map((item) => {
                        const Icon = item.icon;
                        const isLocked = item.premium && !user;
                        return (
                          <NavLink
                            key={item.to}
                            to={item.to}
                            className={({ isActive }) => `
                              group relative flex items-center gap-4 px-6 py-4.5 transition-all duration-500
                              ${isActive ? "text-white" : "text-slate-400 hover:text-white hover:bg-white/5"}
                            `}
                            onClick={() => setMobileSidebarOpen(false)}
                          >
                            {({ isActive }) => (
                              <>
                                {isActive && (
                                  <motion.div 
                                    layoutId="nav-glow"
                                    className="absolute inset-0 bg-gradient-to-r from-orange-500/15 via-orange-500/5 to-transparent border-r-[3px] border-orange-500 z-0"
                                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                  />
                                )}
                                <div className={`relative z-10 p-2.5 rounded-xl transition-all duration-500 ${isActive ? "bg-orange-500 text-white shadow-[0_0_25px_rgba(249,115,22,0.5)] scale-110" : "bg-white/5 group-hover:bg-white/10 group-hover:scale-105"}`}>
                                  <Icon size={19} strokeWidth={isActive ? 2.5 : 2} />
                                </div>
                                <div className="relative z-10 flex flex-col">
                                  <span className={`text-sm font-black tracking-tight transition-all duration-300 ${isActive ? "translate-x-1" : ""}`}>{item.label}</span>
                                  <span className={`text-[9px] font-bold uppercase tracking-[0.15em] transition-all duration-300 ${isActive ? "text-orange-400 translate-x-1" : "text-slate-500"}`}>{item.sub}</span>
                                </div>
                                {isLocked && <Lock size={12} className="ml-auto text-slate-700" />}
                              </>
                            )}
                          </NavLink>
                        );
                      })}
                    </nav>

                    <div className="p-6 border-t border-white/5 hidden md:block">
                      <div className="at-status-card group p-5 rounded-[24px] border border-white/10 transition-all hover:border-orange-500/30 overflow-hidden relative">
                        <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className="relative z-10 flex flex-col gap-4">
                          <div className="flex items-center justify-between">
                            <p className="text-[9px] font-black text-orange-500 uppercase tracking-[0.2em]">System Identity</p>
                            <div className="flex items-center gap-1.5">
                              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                              <span className="text-[8px] font-black text-emerald-500 uppercase tracking-widest">Active</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center text-white font-black shadow-lg shadow-orange-500/20 text-sm">ST</div>
                            <div>
                              <p className="text-xs font-black text-white leading-none">Saumya Tiwari</p>
                              <p className="text-[9px] text-slate-500 font-bold mt-1.5 uppercase tracking-wider">System Architect</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.aside>
              </>
            )}
          </AnimatePresence>

          <main className="at-main flex-1 overflow-y-auto bg-transparent relative z-10 pb-20 md:pb-0">
            <AnimatePresence>
              <motion.div 
                key={location.pathname} 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                transition={{ duration: 0.3 }}
                className="at-page-wrap p-4 md:p-8 min-h-full"
              >
                {children}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>

        {/* 📱 Mobile Bottom Navigation */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 z-[1000] bg-slate-900/80 backdrop-blur-2xl border-t border-white/10 px-6 py-3 flex items-center justify-between pb-safe">
          {NAV_ITEMS.slice(0, 4).map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.to;
            return (
              <NavLink 
                key={item.to} 
                to={item.to} 
                className={`flex flex-col items-center gap-1 transition-all ${isActive ? "text-orange-500" : "text-slate-500"}`}
              >
                <div className={`p-2 rounded-xl ${isActive ? "bg-orange-500/10" : ""}`}>
                  <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-widest">{item.label.split(" ")[0]}</span>
              </NavLink>
            );
          })}
          <button 
            onClick={() => setMobileSidebarOpen(true)}
            className="flex flex-col items-center gap-1 text-slate-500"
          >
            <div className="p-2">
              <Menu size={20} />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-widest">More</span>
          </button>
        </nav>
      </div>
      <AnimatePresence>
        {isVoiceEnabled && <VoiceAssistant />}
      </AnimatePresence>
      <AIWeatherAssistant selectedCity={selectedCity} currentWeather={currentWeather} />
    </div>
  );
}

