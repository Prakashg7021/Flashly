from datetime import datetime, timezone
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel, EmailStr, field_validator
from sqlalchemy.ext.asyncio import AsyncSession

from app.config.settings import settings
from app.core.logger import logger
from app.db.models.user import User
from app.db.session import get_session
from app.repositories.user_repository import UserRepository
from app.security import create_access_token, create_email_verification_token, decode_token
from app.services.auth_service import AuthService

router = APIRouter(prefix="/auth", tags=["auth"])
security = HTTPBearer(auto_error=False)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class SignupRequest(BaseModel):
    email: EmailStr
    password: str
    full_name: str | None = None

    @field_validator("password")
    @classmethod
    def validate_password(cls, value: str) -> str:
        if len(value) < 8:
            raise ValueError("Password must be at least 8 characters long")
        if not any(char.isupper() for char in value):
            raise ValueError("Password must contain at least one uppercase letter")
        if not any(char.isdigit() for char in value):
            raise ValueError("Password must contain at least one number")
        return value


class VerifyEmailRequest(BaseModel):
    token: str


class ResendVerificationRequest(BaseModel):
    email: EmailStr

class UpdateProfileRequest(BaseModel):
    full_name: str | None = None
    bio: str | None = None
    preferred_categories: list[str] | None = None


async def get_auth_service(session: AsyncSession = Depends(get_session)) -> AuthService:
    return AuthService(UserRepository(session))


async def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(security),
    auth_service: AuthService = Depends(get_auth_service),
) -> User:
    if credentials is None or not credentials.scheme.lower() == "bearer":
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail={"success": False, "message": "Authentication required"})

    try:
        payload = decode_token(credentials.credentials)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail={"success": False, "message": "Invalid token"}) from exc

    email = payload.get("sub")
    if not email:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail={"success": False, "message": "Invalid token"})

    user = await auth_service.user_repository.get_by_email(email)
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail={"success": False, "message": "User not found"})
    return user


def _success_response(message: str, data: dict[str, Any] | None = None) -> dict[str, Any]:
    return {"success": True, "message": message, "data": data or {}}


async def _send_verification_email(email: str, token: str) -> None:
    if settings.environment == "development":
        verification_url = f"http://localhost:5173/verify-email?token={token}"
        logger.info(
            "\n======== DEV EMAIL VERIFICATION ========\n"
            "  Email: %s\n"
            "  URL:   %s\n"
            "========================================",
            email,
            verification_url,
        )
    else:
        logger.info("Verification email requested for %s", email)


@router.post("/signup", status_code=status.HTTP_201_CREATED)
async def signup(payload: SignupRequest, auth_service: AuthService = Depends(get_auth_service)) -> dict[str, Any]:
    existing_user = await auth_service.user_repository.get_by_email(str(payload.email))
    if existing_user:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail={"success": False, "message": "Email already registered"})

    created_user = await auth_service.create_user(str(payload.email), payload.password, payload.full_name)
    created_user.verification_token = create_email_verification_token(str(payload.email))
    created_user.is_verified = False
    created_user.verified_at = None
    await auth_service.user_repository.update(created_user)
    await _send_verification_email(str(payload.email), created_user.verification_token)

    access_token = create_access_token(str(payload.email))
    response_data: dict[str, Any] = {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "id": created_user.id,
            "email": created_user.email,
            "full_name": created_user.full_name,
            "is_verified": created_user.is_verified,
        },
    }

    if settings.environment == "development" and created_user.verification_token:
        response_data["verification_token"] = created_user.verification_token

    return _success_response(
        "Account created successfully. Please verify your email.",
        response_data,
    )


@router.post("/login")
async def login(payload: LoginRequest, auth_service: AuthService = Depends(get_auth_service)) -> dict[str, Any]:
    user = await auth_service.authenticate(str(payload.email), payload.password)
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail={"success": False, "message": "Invalid email or password"})

    if not user.is_verified:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail={"success": False, "message": "Email verification is required before login"})

    access_token = create_access_token(user.email)
    return _success_response(
        "Login successful",
        {
            "access_token": access_token,
            "token_type": "bearer",
            "user": {
                "id": user.id,
                "email": user.email,
                "full_name": user.full_name,
                "is_verified": user.is_verified,
            },
        },
    )

@router.get("/me")
async def get_me(current_user: User = Depends(get_current_user)) -> dict[str, Any]:
    return _success_response(
        "Current user loaded",
        {
            "user": {
                "id": current_user.id,
                "email": current_user.email,
                "full_name": current_user.full_name,
                "bio": current_user.bio,
                "preferred_categories": (
                    current_user.preferred_categories.split(",")
                    if current_user.preferred_categories
                    else []
                ),
                "is_verified": current_user.is_verified,
                "created_at": current_user.created_at,
            }
        },
    )


@router.patch("/me")
async def update_me(
    payload: UpdateProfileRequest,
    current_user: User = Depends(get_current_user),
    auth_service: AuthService = Depends(get_auth_service),
) -> dict[str, Any]:

    if payload.full_name is not None:
        current_user.full_name = payload.full_name

    if payload.bio is not None:
        current_user.bio = payload.bio

    if payload.preferred_categories is not None:
        current_user.preferred_categories = ",".join(payload.preferred_categories)

    await auth_service.user_repository.update(current_user)

    return _success_response(
        "Profile updated successfully",
        {
            "user": {
                "id": current_user.id,
                "email": current_user.email,
                "full_name": current_user.full_name,
                "bio": current_user.bio,
                "preferred_categories": (
                    current_user.preferred_categories.split(",")
                    if current_user.preferred_categories
                    else []
                ),
                "is_verified": current_user.is_verified,
                "created_at": current_user.created_at,
            }
        },
    )
@router.post("/verify-email")
async def verify_email(payload: VerifyEmailRequest, auth_service: AuthService = Depends(get_auth_service)) -> dict[str, Any]:
    try:
        token_payload = decode_token(payload.token)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail={"success": False, "message": "Invalid verification token"}) from exc

    email = token_payload.get("sub")
    if not email:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail={"success": False, "message": "Invalid verification token"})

    user = await auth_service.user_repository.get_by_email(email)
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail={"success": False, "message": "User not found"})
    if user.is_verified:
        return _success_response("Email already verified", {"user": {"email": user.email, "is_verified": True}})

    if user.verification_token != payload.token:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail={"success": False, "message": "Verification token does not match"})

    user.is_verified = True
    user.verified_at = datetime.now(timezone.utc)
    user.verification_token = None
    await auth_service.user_repository.update(user)
    return _success_response("Email verified successfully", {"user": {"email": user.email, "is_verified": True}})


@router.post("/resend-verification")
async def resend_verification(payload: ResendVerificationRequest, auth_service: AuthService = Depends(get_auth_service)) -> dict[str, Any]:
    user = await auth_service.user_repository.get_by_email(str(payload.email))
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail={"success": False, "message": "User not found"})
    if user.is_verified:
        return _success_response("Email already verified", {"user": {"email": user.email, "is_verified": True}})

    user.verification_token = create_email_verification_token(user.email)
    await auth_service.user_repository.update(user)
    await _send_verification_email(user.email, user.verification_token)
    return _success_response("Verification email resent", {"user": {"email": user.email, "is_verified": False}})


@router.post("/forgot-password")
def forgot_password(email: str) -> dict[str, Any]:
    return _success_response("forgot password endpoint ready", {"email": email})
