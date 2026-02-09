import type { ImageItem } from "./types";

const STORAGE_KEY = "image-manager.items.v1";

function safeParse(json: string | null): ImageItem[] {
  if (!json) return [];
  try {
    const parsed = JSON.parse(json) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed as ImageItem[];
  } catch {
    return [];
  }
}

export function loadImages(): ImageItem[] {
  if (typeof window === "undefined") return [];
  return safeParse(window.localStorage.getItem(STORAGE_KEY));
}

export function saveImages(images: ImageItem[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(images));
}


