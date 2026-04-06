import { motion } from "framer-motion";

export default function AnimatedParagraph({ text }) {
  const words = text.split(" ");

  return (
    <div className="w-full flex justify-center">
      <div className="max-w-5xl text-center">

        <p className="text-gray-200 
                      text-base sm:text-lg md:text-xl lg:text-2xl
                      leading-relaxed md:leading-loose tracking-wide">

          {words.map((word, i) => (
            <motion.span
              key={i}
              initial={{
                opacity: 0,
                y: 30,
                filter: "blur(8px)",
              }}
              animate={{
                opacity: 1,
                y: 0,
                filter: "blur(0px)",
              }}
              transition={{
                delay: i * 0.01,
                duration: 0.4,
              }}
              className="inline-block mr-2"
            >
              {word}
            </motion.span>
          ))}

        </p>
      </div>
    </div>
  );
}