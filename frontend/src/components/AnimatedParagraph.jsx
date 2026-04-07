import { motion } from "framer-motion";

function splitIntoParagraphs(text) {
  const normalized = text.replace(/\r/g, "").trim();

  if (!normalized) {
    return [];
  }

  const explicitParagraphs = normalized
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  if (explicitParagraphs.length > 1) {
    return explicitParagraphs;
  }

  const sentences =
    normalized.match(/[^.!?]+[.!?]+(?:["')\]]+)?|[^.!?]+$/g)?.map((sentence) =>
      sentence.trim()
    ) || [normalized];
  const chunks = [];

  for (let index = 0; index < sentences.length; index += 2) {
    chunks.push(sentences.slice(index, index + 2).join(" "));
  }

  return chunks;
}

export default function AnimatedParagraph({
  text,
  language = "English",
  isSpeaking = false,
}) {
  const MotionArticle = motion.article;
  const MotionParagraph = motion.p;
  const paragraphs = splitIntoParagraphs(text);

  return (
    <MotionArticle
      initial={{ opacity: 0, y: 32 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative mx-auto w-full max-w-5xl overflow-hidden rounded-[32px] border border-white/10 bg-white/[0.05] shadow-[0_30px_120px_rgba(0,0,0,0.45)] backdrop-blur-2xl"
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(103,232,249,0.12),_transparent_32%),radial-gradient(circle_at_80%_20%,_rgba(244,114,182,0.10),_transparent_28%)]" />

      <div className="relative space-y-8 px-6 py-8 sm:px-10 sm:py-10 lg:px-14 lg:py-14">
        <div className="flex flex-col gap-4 border-b border-white/10 pb-6 text-left sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.45em] text-cyan-200/75">
              Narrated Story
            </p>
            <h2 className="mt-3 font-['Palatino_Linotype','Book_Antiqua',serif] text-3xl text-white sm:text-4xl">
              Immersive reading view
            </h2>
          </div>

          <div className="flex flex-wrap gap-3 text-sm">
            <span className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-slate-200">
              Language: {language}
            </span>
            <span className="rounded-full border border-cyan-300/20 bg-cyan-300/10 px-4 py-2 text-cyan-100">
              {isSpeaking ? "Storyteller voice live" : "Ready for narration"}
            </span>
          </div>
        </div>

        <div className="space-y-6 text-left text-[1.05rem] leading-8 tracking-[0.01em] text-slate-200 sm:text-[1.12rem] sm:leading-9 lg:text-[1.22rem] lg:leading-10">
          {paragraphs.map((paragraph, index) => (
            <MotionParagraph
              key={`${paragraph.slice(0, 24)}-${index}`}
              initial={{ opacity: 0, y: 18, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ delay: index * 0.08, duration: 0.45 }}
              className={
                index === 0
                  ? "font-['Palatino_Linotype','Book_Antiqua',serif] first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:text-5xl first-letter:font-semibold first-letter:leading-none first-letter:text-cyan-200 sm:first-letter:text-6xl"
                  : "font-['Palatino_Linotype','Book_Antiqua',serif]"
              }
            >
              {paragraph}
            </MotionParagraph>
          ))}
        </div>
      </div>
    </MotionArticle>
  );
}
