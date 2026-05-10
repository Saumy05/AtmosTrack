import { useEffect, useMemo, useState } from "react";
import Particles, { initParticlesEngine } from "@tsparticles/react";
import { loadSlim } from "@tsparticles/slim";
import { useWeatherContext } from "../context/WeatherContext";

export default function AtmosphereParticles() {
  const [init, setInit] = useState(false);
  const { currentWeather } = useWeatherContext();

  useEffect(() => {
    initParticlesEngine(async (engine) => {
      await loadSlim(engine);
    }).then(() => {
      setInit(true);
    });
  }, []);

  const options = useMemo(() => {
    // Dynamic particles based on weather
    const condition = currentWeather?.weather_condition || "Clear";
    
    let particleColor = "#ffffff";
    let particleCount = 40;
    let particleSpeed = 0.5;
    let particleSize = { min: 1, max: 3 };
    let particleOpacity = { min: 0.1, max: 0.5 };
    let moveDirection = "none";

    if (condition.includes("Rain") || condition.includes("Drizzle")) {
      particleColor = "#a0c4ff";
      particleCount = 100;
      particleSpeed = 15;
      particleSize = { min: 1, max: 2 };
      particleOpacity = { min: 0.4, max: 0.8 };
      moveDirection = "bottom";
    } else if (condition.includes("Snow")) {
      particleColor = "#ffffff";
      particleCount = 150;
      particleSpeed = 2;
      particleSize = { min: 2, max: 4 };
      particleOpacity = { min: 0.5, max: 0.9 };
      moveDirection = "bottom";
    } else if (condition.includes("Cloud")) {
      particleColor = "#e2e8f0";
      particleCount = 30;
      particleSpeed = 0.2;
      particleSize = { min: 20, max: 50 };
      particleOpacity = { min: 0.05, max: 0.1 };
      moveDirection = "right";
    }

    return {
      background: {
        color: {
          value: "transparent",
        },
      },
      fpsLimit: 60,
      interactivity: {
        events: {
          onHover: {
            enable: true,
            mode: "repulse",
          },
        },
        modes: {
          repulse: {
            distance: 100,
            duration: 0.4,
          },
        },
      },
      particles: {
        color: {
          value: particleColor,
        },
        links: {
          enable: false,
        },
        move: {
          direction: moveDirection,
          enable: true,
          outModes: {
            default: "out",
          },
          random: false,
          speed: particleSpeed,
          straight: moveDirection !== "none",
        },
        number: {
          density: {
            enable: true,
            area: 800,
          },
          value: particleCount,
        },
        opacity: {
          value: particleOpacity,
        },
        shape: {
          type: "circle",
        },
        size: {
          value: particleSize,
        },
      },
      detectRetina: true,
    };
  }, [currentWeather]);

  if (!init) {
    return null;
  }

  return (
    <div className="absolute inset-0 pointer-events-none z-0 mix-blend-screen opacity-60">
      <Particles
        id="tsparticles"
        options={options}
        className="w-full h-full"
      />
    </div>
  );
}
