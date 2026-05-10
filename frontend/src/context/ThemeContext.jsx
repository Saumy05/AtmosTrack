import { createContext, useContext, useState, useEffect } from "react";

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

  const toggleTheme = () => setIsLightMode(!isLightMode);

  return (
    <ThemeContext.Provider value={{ isLightMode, toggleTheme, brightness, setBrightness, primaryColor, setPrimaryColor }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
