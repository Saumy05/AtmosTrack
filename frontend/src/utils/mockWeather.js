import sampleOneCall from "../data/sample_onecall.json";

function hashLocation(lat, lon, city = "") {
  const input = `${city}|${Number(lat).toFixed(3)}|${Number(lon).toFixed(3)}`;
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function cloneOneCall() {
  return JSON.parse(JSON.stringify(sampleOneCall));
}

export function buildMockOneCall(lat, lon, city = "") {
  const data = cloneOneCall();
  const hash = hashLocation(lat, lon, city);
  const baseTemp = 18 + (hash % 14);
  const baseHumidity = 30 + (hash % 55);
  const basePressure = 995 + (hash % 22);
  const baseWind = ((hash % 90) / 10) + 0.5;
  const baseUvi = 1 + (hash % 10) / 2;
  const windDeg = hash % 360;
  const visibility = 5000 + (hash % 5001);

  data.lat = lat;
  data.lon = lon;
  data.current = {
    ...(data.current || {}),
    dt: Math.floor(Date.now() / 1000),
    temp: Number((baseTemp + 3).toFixed(1)),
    feels_like: Number((baseTemp + 5).toFixed(1)),
    uvi: Number(baseUvi.toFixed(1)),
    humidity: baseHumidity,
    pressure: basePressure,
    visibility,
    wind_speed: Number(baseWind.toFixed(1)),
    wind_deg: windDeg,
  };

  data.hourly = (data.hourly || []).slice(0, 24).map((hour, index) => {
    const hourOffset = index - 6;
    const wave = Math.sin((index / 24) * Math.PI * 2) * 3;
    const temp = Number((baseTemp + wave + hourOffset * 0.15).toFixed(1));
    const feels = Number((temp + 1.5).toFixed(1));
    return {
      ...hour,
      dt: data.current.dt + index * 3600,
      temp,
      feels_like: feels,
      feels,
      weather: [
        {
          ...(hour.weather?.[0] || {}),
          main: temp > 34 ? "Clear" : temp > 28 ? "Clouds" : temp > 24 ? "Rain" : "Clouds",
          description: temp > 34 ? "clear sky" : temp > 28 ? "partly cloudy" : temp > 24 ? "light rain" : "overcast clouds",
        },
      ],
    };
  });

  data.daily = (data.daily || []).slice(0, 7).map((day, index) => {
    const dayWave = Math.sin((index / 7) * Math.PI * 2) * 2;
    const max = Number((baseTemp + 8 + dayWave).toFixed(0));
    const min = Number((baseTemp - 2 + dayWave).toFixed(0));
    return {
      ...day,
      dt: data.current.dt + index * 86400,
      temp: {
        ...(day.temp || {}),
        max,
        min,
      },
      weather: [
        {
          ...(day.weather?.[0] || {}),
          main: max > 34 ? "Clear" : max > 29 ? "Clouds" : "Rain",
          description: max > 34 ? "clear sky" : max > 29 ? "scattered clouds" : "light rain",
        },
      ],
      clouds: clamp((hash + index * 17) % 100, 0, 100),
      pop: clamp(((hash % 40) + index * 8) / 100, 0, 1),
      uvi: Number(clamp(baseUvi + index * 0.4, 0, 11).toFixed(1)),
    };
  });

  return data;
}
