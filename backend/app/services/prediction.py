from datetime import datetime, timezone
from typing import Iterable, List

from fastapi import HTTPException


def _linear_regression_fit(values: List[float]) -> tuple[float, float]:
    """Fit a simple y = mx + b line using closed-form least squares."""
    count = len(values)
    if count == 1:
        return 0.0, float(values[0])

    x_mean = (count - 1) / 2.0
    y_mean = sum(values) / count

    numerator = 0.0
    denominator = 0.0
    for index, value in enumerate(values):
        dx = index - x_mean
        dy = value - y_mean
        numerator += dx * dy
        denominator += dx * dx

    if denominator == 0:
        return 0.0, float(y_mean)

    slope = numerator / denominator
    intercept = y_mean - slope * x_mean
    return slope, intercept


def predict_temperatures(temps: Iterable[float], horizon: int = 5) -> List[float]:
    """Predict the next ``horizon`` temperatures from historical values."""
    history = [float(temp) for temp in temps if temp is not None]

    if not history:
        raise HTTPException(status_code=400, detail="At least one temperature is required.")

    if len(history) == 1:
        return [round(history[0], 2) for _ in range(horizon)]

    slope, intercept = _linear_regression_fit(history)
    start_index = len(history)

    predictions = []
    for step in range(1, horizon + 1):
        x = start_index + step - 1
        predictions.append(round((slope * x) + intercept, 2))

    return predictions


def generated_at_now() -> datetime:
    return datetime.now(timezone.utc)
