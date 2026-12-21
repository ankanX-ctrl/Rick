import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { ArrowUp, Square } from "lucide-react";

export default function Composer({
  value,
  onChange,
  onSubmit,
  onStop,
  isLoading,
}) {
  const textareaRef = useRef(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  }, [value]);

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!isLoading && value.trim()) {
        onSubmit();
      }
    }
  };

  const canSend = value.trim().length > 0 && !isLoading;

  return (
    <div className="shrink-0 px-3 pb-3 pt-2 sm:px-6 sm:pb-5">
      <div className="mx-auto w-full max-w-3xl">
        <div className="relative flex items-end gap-2 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-2 pl-4 shadow-lg shadow-black/[0.04] transition focus-within:border-emerald-500/50 focus-within:ring-4 focus-within:ring-emerald-500/10 dark:shadow-black/30">
          <textarea
            ref={textareaRef}
            rows={1}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask Rick anything, or paste a URL to analyze…"
            className="max-h-[180px] min-h-[28px] flex-1 resize-none bg-transparent py-1.5 text-[15px] leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />

          {isLoading ? (
            <motion.button
              type="button"
              onClick={onStop}
              whileTap={{ scale: 0.92 }}
              className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-red-500/15 text-red-500 transition hover:bg-red-500/25"
              title="Stop waiting for response"
              aria-label="Stop generating"
            >
              <Square size={14} fill="currentColor" />
            </motion.button>
          ) : (
            <motion.button
              type="button"
              onClick={onSubmit}
              disabled={!canSend}
              whileTap={canSend ? { scale: 0.92 } : undefined}
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition ${
                canSend
                  ? "cursor-pointer bg-emerald-500 text-white shadow-sm shadow-emerald-500/25 hover:bg-emerald-400"
                  : "cursor-not-allowed bg-[var(--bg-elevated)] text-[var(--text-muted)]"
              }`}
              title="Send message"
              aria-label="Send message"
            >
              <ArrowUp size={18} strokeWidth={2.4} />
            </motion.button>
          )}
        </div>

        <p className="mt-2 text-center text-[11px] text-[var(--text-muted)]">
          Press <kbd className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-1 py-0.5 font-mono text-[10px]">Enter</kbd> to send,{" "}
          <kbd className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-1 py-0.5 font-mono text-[10px]">Shift</kbd> +{" "}
          <kbd className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-1 py-0.5 font-mono text-[10px]">Enter</kbd> for a new line.
          Rick uses live web search and may make mistakes.
        </p>
      </div>
    </div>
  );
}
