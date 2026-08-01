import time

from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request


class RequestTimerMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        start_time = time.perf_counter()
        response = await call_next(request)
        duration_ms = round((time.perf_counter() - start_time) * 1000, 3)
        response.headers["X-Process-Time-ms"] = str(duration_ms)
        return response
