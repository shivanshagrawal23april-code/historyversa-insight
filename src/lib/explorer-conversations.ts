export type ExplorerMessage = { id: string; role: "user" | "assistant"; content: string };
export type ExplorerConversation = {
  version: 1;
  id: string;
  title: string;
  updatedAt: string;
  lens: "reality" | "debate" | "what-if";
  answerDepth: "quick" | "deep";
  messages: ExplorerMessage[];
};

// Each conversation has its own key so saving one never rewrites another tab's history.
const PREFIX = "historyverse:explorer:conversation:v1:";
const ACTIVE = "historyverse:explorer:active:v1";
type ConversationStorage = Pick<Storage, "length" | "key" | "getItem" | "setItem" | "removeItem">;

export function newConversation(): ExplorerConversation {
  return {
    version: 1,
    id: crypto.randomUUID(),
    title: "New inquiry",
    updatedAt: new Date().toISOString(),
    lens: "reality",
    answerDepth: "deep",
    messages: [],
  };
}

export function parseConversation(raw: string | null): ExplorerConversation | null {
  if (!raw) return null;
  try {
    const c = JSON.parse(raw);
    if (
      !c ||
      c.version !== 1 ||
      typeof c.id !== "string" ||
      !c.id ||
      typeof c.title !== "string" ||
      typeof c.updatedAt !== "string" ||
      !Number.isFinite(Date.parse(c.updatedAt)) ||
      !["reality", "debate", "what-if"].includes(c.lens) ||
      !["quick", "deep"].includes(c.answerDepth) ||
      !Array.isArray(c.messages) ||
      !c.messages.every((m: unknown) => {
        if (!m || typeof m !== "object") return false;
        const message = m as Record<string, unknown>;
        return (
          typeof message.id === "string" &&
          ["user", "assistant"].includes(String(message.role)) &&
          typeof message.content === "string"
        );
      })
    )
      return null;
    return c as ExplorerConversation;
  } catch {
    return null;
  }
}

export function listConversations(storage: ConversationStorage): ExplorerConversation[] {
  const result: ExplorerConversation[] = [];
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (!key?.startsWith(PREFIX)) continue;
    const conversation = parseConversation(storage.getItem(key));
    if (conversation && key === PREFIX + conversation.id && conversation.messages.length)
      result.push(conversation);
  }
  return result.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function activeConversation(storage: ConversationStorage): ExplorerConversation | null {
  const id = storage.getItem(ACTIVE);
  return id ? parseConversation(storage.getItem(PREFIX + id)) : null;
}

export function selectConversation(storage: ConversationStorage, id: string | null) {
  if (id) storage.setItem(ACTIVE, id);
  else storage.removeItem(ACTIVE);
}

// Let quota/security failures reach the UI: never silently evict another conversation.
export function saveConversation(storage: ConversationStorage, conversation: ExplorerConversation) {
  storage.setItem(PREFIX + conversation.id, JSON.stringify(conversation));
}

export function deleteConversation(storage: ConversationStorage, id: string) {
  storage.removeItem(PREFIX + id);
  if (storage.getItem(ACTIVE) === id) storage.removeItem(ACTIVE);
}
