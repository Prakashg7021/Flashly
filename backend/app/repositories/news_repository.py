from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models.news import NewsArticle


class NewsRepository:

    def __init__(self, session: AsyncSession):
        self.session = session


    async def get_all(self):
        result = await self.session.execute(
            select(NewsArticle).order_by(NewsArticle.id.desc())
        )

        return result.scalars().all()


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
    ):

        article = NewsArticle(
            title=title,
            summary=summary,
            category=category,
            source_url=source_url,
            source_name=source_name,
            image_url=image_url,
            published_at=published_at,
        )

        self.session.add(article)

        await self.session.commit()
        await self.session.refresh(article)

        return article