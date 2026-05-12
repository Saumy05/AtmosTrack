import { createContext, useContext, useState, useEffect } from "react";
import translations from "../utils/translations";

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [isLightMode, setIsLightMode] = useState(() => {
    return localStorage.getItem("atmostrack_theme") === "light";
  });

  const [brightness, setBrightness] = useState(() => {
    return localStorage.getItem("atmostrack_brightness") || "100";
  });

  const [primaryColor, setPrimaryColor] = useState(() => {
    return localStorage.getItem("atmostrack_primary_color") || ""; 
  });

  const [language, setLanguage] = useState(() => {
    return localStorage.getItem("atmostrack_language") || "en";
  });

  const [smartAlerts, setSmartAlerts] = useState(() => {
    return localStorage.getItem("atmostrack_smart_alerts") !== "false";
  });

  const [healthIntelligence, setHealthIntelligence] = useState(() => {
    return localStorage.getItem("atmostrack_health_intel") !== "false";
  });

  useEffect(() => {
    if (isLightMode) {
      document.documentElement.classList.add("light-mode");
      localStorage.setItem("atmostrack_theme", "light");
    } else {
      document.documentElement.classList.remove("light-mode");
      localStorage.setItem("atmostrack_theme", "dark");
    }
  }, [isLightMode]);

  useEffect(() => {
    document.documentElement.style.filter = `brightness(${brightness}%)`;
    localStorage.setItem("atmostrack_brightness", brightness);
  }, [brightness]);

  useEffect(() => {
    if (primaryColor) {
      document.documentElement.style.setProperty("--primary", primaryColor);
      localStorage.setItem("atmostrack_primary_color", primaryColor);
    } else {
      document.documentElement.style.removeProperty("--primary");
      localStorage.removeItem("atmostrack_primary_color");
    }
  }, [primaryColor]);

  useEffect(() => {
    localStorage.setItem("atmostrack_language", language);
  }, [language]);

  useEffect(() => {
    localStorage.setItem("atmostrack_smart_alerts", smartAlerts);
  }, [smartAlerts]);

  useEffect(() => {
    localStorage.setItem("atmostrack_health_intel", healthIntelligence);
  }, [healthIntelligence]);

  const toggleTheme = () => setIsLightMode(!isLightMode);

  // Helper to get translated string
  const t = (key) => {
    return translations[language]?.[key] || translations["en"][key] || key;
  };

  return (
    <ThemeContext.Provider value={{ 
      isLightMode, toggleTheme, brightness, setBrightness, 
      primaryColor, setPrimaryColor, language, setLanguage,
      smartAlerts, setSmartAlerts, healthIntelligence, setHealthIntelligence,
      t 
    }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
