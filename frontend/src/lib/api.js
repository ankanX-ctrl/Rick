const RAW_BASE = import.meta.env.VITE_API_BASE_URL?.trim();
export const API_BASE = RAW_BASE ? RAW_BASE.replace(/\/+$/, "") : "/api";

/**
 * Normalizes LangChain/Gemini message content into clean markdown text.
 * Handles plain strings, arrays of content blocks (e.g. [{ type: "text", text }]),
 * or unexpected objects gracefully.
 */
export function normalizeAgentResponse(payload) {
  if (payload == null) {
    return "I received an empty response from the server.";
  }

  if (typeof payload === "string") {
    return payload.trim() || "I received an empty response.";
  }

  if (Array.isArray(payload)) {
    const textParts = payload
      .map((part) => {
        if (typeof part === "string") return part;
        if (part && typeof part === "object") {
          if (typeof part.text === "string") return part.text;
          if (typeof part.content === "string") return part.content;
        }
        return "";
      })
      .filter(Boolean);

    if (textParts.length > 0) {
      return textParts.join("\n\n").trim();
    }
    return JSON.stringify(payload, null, 2);
  }

  if (typeof payload === "object") {
    if (typeof payload.text === "string") return payload.text.trim();
    if (typeof payload.content === "string") return payload.content.trim();
    return "```json\n" + JSON.stringify(payload, null, 2) + "\n```";
  }

  return String(payload);
}

/**
 * Checks the backend /health endpoint.
 */
export async function checkHealth({ timeoutMs = 4500 } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(`${API_BASE}/health`, {
      method: "GET",
      signal: controller.signal,
    });

    if (!res.ok) {
      return { ok: false, message: `HTTP ${res.status}` };
    }

    const data = await res.json().catch(() => ({}));
    return {
      ok: true,
      message: data?.message || "Server is running fine",
    };
  } catch (err) {
    return {
      ok: false,
      message:
        err?.name === "AbortError"
          ? "Health check timed out"
          : "Cannot reach backend server",
    };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Sends a query to POST /chat and returns the normalized assistant reply.
 */
export async function sendChatMessage(query, { signal } = {}) {
  const trimmed = query.trim();
  if (!trimmed) {
    throw new Error("Please enter a message before sending.");
  }

  let res;
  try {
    res = await fetch(`${API_BASE}/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ query: trimmed }),
      signal,
    });
  } catch (err) {
    if (err?.name === "AbortError") {
      throw err;
    }
    throw new Error(
      "Could not connect to the backend. Make sure the backend server is running on port 8000."
    );
  }

  const contentType = res.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");
  const data = isJson ? await res.json().catch(() => null) : await res.text().catch(() => null);

  if (!res.ok) {
    const serverMsg =
      (data && typeof data === "object" && (data.error || data.message)) ||
      (typeof data === "string" && data.trim().slice(0, 180)) ||
      `Request failed with status ${res.status}`;
    throw new Error(serverMsg);
  }

  const rawResponse =
    data && typeof data === "object" && "response" in data ? data.response : data;

  return normalizeAgentResponse(rawResponse);
}
