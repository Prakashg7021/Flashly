from typing import Any

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_session
from app.repositories.news_repository import NewsRepository
from app.services.news_fetcher_service import fetch_and_store_news


router = APIRouter(
    prefix="/news",
    tags=["news"]
)



def response(article):
    return {
        "id": article.id,
        "title": article.title,
        "summary": article.summary,
        "category": article.category,
        "source_url": article.source_url,
        "source_name": article.source_name,
        "image_url": article.image_url,
        "published_at": article.published_at,
    }



@router.get("")
async def get_news(
    session: AsyncSession = Depends(get_session)
) -> dict[str, Any]:

    repo = NewsRepository(session)

    articles = await repo.get_all()

    return {
        "success": True,
        "data": [
            response(article)
            for article in articles
        ]
    }


@router.post("/fetch")
async def fetch_news(
    category: str | None = None,
    query: str | None = None,
    session: AsyncSession = Depends(get_session),
) -> dict[str, Any]:

    result = await fetch_and_store_news(
        session=session,
        category=category,
        query=query,
    )

    return {
        "success": True,
        "message": "News fetched and stored",
        "data": result,
    }