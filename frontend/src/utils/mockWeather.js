import sampleOneCall from "../data/sample_onecall.json";
import { subDays, format } from "date-fns";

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

/**
 * Generate rich demo historical data for when no real records exist.
 * Provides 14 days of realistic-looking snapshots so charts never appear empty.
 */
export function buildDemoHistoricalData(city = "Delhi", days = 14) {
  const hash = hashLocation(28.6, 77.2, city);
  const baseTemp = 22 + (hash % 12);
  const baseHumidity = 40 + (hash % 40);
  const basePressure = 1008 + (hash % 15);
  const baseWind = 1.5 + (hash % 50) / 10;

  const conditions = ["Clear", "Clouds", "Clear", "Haze", "Clouds", "Clear", "Rain", "Clouds"];
  const descriptions = ["clear sky", "scattered clouds", "clear sky", "haze", "few clouds", "sunny", "light rain", "overcast clouds"];

  const records = [];
  for (let d = days; d >= 0; d--) {
    // 2 snapshots per day
    for (let t = 0; t < 2; t++) {
      const dayShift = Math.sin((d / days) * Math.PI * 1.5) * 4;
      // Use current hour for more accurate simulation if it's "today"
      const currentHour = new Date().getHours();
      const isToday = d === 0;
      
      // If it's today and afternoon (12-17h), make it significantly hotter
      const effectiveHourShift = (isToday && currentHour >= 12 && currentHour <= 17 && t === 1) ? 8 : (t === 0 ? -1 : 5);
      
      const noise = ((hash + d * 13 + t * 7) % 40 - 20) / 10;
      const temp = parseFloat((baseTemp + dayShift + effectiveHourShift + noise).toFixed(1));
      const condIdx = (hash + d * 3) % conditions.length;
      const date = subDays(new Date(), d);
      date.setHours(t === 0 ? 10 : 16, 0, 0, 0);

      records.push({
        id: d * 100 + t,
        city,
        fetched_at: date.toISOString(),
        temperature: temp,
        feels_like: parseFloat((temp + 2 + noise).toFixed(1)),
        humidity: Math.min(99, Math.max(10, baseHumidity + Math.round(noise * 5))),
        pressure: basePressure + Math.round(noise * 2),
        wind_speed: parseFloat((baseWind + Math.abs(noise)).toFixed(1)),
        wind_direction: (hash + d * 17) % 360,
        weather_condition: conditions[condIdx],
        weather_description: descriptions[condIdx],
        cloudiness: Math.min(100, Math.max(0, (condIdx * 15 + d * 3) % 100)),
      });
    }
  }
  return records;
}

/**
 * Build demo trend aggregates for when no real trend data exists.
 */
export function buildDemoTrendsData(city = "Delhi", days = 14) {
  const hash = hashLocation(28.6, 77.2, city);
  const baseTemp = 22 + (hash % 12);
  const baseHumidity = 40 + (hash % 40);
  const basePressure = 1008 + (hash % 15);

  const trends = [];
  for (let d = days; d >= 1; d--) {
    const date = subDays(new Date(), d);
    const dayShift = Math.sin((d / days) * Math.PI * 1.5) * 4;
    const noise = ((hash + d * 11) % 20 - 10) / 5;
    const avg = parseFloat((baseTemp + dayShift + noise).toFixed(1));

    trends.push({
      date: format(date, "yyyy-MM-dd"),
      avg_temp: avg,
      min_temp: parseFloat((avg - 4 - Math.abs(noise)).toFixed(1)),
      max_temp: parseFloat((avg + 5 + Math.abs(noise)).toFixed(1)),
      avg_humidity: Math.min(99, Math.max(10, baseHumidity + Math.round(noise * 3))),
      avg_pressure: basePressure + Math.round(noise),
      avg_wind_speed: parseFloat((1.5 + Math.abs(noise * 0.5)).toFixed(1)),
      record_count: 2,
    });
  }
  return trends;
}

/**
 * Build demo city stats for when no real stats exist.
 */
export function buildDemoCityStats(city = "Delhi") {
  const hash = hashLocation(28.6, 77.2, city);
  const baseTemp = 22 + (hash % 12);
  return {
    total_records: 28 + (hash % 20),
    avg_temp: parseFloat(baseTemp.toFixed(1)),
    min_temp: parseFloat((baseTemp - 6).toFixed(1)),
    max_temp: parseFloat((baseTemp + 10).toFixed(1)),
  };
}
