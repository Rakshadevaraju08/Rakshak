import pytest
from fastapi import Depends, FastAPI
from fastapi.testclient import TestClient
from pydantic import ValidationError

from app.core.errors import register_exception_handlers
from app.core.pagination import (
    DEFAULT_LIMIT,
    DEFAULT_PAGE,
    MAX_LIMIT,
    PaginatedResponse,
    PaginationParams,
    get_pagination_params,
    paginate_items,
)


def _create_pagination_test_client() -> TestClient:
    test_app = FastAPI()
    register_exception_handlers(test_app)

    @test_app.get("/items", response_model=PaginatedResponse[str])
    def list_items(
        params: PaginationParams = Depends(get_pagination_params),
    ) -> PaginatedResponse[str]:
        all_items = [f"item-{i}" for i in range(1, 5)]
        window = all_items[params.offset : params.offset + params.limit]
        return paginate_items(window, total=len(all_items), params=params)

    return TestClient(test_app)


def test_pagination_defaults_and_offset() -> None:
    params = PaginationParams()
    assert params.page == DEFAULT_PAGE == 1
    assert params.limit == DEFAULT_LIMIT == 20
    assert params.offset == 0

    assert PaginationParams(page=2, limit=20).offset == 20
    assert PaginationParams(page=3, limit=15).offset == 30
    assert PaginationParams(page=1, limit=MAX_LIMIT).offset == 0


@pytest.mark.parametrize(
    ("page", "limit"),
    [
        (0, 20),
        (-1, 20),
        (1, 0),
        (1, -5),
        (1, MAX_LIMIT + 1),
    ],
)
def test_pagination_rejects_invalid_params(page: int, limit: int) -> None:
    with pytest.raises(ValidationError):
        PaginationParams(page=page, limit=limit)


def test_paginate_items_empty_and_response_structure() -> None:
    params = PaginationParams(page=2, limit=10)
    response = paginate_items([], total=0, params=params)
    assert response.model_dump() == {
        "items": [],
        "total": 0,
        "page": 2,
        "limit": 10,
    }

    with pytest.raises(ValidationError):
        paginate_items([], total=-1, params=params)


def test_pagination_dependency_and_error_contract() -> None:
    client = _create_pagination_test_client()

    ok = client.get("/items")
    assert ok.status_code == 200
    assert ok.json() == {
        "items": ["item-1", "item-2", "item-3", "item-4"],
        "total": 4,
        "page": 1,
        "limit": 20,
    }

    page_two = client.get("/items", params={"page": 2, "limit": 2})
    assert page_two.status_code == 200
    assert page_two.json() == {
        "items": ["item-3", "item-4"],
        "total": 4,
        "page": 2,
        "limit": 2,
    }

    invalid = client.get("/items", params={"page": 0, "limit": MAX_LIMIT + 1})
    assert invalid.status_code == 422
    body = invalid.json()
    assert body["error"]["code"] == "VALIDATION_ERROR"
    assert body["error"]["details"] == [
        {"field": "page", "issue": "Value is below the allowed minimum."},
        {"field": "limit", "issue": "Value exceeds the allowed maximum."},
    ]
