from fastapi import APIRouter

from app.api.routes.auth import router as auth_router
from app.api.routes.news import router as news_router


router = APIRouter(prefix="/api")

router.include_router(auth_router)
router.include_router(news_router)