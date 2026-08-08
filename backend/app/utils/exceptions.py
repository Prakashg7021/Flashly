from fastapi import Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException
from starlette.status import HTTP_500_INTERNAL_SERVER_ERROR

from app.core.logger import logger


def _build_error_payload(message: str, details: object | None = None) -> dict[str, object]:
    payload: dict[str, object] = {"success": False, "message": message}
    if details is not None:
        payload["details"] = details
    return payload


# def validation_exception_handler(request: Request, exc: RequestValidationError) -> JSONResponse:
#     logger.warning("Validation error on %s %s", request.method, request.url)
#     return JSONResponse(status_code=422, content=_build_error_payload("Validation failed", exc.errors()))

def validation_exception_handler(request: Request, exc: RequestValidationError) -> JSONResponse:
    logger.warning("Validation error on %s %s", request.method, request.url)

    details = []
    for error in exc.errors():
        error["ctx"] = {
            key: str(value)
            for key, value in error.get("ctx", {}).items()
        }
        details.append(error)

    return JSONResponse(
        status_code=422,
        content=_build_error_payload(
            "Validation failed",
            details
        )
    )
def http_exception_handler(request: Request, exc: StarletteHTTPException) -> JSONResponse:
    logger.warning("HTTP exception on %s %s: %s", request.method, request.url, exc.detail)
    if isinstance(exc.detail, dict):
        payload = exc.detail
    elif isinstance(exc.detail, str):
        payload = _build_error_payload(exc.detail)
    else:
        payload = _build_error_payload("Request failed")
    return JSONResponse(status_code=exc.status_code, content=payload)


def unexpected_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    logger.exception("Unexpected exception on %s %s", request.method, request.url)
    return JSONResponse(
        status_code=HTTP_500_INTERNAL_SERVER_ERROR,
        content=_build_error_payload("Internal Server Error"),
    )
