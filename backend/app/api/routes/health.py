from fastapi import APIRouter

router = APIRouter(tags=["health"])


@router.get("/", include_in_schema=False)
def root() -> dict[str, str]:
    return {"service": "Flashly", "status": "running"}


@router.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "version": "1.0.0"}


@router.get("/ready")
def ready() -> dict[str, str]:
    return {"status": "ok"}
