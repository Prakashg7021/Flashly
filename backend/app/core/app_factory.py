from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.exceptions import RequestValidationError
from starlette.exceptions import HTTPException as StarletteHTTPException
from app.services.scheduler_service import start_scheduler, stop_scheduler
from app.api import router as api_router
from app.api.routes.health import router as health_router
from app.config.settings import settings
from app.core.logger import logger, setup_logging
from app.middleware.cors import add_cors_middleware
from app.middleware.request_id import RequestIDMiddleware
from app.middleware.request_timer import RequestTimerMiddleware
from app.utils.exceptions import (
    http_exception_handler,
    unexpected_exception_handler,
    validation_exception_handler,
)

from app.db.base import Base
from app.db.session import engine
from app.db.models import user
from app.db.models import news
from app.db.models import saved_article
from app.db.models import read_history 
# @asynccontextmanager
# async def lifespan(app: FastAPI):
#     setup_logging()
#     logger.info("Starting %s", settings.app_name)
#     yield
#     logger.info("Shutting down %s", settings.app_name)
@asynccontextmanager
async def lifespan(app: FastAPI):
    setup_logging()
    logger.info("Starting %s", settings.app_name)

    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    logger.info("Database tables created")

    start_scheduler()

    yield

    stop_scheduler()
    logger.info("Shutting down %s", settings.app_name)

# @asynccontextmanager
# async def lifespan(app: FastAPI):
#     setup_logging()
#     logger.info("Starting %s", settings.app_name)

#     async with engine.begin() as conn:
#         await conn.run_sync(Base.metadata.create_all)

#     logger.info("Database tables created")

#     yield

#     logger.info("Shutting down %s", settings.app_name)
def create_app() -> FastAPI:
    app = FastAPI(
        title=settings.app_name,
        version=settings.app_version,
        description="AI-powered news platform API foundation.",
        debug=settings.debug,
        docs_url="/docs",
        redoc_url="/redoc",
        openapi_url="/openapi.json",
        lifespan=lifespan,
    )

    add_cors_middleware(app)
    app.add_middleware(RequestIDMiddleware)
    app.add_middleware(RequestTimerMiddleware)

    app.include_router(health_router)
    app.include_router(api_router)

    app.add_exception_handler(RequestValidationError, validation_exception_handler)
    app.add_exception_handler(StarletteHTTPException, http_exception_handler)
    app.add_exception_handler(Exception, unexpected_exception_handler)

    return app
