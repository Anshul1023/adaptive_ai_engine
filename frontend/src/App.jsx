import { useState } from "react";
import { motion } from "framer-motion";
import axios from "axios";
import AnimatedParagraph from "./components/AnimatedParagraph";
import Ribbons from "./components/Ribbons";

export default function App() {
  const [input, setInput] = useState("");
  const [mode, setMode] = useState("balanced");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!input) return;

    setLoading(true);
    setOutput("");

    try {
      const res = await axios.post("http://localhost:8001/generate", {
        input,
        mode,
        type: "story",
      });

      setOutput(res.data.response);
    } catch {
      setOutput("Error generating response");
    }

    setLoading(false);
  };

  const title = "Adaptive AI Engine".split("");

  return (
    <div className="relative w-screen min-h-screen bg-black overflow-hidden">

      {/* 🔥 RIBBONS BACKGROUND */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <Ribbons
          baseThickness={30}
          colors={["#5227FF", "#8b5cf6", "#ec4899"]}
          speedMultiplier={0.6}
          maxAge={500}
          enableFade={false}
          enableShaderEffect={true}
        />
      </div>

      {/* MAIN UI */}
      <div className="relative z-10 flex flex-col items-center px-4 py-16">

        {/* 🔥 ANIMATED HEADING */}
        <motion.h1 className="flex flex-wrap justify-center text-4xl sm:text-5xl md:text-6xl font-bold mb-12">
          {title.map((char, i) => (
            <motion.span
              key={i}
              animate={{
                y: [0, -10, 0],
                rotateZ: [0, 5, -5, 0],
                color: ["#60a5fa", "#a855f7", "#ec4899", "#60a5fa"],
              }}
              transition={{
                delay: i * 0.05,
                duration: 2,
                repeat: Infinity,
              }}
              className="inline-block mx-[2px]"
              style={{
                textShadow: "0 0 25px rgba(168,85,247,0.9)",
              }}
            >
              {char === " " ? "\u00A0" : char}
            </motion.span>
          ))}
        </motion.h1>

        {/* 🔥 3D SEARCH BOX */}
        <motion.div
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const rotateX = (y / rect.height - 0.5) * 12;
            const rotateY = (x / rect.width - 0.5) * -12;

            e.currentTarget.style.transform =
              `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = "rotateX(0) rotateY(0)";
          }}
          className="w-full max-w-xl backdrop-blur-xl bg-white/5 border border-white/10 
                     rounded-2xl p-5 shadow-2xl transition-transform duration-200 flex flex-col gap-4"
        >

          <input
            className="w-full bg-black/40 border border-gray-700 rounded-lg px-4 py-3 text-white 
                       focus:outline-none focus:border-purple-500 
                       focus:shadow-[0_0_25px_#8b5cf6]"
            placeholder="Describe your story..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />

          <div className="flex flex-col sm:flex-row gap-3 justify-between items-center">

            <select
              value={mode}
              onChange={(e) => setMode(e.target.value)}
              className="w-full sm:w-auto bg-black/50 border border-gray-700 rounded px-3 py-2 text-white"
            >
              <option value="strict">Strict</option>
              <option value="balanced">Balanced</option>
              <option value="creative">Creative</option>
            </select>

            <motion.button
              whileHover={{
                scale: 1.1,
                boxShadow: "0px 0px 50px #8b5cf6",
              }}
              whileTap={{ scale: 0.95 }}
              onClick={handleSubmit}
              className="relative px-6 py-2 rounded-lg text-white font-semibold 
                         bg-gradient-to-r from-blue-500 to-purple-600 overflow-hidden"
            >
              <span className="relative z-10">
                {loading ? "Thinking..." : "Generate"}
              </span>

              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent 
                              translate-x-[-100%] animate-shine"></div>
            </motion.button>
          </div>
        </motion.div>

        {/* OUTPUT */}
        {output && (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full mt-16 px-4 sm:px-8 md:px-16 lg:px-32"
          >
            <AnimatedParagraph text={output} />
          </motion.div>
        )}

      </div>
    </div>
  );
}