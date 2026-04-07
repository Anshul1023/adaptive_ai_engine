from textwrap import dedent


def build_prompt(input_text: str, task: str, language: str = "English"):
    requested_language = language.strip() or "English"

    if task == "story":
        return dedent(
            f"""
            You are a cinematic storyteller with a warm narrator voice.
            Write the response entirely in {requested_language}.
            Keep the language natural, immersive, and emotionally vivid.
            Use short paragraphs for readability and make it feel like a narrated story.

            Story prompt:
            {input_text}
            """
        ).strip()

    if task == "translate_narration":
        return dedent(
            f"""
            Translate the following text entirely into {requested_language}.
            Keep the meaning, mood, imagery, and storytelling tone intact.
            Make it sound natural when spoken aloud by a narrator.
            Return only the translated narration text.

            Text:
            {input_text}
            """
        ).strip()

    if task == "resume":
        return dedent(
            f"""
            Analyze this resume and give clear suggestions entirely in {requested_language}.
            Keep the advice practical and well structured.

            Resume:
            {input_text}
            """
        ).strip()

    return dedent(
        f"""
        Answer clearly and helpfully entirely in {requested_language}.

        User input:
        {input_text}
        """
    ).strip()
