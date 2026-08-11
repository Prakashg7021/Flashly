from datetime import datetime
import json
import httpx
from sqlalchemy.ext.asyncio import AsyncSession

from app.config.settings import settings
from app.repositories.news_repository import NewsRepository
from app.services.gemini_service import rewrite_article


def _parse_published_at(value: str | None) -> datetime | None:
    if not value:
        return None
    try:
        # NewsAPI returns ISO format like '2026-08-09T01:25:50Z'
        return datetime.fromisoformat(value.replace("Z", "+00:00"))
    except ValueError:
        return None


async def fetch_and_store_news(
    session: AsyncSession,
    category: str | None = None,
    query: str | None = None,
    page_size: int = 10,
) -> dict:
    if not settings.newsapi_key:
        raise RuntimeError("NEWSAPI_KEY is not configured")

    params = {
        "apiKey": settings.newsapi_key,
        "language": "en",
        "pageSize": page_size,
    }

    if query:
        endpoint = f"{settings.newsapi_base_url}/everything"
        params["q"] = query
    else:
        endpoint = f"{settings.newsapi_base_url}/top-headlines"
        params["country"] = "us"
        if category:
            params["category"] = category

    async with httpx.AsyncClient(timeout=30) as client:
        response = await client.get(endpoint, params=params)
        response.raise_for_status()
        data = response.json()

    repo = NewsRepository(session)

    saved_count = 0
    skipped_count = 0

    for item in data.get("articles", []):
        source_url = item.get("url")

        if not source_url:
            continue

        if await repo.exists_by_url(source_url):
            skipped_count += 1
            continue

        rewritten = rewrite_article(
            title=item.get("title") or "",
            description=item.get("description"),
            content=item.get("content"),
        )

        await repo.create(
            title=rewritten["title"],
            summary=rewritten["summary"],
            category=category or "general",
            source_url=source_url,
            source_name=(item.get("source") or {}).get("name"),
            image_url=item.get("urlToImage"),
            published_at=_parse_published_at(item.get("publishedAt")),
            key_points=json.dumps(rewritten.get("key_points", [])),
        )

        saved_count += 1

    return {"saved": saved_count, "skipped": skipped_count}