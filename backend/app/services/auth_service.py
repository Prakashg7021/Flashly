from app.security import get_password_hash, verify_password
from app.repositories.user_repository import UserRepository


class AuthService:
    def __init__(self, user_repository: UserRepository):
        self.user_repository = user_repository

    async def authenticate(self, email: str, password: str) -> bool:
        user = await self.user_repository.get_by_email(email)
        if not user:
            return False
        return verify_password(password, user.hashed_password)

    async def create_user(self, email: str, password: str) -> str:
        hashed_password = get_password_hash(password)
        return hashed_password
