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


    async def create(
        self,
        title: str,
        summary: str,
        category: str
    ):

        article = NewsArticle(
            title=title,
            summary=summary,
            category=category
        )

        self.session.add(article)

        await self.session.commit()
        await self.session.refresh(article)

        return article