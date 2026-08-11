from google import genai
from google.genai import errors as genai_errors

from app.config.settings import settings
from app.core.logger import logger

_client: genai.Client | None = None


def get_client() -> genai.Client:
    global _client
    if _client is None:
        if not settings.gemini_api_key:
            raise RuntimeError("GEMINI_API_KEY is not configured")
        _client = genai.Client(api_key=settings.gemini_api_key)
    return _client


def rewrite_article(title: str, description: str | None, content: str | None) -> dict:
    """
    Sends raw news data to Gemini and asks it to return a clean,
    concise, rewritten title, summary, and key points as JSON.
    Falls back to raw title/description if Gemini fails for any reason.
    """
    fallback = {"title": title, "summary": description or "", "key_points": []}

    try:
        client = get_client()

        raw_text = "\n".join(
            part for part in [title, description, content] if part
        )

        prompt = f"""You are a news editor. Rewrite the following news article
into a clean, neutral, easy-to-read format.

Return ONLY valid JSON with exactly these three keys:
- "title": a clear, concise headline (max 15 words)
- "summary": a 2-3 sentence summary of the article
- "key_points": an array of 3 to 4 short strings, each a key takeaway from the article (max 15 words each)

Do not include markdown formatting, backticks, or any extra text.

Article:
{raw_text}
"""

        response = client.models.generate_content(
            model=settings.gemini_model,
            contents=prompt,
        )

        text = response.text.strip()

        if text.startswith("```"):
            text = text.strip("`")
            text = text.replace("json", "", 1).strip()

        import json
        parsed = json.loads(text)
        return {
            "title": parsed.get("title", title),
            "summary": parsed.get("summary", description or ""),
            "key_points": parsed.get("key_points", []),
        }

    except genai_errors.ClientError as e:
        logger.warning("Gemini rewrite failed (quota/client error), using raw content: %s", e)
        return fallback

    except Exception as e:
        logger.warning("Gemini rewrite failed (unexpected), using raw content: %s", e)
        return fallback