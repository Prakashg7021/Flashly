from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models.news import NewsArticle
from app.db.models.read_history import ReadHistory


class ReadHistoryRepository:

    def __init__(self, session: AsyncSession):
        self.session = session


    async def mark_read(self, user_id: int, article_id: int) -> ReadHistory:
        existing = await self.session.execute(
            select(ReadHistory).where(
                ReadHistory.user_id == user_id,
                ReadHistory.article_id == article_id,
            )
        )
        row = existing.scalar_one_or_none()

        if row:
            row.read_at = func.now()
            await self.session.commit()
            await self.session.refresh(row)
            return row

        entry = ReadHistory(user_id=user_id, article_id=article_id)
        self.session.add(entry)
        await self.session.commit()
        await self.session.refresh(entry)
        return entry


    async def get_history(self, user_id: int):
        result = await self.session.execute(
            select(NewsArticle, ReadHistory.read_at)
            .join(ReadHistory, ReadHistory.article_id == NewsArticle.id)
            .where(ReadHistory.user_id == user_id)
            .order_by(ReadHistory.read_at.desc())
        )
        return result.all()


    async def get_read_count(self, user_id: int) -> int:
        result = await self.session.execute(
            select(func.count(ReadHistory.id)).where(ReadHistory.user_id == user_id)
        )
        return result.scalar_one()