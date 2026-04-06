
from fastapi import APIRouter
from app.services.temperature import get_temperature
from app.services.prompt_builder import build_prompt
from app.services.ollama_service import call_ollama

router = APIRouter()

@router.post("/")
def generate(data: dict):
    prompt = build_prompt(data["input"], data["type"])
    temp = get_temperature(data["mode"])
    result = call_ollama(prompt, temp)
    return {"response": result}
