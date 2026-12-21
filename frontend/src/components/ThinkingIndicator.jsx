import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Globe, FileText, BrainCircuit } from "lucide-react";
import RickAvatar from "./RickAvatar";

const STAGES = [
  { label: "Thinking through your request…", icon: BrainCircuit },
  { label: "Searching the web if needed…", icon: Globe },
  { label: "Reading relevant pages & sources…", icon: FileText },
  { label: "Putting together a clear answer…", icon: BrainCircuit },
];

export default function ThinkingIndicator() {
  const [stageIndex, setStageIndex] = useState(0);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const stageTimer = setInterval(() => {
      setStageIndex((prev) => (prev < STAGES.length - 1 ? prev + 1 : prev));
    }, 3200);

    const secTimer = setInterval(() => {
      setElapsed((prev) => prev + 1);
    }, 1000);

    return () => {
      clearInterval(stageTimer);
      clearInterval(secTimer);
    };
  }, []);

  const current = STAGES[stageIndex];
  const StageIcon = current.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.28, ease: "easeOut" }}
      className="flex items-start gap-3.5 py-2"
    >
      <RickAvatar size="md" pulse />

      <div className="flex flex-col gap-1.5 pt-1">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold tracking-tight text-[var(--text-primary)]">
            Rick
          </span>
          <span className="text-[11px] tabular-nums text-[var(--text-muted)]">
            {elapsed}s
          </span>
        </div>

        <div className="inline-flex items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 shadow-xs">
          {/* Bouncing dots */}
          <div className="flex items-center gap-1">
            {[0, 1, 2].map((i) => (
              <motion.span
                key={i}
                className="h-1.5 w-1.5 rounded-full bg-emerald-500"
                animate={{
                  y: [0, -4, 0],
                  opacity: [0.45, 1, 0.45],
                }}
                transition={{
                  duration: 0.9,
                  repeat: Infinity,
                  delay: i * 0.16,
                  ease: "easeInOut",
                }}
              />
            ))}
          </div>

          <div className="h-3.5 w-px bg-[var(--border-subtle)]" />

          <AnimatePresence mode="wait">
            <motion.div
              key={stageIndex}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
              className="flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)]"
            >
              <StageIcon size={13} className="text-emerald-500" />
              <span>{current.label}</span>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}
