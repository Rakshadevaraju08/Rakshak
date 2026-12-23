from unittest.mock import MagicMock, Mock

from fastapi import FastAPI, HTTPException, Query
from fastapi.testclient import TestClient
from sqlalchemy.exc import OperationalError

from app.core.errors import register_exception_handlers
from app.main import app, engine

client = TestClient(app)


def test_health_check_when_database_is_healthy(monkeypatch) -> None:
    connection_context = MagicMock()
    connection = connection_context.__enter__.return_value
    connect = Mock(return_value=connection_context)
    monkeypatch.setattr(engine, "connect", connect)

    response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}
    connect.assert_called_once_with()
    assert str(connection.execute.call_args.args[0]) == "SELECT 1"
    connection_context.__exit__.assert_called_once()


def test_health_check_when_database_is_unavailable(monkeypatch) -> None:
    connect = Mock(
        side_effect=OperationalError("SELECT 1", {}, Exception("database unavailable"))
    )
    monkeypatch.setattr(engine, "connect", connect)

    response = client.get("/health")

    assert response.status_code == 503
    assert response.json() == {
        "error": {
            "code": "HTTP_ERROR",
            "message": "Service Unavailable",
            "details": [],
        }
    }


def test_health_check_closes_connection_when_query_fails(monkeypatch) -> None:
    connection_context = MagicMock()
    connection = connection_context.__enter__.return_value
    connection.execute.side_effect = OperationalError(
        "SELECT 1", {}, Exception("query failed")
    )
    connect = Mock(return_value=connection_context)
    monkeypatch.setattr(engine, "connect", connect)

    response = client.get("/health")

    assert response.status_code == 503
    assert response.json() == {
        "error": {
            "code": "HTTP_ERROR",
            "message": "Service Unavailable",
            "details": [],
        }
    }
    connection_context.__exit__.assert_called_once()


def create_error_test_client() -> TestClient:
    test_app = FastAPI()
    register_exception_handlers(test_app)

    @test_app.get("/validation")
    def validation_endpoint(count: int = Query(ge=1)) -> dict[str, int]:
        return {"count": count}

    @test_app.get("/http-error")
    def http_error_endpoint() -> None:
        raise HTTPException(
            status_code=418,
            detail="internal token=must-not-be-returned",
            headers={"X-Error-Header": "preserved"},
        )

    @test_app.get("/unexpected-error")
    def unexpected_error_endpoint() -> None:
        raise RuntimeError("internal token=must-not-be-returned")

    return TestClient(test_app, raise_server_exceptions=False)


def test_validation_error_uses_shared_api_contract() -> None:
    response = create_error_test_client().get("/validation", params={"count": 0})

    assert response.status_code == 422
    assert response.json() == {
        "error": {
            "code": "VALIDATION_ERROR",
            "message": "Request validation failed.",
            "details": [
                {
                    "field": "count",
                    "issue": "Value is below the allowed minimum.",
                }
            ],
        }
    }


def test_http_exception_preserves_status_and_headers_without_detail() -> None:
    response = create_error_test_client().get("/http-error")

    assert response.status_code == 418
    assert response.headers["x-error-header"] == "preserved"
    assert response.json() == {
        "error": {
            "code": "HTTP_ERROR",
            "message": "I'm a Teapot",
            "details": [],
        }
    }
    assert "must-not-be-returned" not in response.text


def test_unexpected_exception_does_not_expose_internal_details() -> None:
    response = create_error_test_client().get("/unexpected-error")

    assert response.status_code == 500
    assert response.json() == {
        "error": {
            "code": "INTERNAL_SERVER_ERROR",
            "message": "An unexpected error occurred.",
            "details": [],
        }
    }
    assert "must-not-be-returned" not in response.text
