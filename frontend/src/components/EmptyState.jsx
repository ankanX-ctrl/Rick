import { motion } from "framer-motion";
import { ArrowUpRight, Globe, Link2, Sparkles, Compass } from "lucide-react";
import RickAvatar from "./RickAvatar";

const SUGGESTIONS = [
  {
    icon: Globe,
    title: "Latest AI news today",
    description: "Search the web for top headlines and summarize key takeaways",
    prompt: "Search the web for the biggest AI news this week and give me a concise summary with sources.",
  },
  {
    icon: Link2,
    title: "Read & summarize a webpage",
    description: "Extract insights directly from any article or docs URL",
    prompt: "Fetch and summarize https://react.dev/learn in 5 clear bullet points.",
  },
  {
    icon: Compass,
    title: "Compare modern tech stacks",
    description: "Up-to-date breakdown of frameworks, speed, and ecosystem",
    prompt: "Compare Vite vs Next.js in 2026 for building an AI chatbot frontend. Include pros and cons.",
  },
  {
    icon: Sparkles,
    title: "Deep research a concept",
    description: "Explain complex topics with practical examples and code",
    prompt: "Explain how LangGraph tool-calling loops work with a simple Node.js example.",
  },
];

export default function EmptyState({ onSelectPrompt }) {
  return (
    <div className="flex min-h-full flex-col items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="mb-5"
      >
        <RickAvatar size="lg" />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.38, delay: 0.08 }}
        className="max-w-lg text-center"
      >
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-3xl">
          How can I help you today?
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-[15px]">
          I&apos;m <span className="font-medium text-[var(--text-primary)]">Rick</span>, your
          LangGraph research assistant. I can search the live web and read full URLs to answer
          your questions.
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-medium text-[var(--text-secondary)]">
            <Globe size={12} className="text-emerald-500" />
            Web Search
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-medium text-[var(--text-secondary)]">
            <Link2 size={12} className="text-teal-500" />
            URL Fetch
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-medium text-[var(--text-secondary)]">
            <Sparkles size={12} className="text-cyan-500" />
            Gemini 3.5 Flash
          </span>
        </div>
      </motion.div>

      <div className="mt-9 grid w-full max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2">
        {SUGGESTIONS.map((item, idx) => {
          const Icon = item.icon;
          return (
            <motion.button
              key={item.title}
              type="button"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.32,
                delay: 0.14 + idx * 0.055,
                ease: [0.22, 1, 0.36, 1],
              }}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.985 }}
              onClick={() => onSelectPrompt(item.prompt)}
              className="group flex cursor-pointer flex-col items-start gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-left shadow-xs transition hover:border-emerald-500/35 hover:bg-[var(--bg-elevated)]"
            >
              <div className="flex w-full items-center justify-between">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-500 transition group-hover:bg-emerald-500/15">
                  <Icon size={16} />
                </div>
                <ArrowUpRight
                  size={15}
                  className="text-[var(--text-muted)] opacity-0 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-emerald-500 group-hover:opacity-100"
                />
              </div>
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">
                  {item.title}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-[var(--text-muted)]">
                  {item.description}
                </p>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
