import json
from typing import Any, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.routes.auth import get_current_user
from app.db.models.user import User
from app.db.session import get_session
from app.repositories.news_repository import NewsRepository
from app.repositories.saved_article_repository import SavedArticleRepository
from app.services.news_fetcher_service import fetch_and_store_news
from app.repositories.read_history_repository import ReadHistoryRepository

router = APIRouter(
    prefix="/news",
    tags=["news"]
)



def response(article):
    try:
        key_points = json.loads(article.key_points) if article.key_points else []
    except (TypeError, ValueError):
        key_points = []

    return {
        "id": article.id,
        "title": article.title,
        "summary": article.summary,
        "category": article.category,
        "source_url": article.source_url,
        "source_name": article.source_name,
        "image_url": article.image_url,
        "published_at": article.published_at,
        "key_points": key_points,
    }



@router.get("")
async def get_news(
    category: Optional[str] = Query(None, description="Filter by category"),
    search: Optional[str] = Query(None, description="Search in title and summary"),
    page: int = Query(1, ge=1),
    limit: int = Query(12, ge=1, le=50),
    session: AsyncSession = Depends(get_session),
) -> dict[str, Any]:

    repo = NewsRepository(session)

    articles, total = await repo.get_filtered(
        category=category,
        search=search,
        page=page,
        limit=limit,
    )

    total_pages = (total + limit - 1) // limit if limit else 1

    return {
        "success": True,
        "data": [response(article) for article in articles],
        "pagination": {
            "page": page,
            "limit": limit,
            "total": total,
            "total_pages": total_pages,
            "has_next": page < total_pages,
        },
    }


@router.get("/categories")
async def get_categories(
    session: AsyncSession = Depends(get_session),
) -> dict[str, Any]:

    repo = NewsRepository(session)
    categories = await repo.get_categories()

    return {
        "success": True,
        "data": categories,
    }

@router.get("/for-you")
async def get_personalized_news(
    page: int = Query(1, ge=1),
    limit: int = Query(12, ge=1, le=50),
    current_user: User = Depends(get_current_user),
    session: AsyncSession = Depends(get_session),
) -> dict[str, Any]:

    repo = NewsRepository(session)

    preferred = (
        current_user.preferred_categories.split(",")
        if current_user.preferred_categories
        else []
    )

    if not preferred:
        articles, total = await repo.get_filtered(page=page, limit=limit)
    else:
        articles, total = await repo.get_filtered(
            categories=preferred, page=page, limit=limit
        )

    total_pages = (total + limit - 1) // limit if limit else 1

    return {
        "success": True,
        "data": [response(article) for article in articles],
        "personalized": bool(preferred),
        "pagination": {
            "page": page,
            "limit": limit,
            "total": total,
            "total_pages": total_pages,
            "has_next": page < total_pages,
        },
    }
    
@router.get("/saved/list")
async def list_saved_articles(
    current_user: User = Depends(get_current_user),
    session: AsyncSession = Depends(get_session),
) -> dict[str, Any]:

    repo = SavedArticleRepository(session)
    articles = await repo.get_saved_articles(current_user.id)

    return {
        "success": True,
        "data": [response(article) for article in articles],
    }


@router.get("/saved/ids")
async def list_saved_ids(
    current_user: User = Depends(get_current_user),
    session: AsyncSession = Depends(get_session),
) -> dict[str, Any]:

    repo = SavedArticleRepository(session)
    ids = await repo.get_saved_article_ids(current_user.id)

    return {
        "success": True,
        "data": ids,
    }

@router.get("/history/list")
async def get_read_history(
    current_user: User = Depends(get_current_user),
    session: AsyncSession = Depends(get_session),
) -> dict[str, Any]:

    repo = ReadHistoryRepository(session)
    rows = await repo.get_history(current_user.id)

    return {
        "success": True,
        "data": [
            {**response(article), "read_at": read_at}
            for article, read_at in rows
        ],
    }


@router.get("/history/count")
async def get_read_count(
    current_user: User = Depends(get_current_user),
    session: AsyncSession = Depends(get_session),
) -> dict[str, Any]:

    repo = ReadHistoryRepository(session)
    count = await repo.get_read_count(current_user.id)

    return {
        "success": True,
        "data": {"count": count},
    }


@router.post("/{article_id}/read")
async def mark_article_read(
    article_id: int,
    current_user: User = Depends(get_current_user),
    session: AsyncSession = Depends(get_session),
) -> dict[str, Any]:

    repo = ReadHistoryRepository(session)
    await repo.mark_read(current_user.id, article_id)

    return {
        "success": True,
        "message": "Marked as read",
    }

@router.get("/{article_id}")
async def get_article(
    article_id: int,
    session: AsyncSession = Depends(get_session),
) -> dict[str, Any]:

    repo = NewsRepository(session)
    article = await repo.get_by_id(article_id)

    if not article:
        raise HTTPException(status_code=404, detail={"success": False, "message": "Article not found"})

    return {
        "success": True,
        "data": response(article),
    }


@router.post("/{article_id}/save")
async def save_article(
    article_id: int,
    current_user: User = Depends(get_current_user),
    session: AsyncSession = Depends(get_session),
) -> dict[str, Any]:

    repo = SavedArticleRepository(session)
    await repo.save(current_user.id, article_id)

    return {
        "success": True,
        "message": "Article saved",
    }


@router.delete("/{article_id}/save")
async def unsave_article(
    article_id: int,
    current_user: User = Depends(get_current_user),
    session: AsyncSession = Depends(get_session),
) -> dict[str, Any]:

    repo = SavedArticleRepository(session)
    removed = await repo.unsave(current_user.id, article_id)

    return {
        "success": True,
        "message": "Article removed from saved" if removed else "Article was not saved",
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