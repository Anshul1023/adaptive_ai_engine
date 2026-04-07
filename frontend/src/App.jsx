import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import axios from "axios";
import AnimatedParagraph from "./components/AnimatedParagraph";
import Ribbons from "./components/Ribbons";
import useCinematicNarration from "./hooks/useCinematicNarration";

const LANGUAGE_SUGGESTIONS = [
  "English",
  "Hindi",
  "Spanish",
  "French",
  "Japanese",
  "Arabic",
];

const DEVANAGARI_REGEX = /[\u0900-\u097F]/;
const JAPANESE_REGEX = /[\u3040-\u30ff\u4e00-\u9faf]/;
const ARABIC_REGEX = /[\u0600-\u06FF]/;
const CYRILLIC_REGEX = /[\u0400-\u04FF]/;

function needsNarrationTranslation(text, language) {
  const normalizedLanguage = language.trim().toLowerCase();
  const sample = text.trim();

  if (!sample) {
    return false;
  }

  if (normalizedLanguage.includes("hindi")) {
    return !DEVANAGARI_REGEX.test(sample);
  }

  if (normalizedLanguage.includes("japanese")) {
    return !JAPANESE_REGEX.test(sample);
  }

  if (
    normalizedLanguage.includes("arabic") ||
    normalizedLanguage.includes("urdu")
  ) {
    return !ARABIC_REGEX.test(sample);
  }

  if (
    normalizedLanguage.includes("russian") ||
    normalizedLanguage.includes("ukrainian")
  ) {
    return !CYRILLIC_REGEX.test(sample);
  }

  return false;
}

