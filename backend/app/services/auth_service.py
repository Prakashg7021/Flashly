from app.db.models.user import User
from app.repositories.user_repository import UserRepository
from app.security import get_password_hash, verify_password


class AuthService:
    def __init__(self, user_repository: UserRepository):
        self.user_repository = user_repository

    async def authenticate(self, email: str, password: str) -> User | None:
        user = await self.user_repository.get_by_email(email)
        if not user:
            return None
        if not verify_password(password, user.hashed_password):
            return None
        return user

    async def create_user(self, email: str, password: str, full_name: str | None = None) -> User:
        hashed_password = get_password_hash(password)
        user = User(email=email.lower(), hashed_password=hashed_password, full_name=full_name)
        return await self.user_repository.create(user)
