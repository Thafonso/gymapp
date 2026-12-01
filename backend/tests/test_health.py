"""Verifica que a API sobe e consegue falar com o banco."""

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health_reports_database_state() -> None:
    response = client.get("/api/v1/health")

    assert response.status_code == 200
    body = response.json()
    assert body["database"] in {"up", "down"}
    assert body["status"] in {"ok", "degraded"}


def test_health_is_ok_when_database_is_reachable() -> None:
    body = client.get("/api/v1/health").json()

    # Requer o container do docker compose rodando.
    assert body == {"status": "ok", "database": "up"}
