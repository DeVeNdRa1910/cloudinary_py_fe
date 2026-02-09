import type { FileItem } from "./types";

const STORAGE_KEY = "file-manager.items.v1";

function safeParse(json: string | null): FileItem[] {
  if (!json) return [];
  try {
    const parsed = JSON.parse(json) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed as FileItem[];
  } catch {
    return [];
  }
}

export function loadFiles(): FileItem[] {
  if (typeof window === "undefined") return [];
  return safeParse(window.localStorage.getItem(STORAGE_KEY));
}

export function saveFiles(files: FileItem[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(files));
}

