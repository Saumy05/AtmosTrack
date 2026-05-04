from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import connect_to_mongo, close_mongo_connection
from app.routes.prediction import router as prediction_router
from app.routes.weather import router as weather_router
from app.scheduler import start_scheduler, stop_scheduler


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Connect to MongoDB
    await connect_to_mongo()
    # Start background scheduler
    start_scheduler()
    yield
    # Shutdown scheduler and DB
    stop_scheduler()
    await close_mongo_connection()


app = FastAPI(
    title="Atmospheric Data Processing System",
    description=(
        "A full-stack system for fetching, storing, and analyzing "
        "real-time atmospheric weather data via OpenWeatherMap."
    ),
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(weather_router)
app.include_router(prediction_router)


@app.get("/", tags=["root"])
async def root():
    return {
        "message": "Atmospheric Data Processing API",
        "version": "1.0.0",
        "docs": "/docs",
        "redoc": "/redoc",
    }


@app.get("/health", tags=["root"])
async def health():
    return {"status": "healthy"}
