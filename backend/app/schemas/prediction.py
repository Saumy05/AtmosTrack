from datetime import datetime
from typing import List

from pydantic import BaseModel, Field


class PredictionRequest(BaseModel):
    temps: List[float] = Field(..., min_length=1, description="Historical temperature series")


class PredictionResponse(BaseModel):
    predictions: List[float]
    generated_at: datetime
