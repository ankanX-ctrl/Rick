import { useState } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  Check,
  Copy,
  RotateCcw,
  User,
} from "lucide-react";
import RickAvatar from "./RickAvatar";
import MarkdownRenderer from "./MarkdownRenderer";
import { formatTime } from "../lib/storage";

export default function MessageItem({ message, onRetry, isLatestAssistant }) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === "user";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content || "");
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  if (isUser) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        className="group flex flex-col items-end gap-1.5"
      >
        <div className="flex max-w-[85%] items-end gap-2.5 sm:max-w-[75%]">
          <div className="rounded-2xl rounded-br-md bg-[var(--user-bubble)] px-4 py-3 text-[15px] leading-relaxed text-[var(--user-bubble-text)] shadow-xs whitespace-pre-wrap break-words">
            {message.content}
          </div>
          <div className="hidden h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] sm:flex">
            <User size={14} />
          </div>
        </div>

        <div className="flex items-center gap-2 pr-1 text-[11px] text-[var(--text-muted)] opacity-0 transition-opacity group-hover:opacity-100 sm:pr-9">
          <button
            type="button"
            onClick={handleCopy}
            className="flex cursor-pointer items-center gap-1 rounded px-1.5 py-0.5 transition hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
            title="Copy message"
          >
            {copied ? (
              <>
                <Check size={11} className="text-emerald-500" />
                <span className="text-emerald-500">Copied</span>
              </>
            ) : (
              <>
                <Copy size={11} />
                <span>Copy</span>
              </>
            )}
          </button>
          <span>{formatTime(message.createdAt)}</span>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className="group flex items-start gap-3.5"
    >
      <RickAvatar size="md" />

      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="flex items-center gap-2 pt-0.5">
          <span className="text-xs font-semibold tracking-tight text-[var(--text-primary)]">
            Rick
          </span>
          <span className="text-[11px] text-[var(--text-muted)]">
            {formatTime(message.createdAt)}
          </span>
        </div>

        {message.isError ? (
          <div className="rounded-2xl border border-red-500/25 bg-red-500/[0.06] p-4 text-sm text-red-700 dark:text-red-300">
            <div className="flex items-start gap-2.5">
              <AlertTriangle size={16} className="mt-0.5 shrink-0 text-red-500" />
              <div className="min-w-0 flex-1 space-y-2">
                <p className="font-medium leading-snug">{message.content}</p>
                <p className="text-xs text-red-600/80 dark:text-red-300/75">
                  Ensure the backend server is running with{" "}
                  <code className="rounded bg-red-500/10 px-1.5 py-0.5 font-mono text-[11px]">
                    npm run dev
                  </code>{" "}
                  inside{" "}
                  <code className="rounded bg-red-500/10 px-1.5 py-0.5 font-mono text-[11px]">
                    backend/
                  </code>{" "}
                  and valid API keys are set in <code className="font-mono text-[11px]">.env</code>.
                </p>
                {onRetry && (
                  <button
                    type="button"
                    onClick={() => onRetry(message)}
                    className="mt-1 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-700 transition hover:bg-red-500/20 dark:text-red-200"
                  >
                    <RotateCcw size={12} />
                    <span>Retry request</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="rounded-2xl rounded-tl-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3.5 shadow-xs sm:px-5">
              <MarkdownRenderer content={message.content} />
            </div>

            <div
              className={`flex items-center gap-1 pt-0.5 text-[11px] text-[var(--text-muted)] transition-opacity ${
                isLatestAssistant
                  ? "opacity-100"
                  : "opacity-0 group-hover:opacity-100"
              }`}
            >
              <button
                type="button"
                onClick={handleCopy}
                className="flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1 transition hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
                title="Copy response"
              >
                {copied ? (
                  <>
                    <Check size={12} className="text-emerald-500" />
                    <span className="text-emerald-500">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy size={12} />
                    <span>Copy</span>
                  </>
                )}
              </button>

              {onRetry && (
                <button
                  type="button"
                  onClick={() => onRetry(message)}
                  className="flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1 transition hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
                  title="Regenerate response"
                >
                  <RotateCcw size={12} />
                  <span>Regenerate</span>
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </motion.div>
  );
}
