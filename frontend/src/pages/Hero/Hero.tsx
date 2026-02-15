import { motion } from "motion/react";
import {useNavigate} from "react-router-dom";
import { SpotlightPreview } from "../../components/UI/Spotlight/SpotlightPreview";
import { useTheme } from "../../components/hooks/useTheme";
import { useUser } from "@clerk/clerk-react";
import { checkUserDocuments } from "../../lib/api";

export default function HeroSectionOne() {
    const navigate = useNavigate();
    const { theme } = useTheme();
    const { user } = useUser();

    const handleStartChatting = async () => {
      if (!user) {
        navigate("/dashboard");
        return;
      }

      try {
        const { has_documents } = await checkUserDocuments(user.id);
        
        if (has_documents) {
          const chatId = crypto.randomUUID();
          navigate(`/${chatId}/chat`);
        } else {
          navigate("/dashboard");
        }
      } catch (error) {
        console.error("Error checking documents:", error);
        navigate("/dashboard");
      }
    };
  return (
    <div className="relative mx-auto my-10 flex max-w-7xl flex-col items-center justify-center">
        {theme === 'dark' ? <SpotlightPreview fill="gold"/> : <SpotlightPreview fill=""/>}
      <div className="absolute inset-y-0 left-0 h-full w-px bg-white dark:bg-blue-950">
        <div className="absolute top-0 h-40 w-px bg-gradient-to-b from-transparent via-blue-500 to-transparent" />
      </div>
      <div className="absolute inset-y-0 right-0 h-full w-px bg-white dark:bg-blue-950">
        <div className="absolute h-40 w-px bg-gradient-to-b from-transparent via-blue-500 to-transparent" />
      </div>
      <div className="absolute inset-x-0 bottom-0 h-px w-full bg-neutral-200/80 dark:bg-neutral-800/80">
        <div className="absolute mx-auto h-px w-40 bg-gradient-to-r from-transparent via-blue-500 to-transparent" />
      </div>
      <div className="px-4 py-10 md:py-20">
        <h1 className="relative z-10 mx-auto max-w-4xl text-center text-2xl font-bold text-slate-700 md:text-4xl lg:text-7xl dark:text-slate-300">
          {"Chat with Your Technical Docs — Instant, Contextual Answers"
            .split(" ")
            .map((word, index) => (
              <motion.span
                key={index}
                initial={{ opacity: 0, filter: "blur(4px)", y: 10 }}
                animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
                transition={{
                  duration: 0.3,
                  delay: index * 0.1,
                  ease: "easeInOut",
                }}
                className="mr-2 inline-block"
              >
                {word}
              </motion.span>
            ))}
        </h1>
        <motion.p
          initial={{
            opacity: 0,
          }}
          animate={{
            opacity: 1,
          }}
          transition={{
            duration: 0.3,
            delay: 0.8,
          }}
          className="relative z-10 mx-auto max-w-xl py-4 text-center text-lg font-normal text-neutral-600 dark:text-neutral-400"
        >
          Upload manuals, specs, and guides. Our RAG-powered assistant finds exact answers, shows sources, and gives step-by-step guidance.
        </motion.p>
        <motion.div
          initial={{
            opacity: 0,
          }}
          animate={{
            opacity: 1,
          }}
          transition={{
            duration: 0.3,
            delay: 1,
          }}
          className="relative z-10 mt-8 flex flex-wrap items-center justify-center gap-4"
        >
          <button className="w-60 transform rounded-lg bg-black px-6 py-2 font-medium text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-gray-800 dark:bg-white dark:text-black dark:hover:bg-gray-200 ml-auto mr-auto cursor-pointer"
          onClick={handleStartChatting}
          >
            Start Chatting
          </button>
          
        </motion.div>
      </div>
    </div>
  );
}

