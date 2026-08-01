class OllamaProvider:
    name = "ollama"

    async def generate(self, prompt: str) -> str:
        return f"Ollama provider ready for: {prompt}"
