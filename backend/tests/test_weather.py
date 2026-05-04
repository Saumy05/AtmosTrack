import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_read_root():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json()["message"] == "Atmospheric Data Processing API"

def test_health_check():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "healthy"}

def test_get_india_cities():
    response = client.get("/api/weather/india/cities")
    assert response.status_code == 200
    assert isinstance(response.json(), list)
    assert len(response.json()) > 0
    assert response.json()[0]["name"] == "Delhi"


def test_predict_endpoint_returns_five_values():
    response = client.post("/predict", json={"temps": [28.0, 28.4, 29.1, 29.6, 30.2]})
    assert response.status_code == 200
    body = response.json()
    assert len(body["predictions"]) == 5
    assert body["predictions"][0] <= body["predictions"][-1]

# More complex tests would require mocking the DB and OWM API
# which is recommended for a real "next level" project.
