import { motion, AnimatePresence } from "framer-motion";
import {
  Globe,
  Link2,
  MessageSquare,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import RickAvatar from "./RickAvatar";
import { formatRelativeDate } from "../lib/storage";

function SidebarContent({
  conversations,
  activeId,
  onSelect,
  onNewChat,
  onDelete,
  onCloseMobile,
}) {
  return (
    <div className="flex h-full flex-col bg-[var(--bg-surface)] text-[var(--text-primary)]">
      {/* Brand Header */}
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-[var(--border-subtle)] px-4">
        <div className="flex items-center gap-2.5">
          <RickAvatar size="sm" />
          <div className="leading-tight">
            <p className="text-sm font-semibold tracking-tight">Rick AI</p>
            <p className="text-[11px] text-[var(--text-muted)]">Research Agent</p>
          </div>
        </div>

        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={17} />
          </button>
        )}
      </div>

      {/* New Chat Button */}
      <div className="p-3">
        <button
          type="button"
          onClick={() => {
            onNewChat();
            onCloseMobile?.();
          }}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2.5 text-sm font-medium text-[var(--text-primary)] shadow-xs transition hover:border-emerald-500/40 hover:bg-[var(--bg-hover)]"
        >
          <Plus size={16} className="text-emerald-500" />
          <span>New chat</span>
        </button>
      </div>

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto px-2.5 pb-3">
        <p className="px-2 pb-2 pt-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          Conversations
        </p>

        {conversations.length === 0 ? (
          <div className="mx-2 rounded-xl border border-dashed border-[var(--border-subtle)] px-3 py-5 text-center text-xs text-[var(--text-muted)]">
            No conversations yet. Start asking Rick something!
          </div>
        ) : (
          <ul className="space-y-1">
            {conversations.map((conv) => {
              const isActive = conv.id === activeId;
              return (
                <li key={conv.id}>
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      onSelect(conv.id);
                      onCloseMobile?.();
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onSelect(conv.id);
                        onCloseMobile?.();
                      }
                    }}
                    className={`group flex cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 py-2 transition ${
                      isActive
                        ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                        : "text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <MessageSquare
                        size={14}
                        className={`shrink-0 ${
                          isActive ? "text-emerald-500" : "text-[var(--text-muted)]"
                        }`}
                      />
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-medium">
                          {conv.title || "New chat"}
                        </p>
                        <p className="text-[10px] text-[var(--text-muted)]">
                          {formatRelativeDate(conv.updatedAt)}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete(conv.id);
                      }}
                      className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-[var(--text-muted)] opacity-0 transition hover:bg-red-500/10 hover:text-red-500 group-hover:opacity-100"
                      title="Delete chat"
                      aria-label="Delete chat"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Connected Agent Capabilities Footer */}
      <div className="shrink-0 border-t border-[var(--border-subtle)] p-3">
        <div className="rounded-xl bg-[var(--bg-elevated)] p-3">
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Active Backend Tools
          </p>
          <div className="space-y-1.5 text-xs text-[var(--text-secondary)]">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Globe size={13} className="text-emerald-500" />
                web-search
              </span>
              <span className="text-[10px] text-[var(--text-muted)]">Ateve</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Link2 size={13} className="text-teal-500" />
                fetch_url
              </span>
              <span className="text-[10px] text-[var(--text-muted)]">Ateve</span>
            </div>
          </div>
          <div className="mt-2.5 border-t border-[var(--border-subtle)] pt-2 text-[10px] text-[var(--text-muted)]">
            LangGraph • Gemini 3.5 Flash
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Sidebar({
  desktopOpen,
  mobileOpen,
  onCloseMobile,
  conversations,
  activeId,
  onSelect,
  onNewChat,
  onDelete,
}) {
  return (
    <>
      {/* Desktop Collapsible Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: desktopOpen ? 272 : 0 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        className="hidden h-full shrink-0 overflow-hidden border-r border-[var(--border-subtle)] lg:block"
      >
        <div className="h-full w-[272px]">
          <SidebarContent
            conversations={conversations}
            activeId={activeId}
            onSelect={onSelect}
            onNewChat={onNewChat}
            onDelete={onDelete}
          />
        </div>
      </motion.aside>

      {/* Mobile Slide-Over Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={onCloseMobile}
              className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs lg:hidden"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-y-0 left-0 z-50 w-[280px] max-w-[85vw] border-r border-[var(--border-subtle)] shadow-2xl lg:hidden"
            >
              <SidebarContent
                conversations={conversations}
                activeId={activeId}
                onSelect={onSelect}
                onNewChat={onNewChat}
                onDelete={onDelete}
                onCloseMobile={onCloseMobile}
              />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
