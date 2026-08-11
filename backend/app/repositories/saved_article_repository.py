from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models.news import NewsArticle
from app.db.models.saved_article import SavedArticle


class SavedArticleRepository:

    def __init__(self, session: AsyncSession):
        self.session = session


    async def save(self, user_id: int, article_id: int) -> SavedArticle:
        existing = await self.session.execute(
            select(SavedArticle).where(
                SavedArticle.user_id == user_id,
                SavedArticle.article_id == article_id,
            )
        )
        existing_row = existing.scalar_one_or_none()

        if existing_row:
            return existing_row

        saved = SavedArticle(user_id=user_id, article_id=article_id)
        self.session.add(saved)
        await self.session.commit()
        await self.session.refresh(saved)
        return saved


    async def unsave(self, user_id: int, article_id: int) -> bool:
        result = await self.session.execute(
            select(SavedArticle).where(
                SavedArticle.user_id == user_id,
                SavedArticle.article_id == article_id,
            )
        )
        row = result.scalar_one_or_none()

        if not row:
            return False

        await self.session.delete(row)
        await self.session.commit()
        return True


    async def get_saved_articles(self, user_id: int):
        result = await self.session.execute(
            select(NewsArticle)
            .join(SavedArticle, SavedArticle.article_id == NewsArticle.id)
            .where(SavedArticle.user_id == user_id)
            .order_by(SavedArticle.saved_at.desc())
        )
        return result.scalars().all()


    async def get_saved_article_ids(self, user_id: int) -> list[int]:
        result = await self.session.execute(
            select(SavedArticle.article_id).where(SavedArticle.user_id == user_id)
        )
        return [row[0] for row in result.all()]