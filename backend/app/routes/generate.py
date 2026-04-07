from fastapi import APIRouter, HTTPException, Response
from app.services.temperature import get_temperature
from app.services.prompt_builder import build_prompt
from app.services.edge_tts_service import synthesize_speech
from app.services.ollama_service import call_ollama

router = APIRouter()


@router.post("/")
def generate(data: dict):
    language = data.get("language", "English")
    prompt = build_prompt(data["input"], data["type"], language)
    temp = get_temperature(data["mode"])
    result = call_ollama(prompt, temp)
    return {"response": result, "language": language}


@router.post("/narrate")
async def narrate(data: dict):
    try:
        audio_bytes = await synthesize_speech(
            data["text"],
            data.get("language", "English"),
        )
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Narration could not be generated: {error}",
        ) from error

    return Response(content=audio_bytes, media_type="audio/mpeg")
