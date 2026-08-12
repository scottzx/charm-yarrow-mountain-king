import type { TeaResult } from "./types";

const KEY = "diancha.v1";
const MAX = 24;

export function loadGallery(): TeaResult[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as TeaResult[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveTea(entry: TeaResult) {
  const list = loadGallery().filter((t) => t.id !== entry.id);
  list.unshift(entry);
  localStorage.setItem(KEY, JSON.stringify(list.slice(0, MAX)));
}

export function removeTea(id: string) {
  const list = loadGallery().filter((t) => t.id !== id);
  localStorage.setItem(KEY, JSON.stringify(list));
}
