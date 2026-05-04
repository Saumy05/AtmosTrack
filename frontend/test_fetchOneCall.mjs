import { readFileSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const envPath = path.resolve(__dirname, '.env');
let env = {};
try {
  const txt = readFileSync(envPath, 'utf8');
  for (const line of txt.split(/\r?\n/)) {
    const m = line.match(/^\s*([^#=\s]+)=(.*)$/);
    if (m) env[m[1]] = m[2];
  }
} catch (e) {
  // ignore
}

if (!env.VITE_OPENWEATHER_KEY && !env.VITE_OPENWEATHERMAP_API_KEY) {
  console.error('No OpenWeather key in .env; aborting');
  process.exit(2);
}

import('./src/services/api.js').then(async ({ fetchOneCall }) => {
  try {
    const res = await fetchOneCall(28.7041, 77.1025);
    console.log('fetchOneCall result: hourly.length =', res.data.hourly?.length, 'current.uvi =', res.data.current?.uvi ?? null);
    console.log('sample hourly[0]:', (({dt,temp,feels_like,apparent_temperature,weather})=>({dt,temp,feels_like,apparent_temperature,weather}))(res.data.hourly?.[0]||{}));
  } catch (err) {
    console.error('fetchOneCall failed:', err.response?.status, err.response?.data || err.message);
    process.exit(1);
  }
}).catch((e)=>{ console.error('import failed', e); process.exit(1); });
