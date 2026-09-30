import assert from "node:assert/strict";
import test from "node:test";
import {
  activeConversation,
  deleteConversation,
  listConversations,
  newConversation,
  parseConversation,
  saveConversation,
  selectConversation,
} from "../src/lib/explorer-conversations.ts";

class MemoryStorage {
  data = new Map();
  get length() {
    return this.data.size;
  }
  key(index) {
    return [...this.data.keys()][index] ?? null;
  }
  getItem(key) {
    return this.data.get(key) ?? null;
  }
  setItem(key, value) {
    this.data.set(key, String(value));
  }
  removeItem(key) {
    this.data.delete(key);
  }
}
function conversation(question = "Why did Rome fall?") {
  return {
    ...newConversation(),
    title: question,
    lens: "debate",
    answerDepth: "quick",
    messages: [
      { id: "question", role: "user", content: question },
      {
        id: "answer",
        role: "assistant",
        content:
          'An answer [[cite:1]]\n[[CONTEXT]]{"sources":[{"title":"Record","url":"https://example.org/record"}]}[[/CONTEXT]]',
      },
    ],
  };
}

test("refresh restores full messages, citations, lens and depth", () => {
  const storage = new MemoryStorage();
  const saved = conversation();
  saveConversation(storage, saved);
  selectConversation(storage, saved.id);
  assert.deepEqual(activeConversation(storage), saved);
  assert.deepEqual(listConversations(storage), [saved]);
});

test("continuing one inquiry preserves other conversations and sorts by recency", () => {
  const storage = new MemoryStorage();
  const first = { ...conversation(), updatedAt: "2026-09-01T00:00:00.000Z" };
  const second = { ...conversation("Who was Ashoka?"), updatedAt: "2026-09-02T00:00:00.000Z" };
  saveConversation(storage, first);
  saveConversation(storage, second);
  const continued = {
    ...first,
    updatedAt: "2026-09-03T00:00:00.000Z",
    messages: [
      ...first.messages,
      { id: "follow-up", role: "user", content: "What happened next?" },
    ],
  };
  saveConversation(storage, continued);
  assert.deepEqual(listConversations(storage), [continued, second]);
});

test("new inquiry clears selection without erasing history; deleting is scoped", () => {
  const storage = new MemoryStorage();
  const first = conversation();
  const second = conversation("Maya cities");
  saveConversation(storage, first);
  saveConversation(storage, second);
  selectConversation(storage, first.id);
  selectConversation(storage, null);
  assert.equal(activeConversation(storage), null);
  assert.equal(listConversations(storage).length, 2);
  selectConversation(storage, first.id);
  deleteConversation(storage, first.id);
  assert.equal(activeConversation(storage), null);
  assert.deepEqual(listConversations(storage), [second]);
});

test("malformed and unsupported records do not break or erase valid history", () => {
  const storage = new MemoryStorage();
  const valid = conversation();
  saveConversation(storage, valid);
  storage.setItem("historyverse:explorer:conversation:v1:broken", "{broken");
  for (const bad of [
    "null",
    "{}",
    "{broken",
    JSON.stringify({ ...valid, version: 2 }),
    JSON.stringify({ ...valid, messages: [null] }),
    JSON.stringify({ ...valid, updatedAt: "invalid" }),
  ])
    assert.equal(parseConversation(bad), null);
  assert.deepEqual(listConversations(storage), [valid]);
  assert.equal(storage.getItem("historyverse:explorer:conversation:v1:broken"), "{broken");
});

test("quota failures preserve the previous saved copy and report failure", () => {
  const storage = new MemoryStorage();
  const saved = conversation();
  saveConversation(storage, saved);
  storage.setItem = () => {
    throw new Error("QuotaExceededError");
  };
  assert.throws(() => saveConversation(storage, { ...saved, title: "Updated" }), /Quota/);
  assert.deepEqual(listConversations(storage), [saved]);
});

test("an interrupted unanswered question survives refresh for retry", () => {
  const storage = new MemoryStorage();
  const pending = conversation();
  pending.messages = pending.messages.slice(0, 1);
  saveConversation(storage, pending);
  selectConversation(storage, pending.id);
  assert.equal(activeConversation(storage).messages.at(-1).role, "user");
});
