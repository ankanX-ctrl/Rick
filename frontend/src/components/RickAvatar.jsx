import { Bot } from "lucide-react";

export default function RickAvatar({ size = "md", pulse = false }) {
  const dims =
    size === "lg"
      ? "h-14 w-14 rounded-2xl"
      : size === "sm"
      ? "h-7 w-7 rounded-lg"
      : "h-8 w-8 rounded-xl";

  const iconSize = size === "lg" ? 28 : size === "sm" ? 15 : 17;

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-600 text-white shadow-sm shadow-emerald-500/20 ${dims}`}
    >
      <Bot size={iconSize} strokeWidth={2.1} />
      {pulse && (
        <span className="absolute -inset-0.5 -z-10 animate-ping rounded-2xl bg-emerald-500/25" />
      )}
    </div>
  );
}
