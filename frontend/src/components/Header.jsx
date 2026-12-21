import {
  Menu,
  Moon,
  PanelLeft,
  RefreshCw,
  Sun,
  Trash2,
} from "lucide-react";

export default function Header({
  title,
  health,
  onCheckHealth,
  theme,
  onToggleTheme,
  onToggleSidebar,
  onOpenMobileSidebar,
  onClearChat,
  hasMessages,
}) {
  const statusDot =
    health.status === "online"
      ? "bg-emerald-500"
      : health.status === "checking"
      ? "bg-amber-400 animate-pulse"
      : "bg-red-500";

  const statusText =
    health.status === "online"
      ? "Online"
      : health.status === "checking"
      ? "Checking"
      : "Offline";

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/85 px-3 backdrop-blur-md sm:px-4">
      <div className="flex min-w-0 items-center gap-2">
        {/* Mobile sidebar trigger */}
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-[var(--text-secondary)] transition hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] lg:hidden"
          aria-label="Open menu"
        >
          <Menu size={18} />
        </button>

        {/* Desktop sidebar toggle */}
        <button
          type="button"
          onClick={onToggleSidebar}
          className="hidden h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-[var(--text-secondary)] transition hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] lg:flex"
          aria-label="Toggle sidebar"
          title="Toggle sidebar"
        >
          <PanelLeft size={18} />
        </button>

        <h2 className="truncate text-sm font-medium text-[var(--text-primary)] sm:text-[15px]">
          {title || "New chat"}
        </h2>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2">
        {/* Health check pill */}
        <button
          type="button"
          onClick={onCheckHealth}
          title={health.message || "Click to check backend status"}
          className="flex cursor-pointer items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
        >
          <span className={`h-2 w-2 rounded-full ${statusDot}`} />
          <span className="hidden sm:inline">{statusText}</span>
          {health.status === "checking" && (
            <RefreshCw size={11} className="animate-spin text-[var(--text-muted)]" />
          )}
        </button>

        {hasMessages && (
          <button
            type="button"
            onClick={onClearChat}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-[var(--text-secondary)] transition hover:bg-[var(--bg-hover)] hover:text-red-500"
            title="Clear current chat"
            aria-label="Clear current chat"
          >
            <Trash2 size={16} />
          </button>
        )}

        <button
          type="button"
          onClick={onToggleTheme}
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-[var(--text-secondary)] transition hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
          title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          aria-label="Toggle theme"
        >
          {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
        </button>
      </div>
    </header>
  );
}
