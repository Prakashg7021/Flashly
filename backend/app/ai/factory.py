from app.ai.providers.gemini import GeminiProvider
from app.ai.providers.openai_provider import OpenAIProvider
from app.ai.providers.ollama_provider import OllamaProvider


def get_provider(provider_name: str):
    if provider_name == "gemini":
        return GeminiProvider()
    if provider_name == "openai":
        return OpenAIProvider()
    if provider_name == "ollama":
        return OllamaProvider()
    raise ValueError(f"Unsupported provider: {provider_name}")
