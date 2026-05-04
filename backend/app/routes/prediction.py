from fastapi import APIRouter

from app.schemas.prediction import PredictionRequest, PredictionResponse
from app.services.prediction import generated_at_now, predict_temperatures


router = APIRouter(tags=["prediction"])


@router.post("/predict", response_model=PredictionResponse, summary="Predict next 5 temperatures")
async def predict(request: PredictionRequest):
    predictions = predict_temperatures(request.temps)
    return PredictionResponse(predictions=predictions, generated_at=generated_at_now())
