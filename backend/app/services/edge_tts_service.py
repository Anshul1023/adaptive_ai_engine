from pathlib import Path
from tempfile import NamedTemporaryFile

import edge_tts

VOICE_MAP = {
    "arabic": "ar-SA-ZariyahNeural",
    "ar": "ar-SA-ZariyahNeural",
    "english": "en-US-AriaNeural",
    "en": "en-US-AriaNeural",
    "french": "fr-FR-DeniseNeural",
    "fr": "fr-FR-DeniseNeural",
    "hindi": "hi-IN-SwaraNeural",
    "hi": "hi-IN-SwaraNeural",
    "japanese": "ja-JP-NanamiNeural",
    "ja": "ja-JP-NanamiNeural",
    "spanish": "es-ES-ElviraNeural",
    "es": "es-ES-ElviraNeural",
}


def _normalize_language(language: str) -> str:
    normalized = (language or "english").strip().lower()

    if "(" in normalized:
        normalized = normalized.split("(", 1)[0].strip()

    return normalized


def _get_voice(language: str) -> str:
    normalized = _normalize_language(language)
    voice = VOICE_MAP.get(normalized)

    if not voice:
        raise ValueError(f"Narration is not supported for '{language}'.")

    return voice


async def synthesize_speech(text: str, language: str) -> bytes:
    if not text.strip():
        raise ValueError("Narration text cannot be empty.")

    voice = _get_voice(language)
    communicate = edge_tts.Communicate(text=text, voice=voice)

    with NamedTemporaryFile(delete=False, suffix=".mp3") as temp_file:
        output_path = Path(temp_file.name)

    try:
        await communicate.save(str(output_path))
        return output_path.read_bytes()
    finally:
        output_path.unlink(missing_ok=True)
