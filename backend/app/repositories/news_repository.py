from typing import Optional

from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models.news import NewsArticle


class NewsRepository:

    def __init__(self, session: AsyncSession):
        self.session = session


    async def get_filtered(
        self,
        category: Optional[str] = None,
        categories: Optional[list[str]] = None,
        search: Optional[str] = None,
        page: int = 1,
        limit: int = 12,
    ):
        query = select(NewsArticle)

        if categories:
            query = query.where(NewsArticle.category.in_(categories))
        elif category:
            query = query.where(NewsArticle.category.ilike(category))

        if search:
            like_pattern = f"%{search}%"
            query = query.where(
                or_(
                    NewsArticle.title.ilike(like_pattern),
                    NewsArticle.summary.ilike(like_pattern),
                    NewsArticle.category.ilike(like_pattern),
                )
            )

        count_query = select(func.count()).select_from(query.subquery())
        total_result = await self.session.execute(count_query)
        total = total_result.scalar_one()

        offset = (page - 1) * limit

        query = query.order_by(
            NewsArticle.published_at.desc().nullslast(),
            NewsArticle.id.desc(),
        )
        query = query.offset(offset).limit(limit)

        result = await self.session.execute(query)
        articles = result.scalars().all()

        return articles, total


    async def get_categories(self):
        result = await self.session.execute(
            select(NewsArticle.category)
            .where(NewsArticle.category.is_not(None))
            .distinct()
        )
        return [row[0] for row in result.all() if row[0]]


    async def get_by_id(self, article_id: int):
        return await self.session.get(NewsArticle, article_id)


    async def exists_by_url(self, source_url: str) -> bool:
        result = await self.session.execute(
            select(NewsArticle.id).where(NewsArticle.source_url == source_url)
        )
        return result.scalar_one_or_none() is not None


    async def create(
        self,
        title: str,
        summary: str,
        category: str,
        source_url: str,
        source_name: str | None = None,
        image_url: str | None = None,
        published_at=None,
        key_points: str | None = None,
    ):

        article = NewsArticle(
            title=title,
            summary=summary,
            category=category,
            source_url=source_url,
            source_name=source_name,
            image_url=image_url,
            published_at=published_at,
            key_points=key_points,
        )

        self.session.add(article)

        await self.session.commit()
        await self.session.refresh(article)

        return article