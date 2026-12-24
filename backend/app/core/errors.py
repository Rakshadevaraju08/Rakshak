from http import HTTPStatus
import logging

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

logger = logging.getLogger(__name__)

_REQUEST_LOCATION_PREFIXES = {"body", "query", "path", "header", "cookie"}
_VALIDATION_ISSUES = {
    "greater_than": "Value is below the allowed minimum.",
    "greater_than_equal": "Value is below the allowed minimum.",
    "less_than": "Value exceeds the allowed maximum.",
    "less_than_equal": "Value exceeds the allowed maximum.",
    "missing": "Field is required.",
}


def _validation_details(exc: RequestValidationError) -> list[dict[str, str]]:
    details = []
    for error in exc.errors():
        location = error.get("loc", ())
        if location and str(location[0]) in _REQUEST_LOCATION_PREFIXES:
            field_parts = [str(part) for part in location[1:]]
        else:
            field_parts = [str(part) for part in location]
        details.append(
            {
                "field": ".".join(field_parts) or "request",
                "issue": _VALIDATION_ISSUES.get(
                    str(error.get("type")), "Invalid value."
                ),
            }
        )
    return details


def register_exception_handlers(app: FastAPI) -> None:
    @app.exception_handler(StarletteHTTPException)
    async def handle_http_exception(
        request: Request, exc: StarletteHTTPException
    ) -> JSONResponse:
        try:
            message = HTTPStatus(exc.status_code).phrase
        except ValueError:
            message = "HTTP request failed."
        return JSONResponse(
            status_code=exc.status_code,
            content={
                "error": {
                    "code": "HTTP_ERROR",
                    "message": message,
                    "details": [],
                }
            },
            headers=exc.headers,
        )

    @app.exception_handler(RequestValidationError)
    async def handle_validation_exception(
        request: Request, exc: RequestValidationError
    ) -> JSONResponse:
        return JSONResponse(
            status_code=422,
            content={
                "error": {
                    "code": "VALIDATION_ERROR",
                    "message": "Request validation failed.",
                    "details": _validation_details(exc),
                }
            },
        )

    @app.exception_handler(Exception)
    async def handle_unexpected_exception(
        request: Request, exc: Exception
    ) -> JSONResponse:
        # Log only safe request metadata and exception type (no raw query, body, SQL, or tokens).
        logger.error(
            "Unhandled %s for %s %s",
            type(exc).__name__,
            request.method,
            request.url.path,
        )
        return JSONResponse(
            status_code=500,
            content={
                "error": {
                    "code": "INTERNAL_SERVER_ERROR",
                    "message": "An unexpected error occurred.",
                    "details": [],
                }
            },
        )
