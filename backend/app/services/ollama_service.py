
import requests

OLLAMA_URL = "http://localhost:11434/api/generate"

def call_ollama(prompt: str, temperature: float):
    response = requests.post(OLLAMA_URL, json={
        "model": "llama3",
        "prompt": prompt,
        "temperature": temperature,
        "stream": False
    })
    return response.json().get("response", "")