export default function App() {
  const MotionDiv = motion.div;
  const MotionH1 = motion.h1;
  const MotionSpan = motion.span;
  const MotionButton = motion.button;
  const [input, setInput] = useState("");
  const [mode, setMode] = useState("creative");
  const [storyLanguage, setStoryLanguage] = useState("English");
  const [narrationLanguage, setNarrationLanguage] = useState("Hindi");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [preparingNarration, setPreparingNarration] = useState(false);
  const [ambientEnabled, setAmbientEnabled] = useState(true);
  const [narrationError, setNarrationError] = useState("");
  const {
    describeVoice,
    isSpeaking,
    startNarration,
    status: narrationStatus,
    stopNarration,
  } = useCinematicNarration();

  useEffect(() => stopNarration, [stopNarration]);

  const activeVoiceLabel = describeVoice();

  const handleSubmit = async () => {
    if (!input.trim()) return;

    stopNarration();
    setNarrationError("");
    setLoading(true);
    setOutput("");

    try {
      const res = await axios.post("http://localhost:8001/generate", {
        input,
        language: storyLanguage.trim() || "English",
        mode,
        type: "story",
      });

      setOutput(res.data.response);
    } catch {
      setOutput("We could not generate your story right now.");
    } finally {
      setLoading(false);
    }
  };

  const handleNarration = async () => {
    if (!output || isSpeaking) {
      return;
    }

    setNarrationError("");
    setPreparingNarration(true);

    try {
      const targetLanguage = narrationLanguage.trim() || storyLanguage;
      const shouldTranslate =
        targetLanguage.toLowerCase() !== storyLanguage.trim().toLowerCase() ||
        needsNarrationTranslation(output, targetLanguage);
      let narrationText = output;

      if (shouldTranslate) {
        const translationResponse = await axios.post(
          "http://localhost:8001/generate",
          {
            input: output,
            language: targetLanguage,
            mode: "strict",
            type: "translate_narration",
          }
        );

        narrationText = translationResponse.data.response || output;
      }

      const audioResponse = await axios.post(
        "http://localhost:8001/generate/narrate",
        {
          language: targetLanguage,
          text: narrationText,
        },
        {
          responseType: "blob",
        }
      );

      await startNarration(audioResponse.data, {
        languageLabel: targetLanguage,
        withAmbient: ambientEnabled,
      });
    } catch (error) {
      const message =
        error.response?.data?.detail ||
        "Narration could not be generated yet. The first voice model download can take a while.";
      setNarrationError(message);
    } finally {
      setPreparingNarration(false);
    }
  };

  const title = "Adaptive AI Engine".split("");

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#02040b] text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.16),_transparent_28%),radial-gradient(circle_at_80%_20%,_rgba(244,114,182,0.12),_transparent_26%),linear-gradient(180deg,rgba(2,6,23,0.98),rgba(2,4,11,1))]" />
      <div className="story-noise pointer-events-none absolute inset-0 opacity-50" />

      <div className="absolute inset-0 z-0 pointer-events-none opacity-80">
        <Ribbons
          baseThickness={26}
          colors={["#22d3ee", "#38bdf8", "#f472b6"]}
          speedMultiplier={0.35}
          maxAge={500}
          enableFade
          enableShaderEffect
        />
      </div>

      <div className="pointer-events-none absolute -left-20 top-20 h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl" />
      <div className="pointer-events-none absolute bottom-16 right-0 h-80 w-80 rounded-full bg-pink-500/10 blur-3xl" />

      <main className="relative z-10 mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 py-10 sm:px-6 lg:px-8">
        <section className="mx-auto w-full max-w-5xl text-center">
          <p className="mb-4 inline-flex rounded-full border border-cyan-300/20 bg-cyan-300/10 px-4 py-2 text-xs uppercase tracking-[0.45em] text-cyan-100">
            Local LLM storytelling studio
          </p>

          <MotionH1 className="mb-5 flex flex-wrap justify-center text-4xl font-semibold sm:text-6xl lg:text-7xl">
            {title.map((char, index) => (
              <MotionSpan
                key={`${char}-${index}`}
                animate={{
                  y: [0, -8, 0],
                  color: ["#c084fc", "#67e8f9", "#f9a8d4", "#c084fc"],
                }}
                transition={{
                  delay: index * 0.04,
                  duration: 3.2,
                  repeat: Infinity,
                }}
                className="mx-[2px] inline-block"
                style={{
                  textShadow: "0 0 30px rgba(103, 232, 249, 0.25)",
                }}
              >
                {char === " " ? "\u00A0" : char}
              </MotionSpan>
            ))}
          </MotionH1>

          <p className="mx-auto max-w-3xl text-balance text-base leading-8 text-slate-300 sm:text-lg">
            Generate stories in the language you want, then let the app read
            them back with real multilingual narration audio instead of
            browser-limited voices.
          </p>
        </section>

        <MotionDiv
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-auto mt-10 grid w-full max-w-6xl gap-6 lg:grid-cols-[1.25fr_0.95fr]"
        >
          <section className="rounded-[32px] border border-white/10 bg-white/[0.06] p-6 shadow-[0_30px_120px_rgba(0,0,0,0.45)] backdrop-blur-2xl sm:p-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.45em] text-cyan-200/75">
                  Prompt direction
                </p>
                <h2 className="mt-3 font-['Geist_Variable','Segoe_UI',sans-serif] text-2xl text-white sm:text-3xl">
                  Shape the story
                </h2>
              </div>

              <div className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-300">
                Output language: {storyLanguage}
              </div>
            </div>

            <div className="space-y-5">
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-200">
                  Story prompt
                </span>
                <textarea
                  className="min-h-36 w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-4 text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-300/50 focus:shadow-[0_0_0_1px_rgba(103,232,249,0.35)]"
                  placeholder="Describe the world, mood, character, or idea you want turned into a narrated story..."
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                />
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-slate-200">
                    Story language
                  </span>
                  <input
                    className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-300/50 focus:shadow-[0_0_0_1px_rgba(103,232,249,0.35)]"
                    placeholder="English, Hindi, Spanish..."
                    value={storyLanguage}
                    onChange={(event) => setStoryLanguage(event.target.value)}
                  />
                </label>

                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-slate-200">
                    Creativity mode
                  </span>
                  <select
                    value={mode}
                    onChange={(event) => setMode(event.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none transition focus:border-cyan-300/50 focus:shadow-[0_0_0_1px_rgba(103,232,249,0.35)]"
                  >
                    <option value="strict">Strict</option>
                    <option value="balanced">Balanced</option>
                    <option value="creative">Creative</option>
                  </select>
                </label>
              </div>

              <div className="flex flex-wrap gap-3">
                {LANGUAGE_SUGGESTIONS.map((language) => (
                  <button
                    key={language}
                    type="button"
                    onClick={() => setStoryLanguage(language)}
                    className={`rounded-full border px-4 py-2 text-sm transition ${
                      storyLanguage.toLowerCase() === language.toLowerCase()
                        ? "border-cyan-300/40 bg-cyan-300/15 text-cyan-100"
                        : "border-white/10 bg-white/5 text-slate-300 hover:border-white/20 hover:bg-white/10"
                    }`}
                  >
                    {language}
                  </button>
                ))}
              </div>

              <MotionButton
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleSubmit}
                disabled={loading}
                className="relative inline-flex items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-r from-cyan-400 via-sky-500 to-fuchsia-500 px-6 py-3 font-semibold text-slate-950 shadow-[0_20px_60px_rgba(14,165,233,0.35)] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span className="relative z-10">
                  {loading ? "Composing your story..." : "Generate story"}
                </span>
                <span className="absolute inset-0 translate-x-[-100%] bg-gradient-to-r from-transparent via-white/35 to-transparent animate-shine" />
              </MotionButton>
            </div>
          </section>

          <section className="rounded-[32px] border border-white/10 bg-white/[0.05] p-6 shadow-[0_30px_120px_rgba(0,0,0,0.45)] backdrop-blur-2xl sm:p-8">
            <div className="mb-6">
              <p className="text-xs uppercase tracking-[0.45em] text-pink-200/75">
                Narration stage
              </p>
              <h2 className="mt-3 font-['Geist_Variable','Segoe_UI',sans-serif] text-2xl text-white sm:text-3xl">
                Edge playback
              </h2>
              <p className="mt-3 text-sm leading-7 text-slate-300">
                This stage now uses generated multilingual audio from the
                backend through neural cloud voices, so Hindi and Japanese are
                no longer blocked by your browser voice list.
              </p>
            </div>

            <div className="space-y-4">
              <div className="rounded-2xl border border-cyan-300/20 bg-cyan-300/10 p-4">
                <p className="text-xs uppercase tracking-[0.35em] text-cyan-100/80">
                  Active narration engine
                </p>
                <p className="mt-2 text-base font-medium text-white">
                  {activeVoiceLabel}
                </p>
              </div>

              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-200">
                  Narration language
                </span>
                <select
                  value={narrationLanguage}
                  onChange={(event) => setNarrationLanguage(event.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none transition focus:border-cyan-300/50 focus:shadow-[0_0_0_1px_rgba(103,232,249,0.35)]"
                >
                  {LANGUAGE_SUGGESTIONS.map((language) => (
                    <option key={language} value={language}>
                      {language}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-slate-200">
                <input
                  type="checkbox"
                  checked={ambientEnabled}
                  onChange={(event) => setAmbientEnabled(event.target.checked)}
                  className="h-4 w-4 rounded border-white/20 bg-black/60 accent-cyan-400"
                />
                Keep soothing ambient audio behind the narration
              </label>

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleNarration}
                  disabled={!output || isSpeaking || preparingNarration}
                  className="rounded-2xl border border-cyan-300/30 bg-cyan-300/10 px-5 py-3 font-medium text-cyan-100 transition hover:border-cyan-200 hover:bg-cyan-300/15 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {preparingNarration
                    ? `Generating ${narrationLanguage} audio...`
                    : isSpeaking
                      ? "Narrating..."
                      : `Read in ${narrationLanguage}`}
                </button>

                <button
                  type="button"
                  onClick={stopNarration}
                  disabled={!isSpeaking}
                  className="rounded-2xl border border-white/10 bg-white/5 px-5 py-3 font-medium text-white transition hover:border-white/20 hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Stop
                </button>
              </div>

              <p className="rounded-2xl border border-white/10 bg-black/20 px-4 py-4 text-sm leading-7 text-slate-300">
                {preparingNarration
                  ? `Preparing spoken audio in ${narrationLanguage}. This should usually finish in under a minute.`
                  : narrationError || narrationStatus || "Choose a narration language and generate real audio playback."}
              </p>
            </div>
          </section>
        </MotionDiv>

        {output && (
          <MotionDiv
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-10"
          >
            <AnimatedParagraph
              text={output}
              language={storyLanguage}
              isSpeaking={isSpeaking}
            />
          </MotionDiv>
        )}
      </main>
    </div>
  );
}
