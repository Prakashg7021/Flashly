import logging

from google import genai

from app.config.settings import settings


logger = logging.getLogger(__name__)


class GeminiProvider:
    name = "gemini"
    model = "gemini-3.6-flash"

    def __init__(self) -> None:
        if not settings.gemini_api_key:
            raise RuntimeError(
                "GEMINI_API_KEY is not configured. "
                "Set GEMINI_API_KEY in the backend environment."
            )

        self.client = genai.Client(api_key=settings.gemini_api_key)

    async def generate(self, prompt: str) -> str:
        if not prompt.strip():
            raise ValueError("Prompt cannot be empty.")

        try:
            response = await self.client.aio.models.generate_content(
                model=self.model,
                contents=prompt,
            )

            if not response.text:
                raise RuntimeError("Gemini returned an empty response.")

            return response.text

        except Exception as exc:
            logger.exception("Gemini API request failed")
            raise RuntimeError("Gemini API request failed.") from exc