const fs = require('fs');
const path = require('path');
const axios = require('axios');

function readEnv() {
  const p = path.resolve(__dirname, '.env');
  if (!fs.existsSync(p)) return {};
  const txt = fs.readFileSync(p, 'utf8');
  const lines = txt.split(/\r?\n/);
  const out = {};
  for (const line of lines) {
    const m = line.match(/^\s*([^#=\s]+)=(.*)$/);
    if (m) out[m[1]] = m[2];
  }
  return out;
}

(async function main(){
  const env = readEnv();
  const key = env.VITE_OPENWEATHER_KEY || env.VITE_OPENWEATHERMAP_API_KEY || process.env.VITE_OPENWEATHER_KEY || process.env.VITE_OPENWEATHERMAP_API_KEY;
  if (!key) {
    console.error('No OpenWeather API key found in frontend/.env or environment.');
    process.exit(2);
  }

  const lat = 28.7041; // New Delhi
  const lon = 77.1025;
  const url = `https://api.openweathermap.org/data/2.5/onecall`;

  try {
    const res = await axios.get(url, { params: { lat, lon, units: 'metric', exclude: 'minutely,alerts', appid: key } });
    const data = res.data || {};
    console.log('One Call v2.5 probe: success');
    console.log('hourly.length =', Array.isArray(data.hourly) ? data.hourly.length : 'NO');
    console.log('daily.length  =', Array.isArray(data.daily) ? data.daily.length : 'NO');
    console.log('current.uvi   =', data.current?.uvi ?? data.current?.uv_index ?? null);
    console.log('sample hourly[0]:', data.hourly && data.hourly[0] ?
      (({dt,temp,feels_like,apparent_temperature,weather}) => ({dt,temp,feels_like,apparent_temperature,weather}))(data.hourly[0]) : 'N/A');
  } catch (err) {
    console.error('One Call v2.5 probe failed:', err.response?.status, err.response?.data || err.message);
    process.exit(1);
  }
})();
