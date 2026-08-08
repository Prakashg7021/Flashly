from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from app.db.models.user import User


class UserRepository:
    _memory_store: dict[str, User] = {}

    def __init__(self, session: AsyncSession | None = None):
        self.session = session

    async def get_by_email(self, email: str) -> User | None:
        normalized_email = email.lower()
        if self.session is None:
            return self._memory_store.get(normalized_email)
        result = await self.session.execute(select(User).where(User.email == normalized_email))
        return result.scalar_one_or_none()

    async def create(self, user: User) -> User:
        if self.session is None:
            self._memory_store[user.email.lower()] = user
            return user
        self.session.add(user)
        await self.session.commit()
        await self.session.refresh(user)
        return user

    async def update(self, user: User) -> User:
        if self.session is None:
            self._memory_store[user.email.lower()] = user
            return user
        self.session.add(user)
        await self.session.commit()
        await self.session.refresh(user)
        return user
