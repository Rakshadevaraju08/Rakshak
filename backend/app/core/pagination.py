from collections.abc import Sequence
from typing import Generic, TypeVar

from fastapi import Query
from pydantic import BaseModel, ConfigDict, Field

DEFAULT_PAGE = 1
DEFAULT_LIMIT = 20
MAX_LIMIT = 100

T = TypeVar("T")


class PaginationParams(BaseModel):
    """Validated pagination parameters following the shared API contract."""

    model_config = ConfigDict(frozen=True)

    page: int = Field(default=DEFAULT_PAGE, ge=1)
    limit: int = Field(default=DEFAULT_LIMIT, ge=1, le=MAX_LIMIT)

    @property
    def offset(self) -> int:
        return (self.page - 1) * self.limit


def get_pagination_params(
    page: int = Query(default=DEFAULT_PAGE, ge=1, description="1-based page number"),
    limit: int = Query(
        default=DEFAULT_LIMIT,
        ge=1,
        le=MAX_LIMIT,
        description=f"Items per page (max {MAX_LIMIT})",
    ),
) -> PaginationParams:
    """FastAPI dependency returning validated pagination query parameters."""
    return PaginationParams(page=page, limit=limit)


class PaginatedResponse(BaseModel, Generic[T]):
    """Standard paginated response envelope."""

    items: list[T]
    total: int = Field(ge=0)
    page: int = Field(ge=1)
    limit: int = Field(ge=1, le=MAX_LIMIT)


def paginate_items(
    items: Sequence[T],
    total: int,
    params: PaginationParams,
) -> PaginatedResponse[T]:
    """Wrap a page of items with standard pagination metadata."""
    return PaginatedResponse(
        items=list(items),
        total=total,
        page=params.page,
        limit=params.limit,
    )
