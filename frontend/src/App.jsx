import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDown } from "lucide-react";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import EmptyState from "./components/EmptyState";
import MessageItem from "./components/MessageItem";
import ThinkingIndicator from "./components/ThinkingIndicator";
import Composer from "./components/Composer";
import { checkHealth, sendChatMessage } from "./lib/api";
import {
  createConversation,
  createId,
  loadConversations,
  loadTheme,
  makeTitleFromQuery,
  saveConversations,
  saveTheme,
} from "./lib/storage";

export default function App() {
  const [conversations, setConversations] = useState(() => loadConversations());
  const [activeId, setActiveId] = useState(() => {
    const existing = loadConversations();
    return existing[0]?.id ?? null;
  });
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [theme, setTheme] = useState(() => loadTheme());
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [showScrollBottom, setShowScrollBottom] = useState(false);
  const [health, setHealth] = useState({
    status: "checking",
    message: "Checking backend connection…",
  });

  const scrollContainerRef = useRef(null);
  const bottomRef = useRef(null);
  const abortRef = useRef(null);

  const activeConversation = useMemo(
    () => conversations.find((c) => c.id === activeId) ?? null,
    [conversations, activeId]
  );

  const messages = activeConversation?.messages ?? [];

  // Apply theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    saveTheme(theme);
  }, [theme]);

  // Persist conversations
  useEffect(() => {
    saveConversations(conversations);
  }, [conversations]);

  // Backend health check
  const runHealthCheck = useCallback(async () => {
    setHealth((prev) => ({
      status: "checking",
      message: prev.message || "Checking backend…",
    }));
    const result = await checkHealth();
    setHealth({
      status: result.ok ? "online" : "offline",
      message: result.message,
    });
  }, []);

  useEffect(() => {
    runHealthCheck();
    const interval = setInterval(runHealthCheck, 30000);
    return () => clearInterval(interval);
  }, [runHealthCheck]);

  // Scroll helpers
  const scrollToBottom = useCallback((behavior = "smooth") => {
    bottomRef.current?.scrollIntoView({ behavior, block: "end" });
  }, []);

  useEffect(() => {
    scrollToBottom("smooth");
  }, [messages.length, isLoading, scrollToBottom]);

  const handleScroll = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollBottom(distanceFromBottom > 160);
  }, []);

  // Ensure an active conversation exists before sending
  const updateConversationMessages = useCallback((convId, updater) => {
    setConversations((prev) => {
      const updated = prev.map((c) => {
        if (c.id !== convId) return c;
        const nextMessages = updater(c.messages);
        return {
          ...c,
          messages: nextMessages,
          updatedAt: Date.now(),
        };
      });
      return updated.sort((a, b) => b.updatedAt - a.updatedAt);
    });
  }, []);

  const executeQuery = useCallback(
    async (rawQuery, { targetConvId = activeId, replaceAfterUserId = null } = {}) => {
      const query = rawQuery.trim();
      if (!query || isLoading) return;

      let convId = targetConvId;

      if (!convId || !conversations.some((c) => c.id === convId)) {
        const fresh = createConversation(makeTitleFromQuery(query));
        convId = fresh.id;
        setConversations((prev) => [fresh, ...prev]);
        setActiveId(convId);
      }

      if (replaceAfterUserId) {
        updateConversationMessages(convId, (msgs) => {
          const idx = msgs.findIndex((m) => m.id === replaceAfterUserId);
          return idx >= 0 ? msgs.slice(0, idx + 1) : msgs;
        });
      } else {
        const userMessage = {
          id: createId(),
          role: "user",
          content: query,
          createdAt: Date.now(),
        };

        setConversations((prev) => {
          const next = prev.map((c) => {
            if (c.id !== convId) return c;
            const isFirst = c.messages.length === 0;
            return {
              ...c,
              title: isFirst ? makeTitleFromQuery(query) : c.title,
              updatedAt: Date.now(),
              messages: [...c.messages, userMessage],
            };
          });
          return next.sort((a, b) => b.updatedAt - a.updatedAt);
        });
      }

      setInput("");
      setIsLoading(true);

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const replyText = await sendChatMessage(query, {
          signal: controller.signal,
        });

        const assistantMessage = {
          id: createId(),
          role: "assistant",
          content: replyText,
          createdAt: Date.now(),
          isError: false,
        };

        updateConversationMessages(convId, (msgs) => [...msgs, assistantMessage]);
        setHealth({ status: "online", message: "Server is running fine" });
      } catch (err) {
        if (err?.name === "AbortError") {
          const stoppedMessage = {
            id: createId(),
            role: "assistant",
            content: "Request stopped.",
            createdAt: Date.now(),
            isError: true,
          };
          updateConversationMessages(convId, (msgs) => [...msgs, stoppedMessage]);
        } else {
          const errorMessage = {
            id: createId(),
            role: "assistant",
            content: err?.message || "Something went wrong while contacting Rick.",
            createdAt: Date.now(),
            isError: true,
          };
          updateConversationMessages(convId, (msgs) => [...msgs, errorMessage]);
          runHealthCheck();
        }
      } finally {
        abortRef.current = null;
        setIsLoading(false);
      }
    },
    [activeId, conversations, isLoading, runHealthCheck, updateConversationMessages]
  );

  const handleStop = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  const handleNewChat = useCallback(() => {
    if (isLoading) {
      abortRef.current?.abort();
    }
    setActiveId(null);
    setInput("");
  }, [isLoading]);

  const handleDeleteConversation = useCallback(
    (id) => {
      setConversations((prev) => {
        const remaining = prev.filter((c) => c.id !== id);
        if (activeId === id) {
          setActiveId(remaining[0]?.id ?? null);
        }
        return remaining;
      });
    },
    [activeId]
  );

  const handleClearCurrentChat = useCallback(() => {
    if (!activeId) return;
    if (isLoading) {
      abortRef.current?.abort();
    }
    updateConversationMessages(activeId, () => []);
    setConversations((prev) =>
      prev.map((c) => (c.id === activeId ? { ...c, title: "New chat" } : c))
    );
  }, [activeId, isLoading, updateConversationMessages]);

  const handleRetryMessage = useCallback(
    (assistantMsg) => {
      if (!activeConversation || isLoading) return;
      const idx = activeConversation.messages.findIndex(
        (m) => m.id === assistantMsg.id
      );
      if (idx <= 0) return;

      // Find the preceding user message
      let userMsg = null;
      for (let i = idx - 1; i >= 0; i--) {
        if (activeConversation.messages[i].role === "user") {
          userMsg = activeConversation.messages[i];
          break;
        }
      }
      if (!userMsg) return;

      executeQuery(userMsg.content, {
        targetConvId: activeConversation.id,
        replaceAfterUserId: userMsg.id,
      });
    },
    [activeConversation, isLoading, executeQuery]
  );

  // Identify latest assistant message id for always-visible action buttons
  const latestAssistantId = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === "assistant") return messages[i].id;
    }
    return null;
  }, [messages]);

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <Sidebar
        desktopOpen={desktopSidebarOpen}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        conversations={conversations}
        activeId={activeId}
        onSelect={setActiveId}
        onNewChat={handleNewChat}
        onDelete={handleDeleteConversation}
      />

      <main className="relative flex min-w-0 flex-1 flex-col">
        <Header
          title={activeConversation?.title}
          health={health}
          onCheckHealth={runHealthCheck}
          theme={theme}
          onToggleTheme={() =>
            setTheme((prev) => (prev === "dark" ? "light" : "dark"))
          }
          onToggleSidebar={() => setDesktopSidebarOpen((prev) => !prev)}
          onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          onClearChat={handleClearCurrentChat}
          hasMessages={messages.length > 0}
        />

        {/* Subtle radial glow background */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-14 h-56 bg-[radial-gradient(ellipse_at_top,rgba(16,185,129,0.08),transparent_68%)]"
        />

        {/* Scrollable messages viewport */}
        <div
          ref={scrollContainerRef}
          onScroll={handleScroll}
          className="relative flex-1 overflow-y-auto scroll-smooth"
        >
          {messages.length === 0 && !isLoading ? (
            <EmptyState onSelectPrompt={(prompt) => executeQuery(prompt)} />
          ) : (
            <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 pb-6 pt-6 sm:px-6">
              <AnimatePresence initial={false}>
                {messages.map((msg) => (
                  <MessageItem
                    key={msg.id}
                    message={msg}
                    onRetry={msg.role === "assistant" ? handleRetryMessage : undefined}
                    isLatestAssistant={msg.id === latestAssistantId}
                  />
                ))}
              </AnimatePresence>

              <AnimatePresence>
                {isLoading && <ThinkingIndicator />}
              </AnimatePresence>

              <div ref={bottomRef} className="h-px" />
            </div>
          )}
        </div>

        {/* Floating scroll-to-bottom button */}
        <AnimatePresence>
          {showScrollBottom && messages.length > 0 && (
            <motion.button
              type="button"
              initial={{ opacity: 0, y: 8, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.9 }}
              onClick={() => scrollToBottom("smooth")}
              className="absolute bottom-28 right-6 z-20 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-secondary)] shadow-md transition hover:text-emerald-500"
              aria-label="Scroll to bottom"
            >
              <ArrowDown size={16} />
            </motion.button>
          )}
        </AnimatePresence>

        <Composer
          value={input}
          onChange={setInput}
          onSubmit={() => executeQuery(input)}
          onStop={handleStop}
          isLoading={isLoading}
        />
      </main>
    </div>
  );
}
