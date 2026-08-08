from typing import Any

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_session
from app.repositories.news_repository import NewsRepository


router = APIRouter(
    prefix="/news",
    tags=["news"]
)



def response(article):
    return {
        "id": article.id,
        "title": article.title,
        "summary": article.summary,
        "category": article.category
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