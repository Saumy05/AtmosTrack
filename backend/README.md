# AtmosTrack Backend

FastAPI backend for weather ingestion, persistence, analytics, and city metadata.

## Responsibilities

- fetch current weather, AQI, and forecast from OpenWeather
- enforce India-only city rules for weather and forecast endpoints
- store historical weather records in MongoDB
- expose trends and city-level statistics via aggregation pipelines
- cache upstream API calls using Redis
- run scheduled background updates

## Requirements

- Python 3.10+
- OpenWeather API key
- MongoDB (local or Atlas)
- Redis

## Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

Edit `backend/.env`:

```env
OPENWEATHERMAP_API_KEY=your_api_key_here
MONGO_URL=mongodb://localhost:27017
MONGO_DB_NAME=atmos_db
REDIS_URL=redis://localhost:6379/0
CORS_ORIGINS=["http://localhost:5173","http://localhost:3000"]
```

## Run

```bash
uvicorn app.main:app --reload --port 8000
```

Useful URLs:

- API root: `http://localhost:8000/`
- health: `http://localhost:8000/health`
- Swagger docs: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

## API Endpoints

Base path: `/api/weather`

- `GET /current?city=Delhi`: fetch and persist current weather record
- `GET /historical?city=Delhi&days=7`: historical records (days range: 1-30)
- `GET /trends?city=Delhi&days=7`: daily trend metrics (days range: 1-30)
- `GET /cities`: tracked city list
- `GET /stats/{city}`: all-time city stats
- `DELETE /city/{city}`: delete all records for a city
- `GET /aqi?lat=..&lon=..`: AQI by coordinates
- `GET /forecast?city=Delhi`: 5-day/3-hour forecast
- `GET /india/cities`: static curated list of Indian cities
- `GET /search?q=del`: quick suggestion list from curated cities

## Data and Caching Notes

- Redis caches OpenWeather upstream responses to reduce latency and API usage.
- MongoDB stores weather snapshots used for historical charts and trends.
- Scheduler starts with app lifespan and stops on shutdown.
 - The background scheduler forces a refresh of upstream data when running (bypasses Redis cache) to keep cached records fresh.

## Development Commands

Run tests:

```bash
cd backend
pytest -q
```

## Troubleshooting

### Invalid API key (`401`)

- Verify `OPENWEATHERMAP_API_KEY` in `backend/.env`.
- Confirm key is active in your OpenWeather account.

### MongoDB connection error

- Check `MONGO_URL` and network access.
- For Atlas, ensure IP allowlist and credentials are valid.

### Redis unavailable

- Start Redis locally or via Docker Compose.
- Verify `REDIS_URL` format (example: `redis://localhost:6379/0`).
