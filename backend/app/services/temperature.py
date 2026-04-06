
TEMPERATURE_MAP = {
    "strict": 0.2,
    "balanced": 0.5,
    "creative": 0.9
}

def get_temperature(mode: str):
    return TEMPERATURE_MAP.get(mode, 0.5)
