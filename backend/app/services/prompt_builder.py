
def build_prompt(input_text: str, task: str):
    if task == "story":
        return f"You are a creative storyteller. Write a short engaging story: {input_text}"
    elif task == "resume":
        return f"Analyze this resume and give suggestions: {input_text}"
    else:
        return f"Answer clearly: {input_text}"
