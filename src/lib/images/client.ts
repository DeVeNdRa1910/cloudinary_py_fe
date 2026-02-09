import type { CreateImageInput, ImageItem, UpdateImageInput } from "./types";
import { loadImages, saveImages } from "./localStore";
import { imagesHttpClient } from "./httpClient";

function nowIso() {
  return new Date().toISOString();
}

function genId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export async function fileToDataUrl(file: File): Promise<string> {
  return await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.onload = () => resolve(String(reader.result));
    reader.readAsDataURL(file);
  });
}

/**
 * Local/mock implementation so the UI works immediately.
 * When you provide the 4 CRUD endpoints, we will replace these bodies with Axios calls.
 */
export const imagesClient = {
  async list(): Promise<ImageItem[]> {
    // Use HTTP client to fetch from API
    try {
      const items = await imagesHttpClient.list();
      return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    } catch (error) {
      // Fallback to local storage if API fails
      console.error("Failed to fetch images from API, using local storage:", error);
      const items = loadImages();
      return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }
  },

  async create(input: CreateImageInput): Promise<ImageItem> {
    // Use HTTP client to upload to the API
    const item = await imagesHttpClient.create(input);
    
    // Also save to local storage for now (until list/delete endpoints are available)
    const items = loadImages();
    const next = [item, ...items];
    saveImages(next);
    return item;
  },

  async update(input: UpdateImageInput): Promise<ImageItem> {
    const items = loadImages();
    const existing = items.find((x) => x.id === input.id);
    if (!existing) throw new Error("Image not found");

    // If a new file is provided, upload it using the HTTP client
    if (input.file) {
      const updated = await imagesHttpClient.update({
        id: input.id,
        title: input.title || existing.title,
        file: input.file,
      });
      
      // Update local storage
      const idx = items.findIndex((x) => x.id === input.id);
      const next = [...items];
      next[idx] = {
        ...updated,
        // Preserve original createdAt if we have it
        createdAt: existing.createdAt,
      };
      saveImages(next);
      return next[idx]!;
    } else {
      // No file upload, just update title locally
      const updatedAt = nowIso();
      const title = typeof input.title === "string" ? input.title.trim() : existing.title;
      const updated: ImageItem = {
        ...existing,
        title: title || "Untitled",
        updatedAt,
      };
      const idx = items.findIndex((x) => x.id === input.id);
      const next = [...items];
      next[idx] = updated;
      saveImages(next);
      return updated;
    }
  },

  async getById(id: string): Promise<ImageItem> {
    // Use HTTP client to fetch from the API
    return await imagesHttpClient.getById(id);
  },

  async remove(id: string): Promise<void> {
    // Use HTTP client to delete from the API
    await imagesHttpClient.remove(id);
    
    // Also remove from local storage
    const items = loadImages();
    const next = items.filter((x) => x.id !== id);
    saveImages(next);
  },
};


