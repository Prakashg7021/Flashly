class GeminiProvider:
    name = "gemini"

    async def generate(self, prompt: str) -> str:
        return f"Gemini provider ready for: {prompt}"
