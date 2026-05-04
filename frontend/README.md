# AtmosTrack Frontend

React + Vite dashboard for Indian weather visualization.

## Features

- city browser and search suggestions
- current weather panel with metrics
- hourly chart (actual vs feels-like)
- UV index panel
- AQI panel
- 5-day forecast panel
- historical/trends/map tabs

## Tech Stack

- React 18
- Vite 5
- axios
- Recharts + Chart.js
- react-leaflet
- framer-motion

## Environment

Create `frontend/.env` from `.env.example`:

```env
VITE_API_URL=http://localhost:8000
VITE_OPENWEATHER_KEY=your_openweather_api_key_here
VITE_OPENWEATHERMAP_API_KEY=your_openweather_api_key_here
VITE_USE_MOCK_ONECALL=0
```

Notes:

- `VITE_OPENWEATHER_KEY` and `VITE_OPENWEATHERMAP_API_KEY` are interchangeable.
- `VITE_USE_MOCK_ONECALL=1` forces local mock One Call data in the weather panel.

## Install and Run

```bash
cd frontend
npm install
npm run dev
```

From repo root:

```bash
npm --prefix frontend run dev -- --host 0.0.0.0
```

Build production bundle:

```bash
cd frontend
npm run build
```

Preview production bundle:

```bash
cd frontend
npm run preview
```

## OpenWeather One Call Behavior

The app fetches One Call data in this order:

1. `/data/3.0/onecall`
2. fallback to `/data/2.5/onecall`
3. fallback to generated local mock data based on selected location

This ensures hourly chart and UV panels continue rendering even when API key permissions are limited.

## Data Sources Used by Frontend

- Backend API (`VITE_API_URL`) for:
	- historical data
	- trends
	- tracked cities
	- AQI (through backend endpoint)
	- forecast (through backend endpoint)
- Direct OpenWeather API calls for:
	- current weather (`/data/2.5/weather`)
	- geocoding suggestions (`/geo/1.0/direct`)
	- One Call (`/data/3.0/onecall` with fallbacks)

## Troubleshooting

### `npm run dev` fails with ENOENT from repo root

Use:

```bash
npm --prefix frontend run dev -- --host 0.0.0.0
```

### Hourly chart or UV panel empty

- Check frontend API key env vars.
- Check One Call subscription permissions.
- Temporarily set `VITE_USE_MOCK_ONECALL=1` to verify UI rendering.

### Too many 401 logs in console

- Use a valid OpenWeather key with One Call permissions, or
- temporarily run in mock mode while developing UI.