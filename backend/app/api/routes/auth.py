from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel, EmailStr

router = APIRouter(prefix="/auth", tags=["auth"])


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class SignupRequest(BaseModel):
    email: EmailStr
    password: str


@router.post("/login")
def login(payload: LoginRequest) -> dict[str, str]:
    return {"message": "login endpoint ready", "email": str(payload.email)}


@router.post("/signup")
def signup(payload: SignupRequest) -> dict[str, str]:
    return {"message": "signup endpoint ready", "email": str(payload.email)}


@router.post("/forgot-password")
def forgot_password(email: str) -> dict[str, str]:
    return {"message": "forgot password endpoint ready", "email": email}
