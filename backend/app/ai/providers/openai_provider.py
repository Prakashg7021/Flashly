class OpenAIProvider:
    name = "openai"

    async def generate(self, prompt: str) -> str:
        return f"OpenAI provider ready for: {prompt}"
