import type { CreateFileInput, FileItem, UpdateFileInput } from "./types";
import { loadFiles, saveFiles } from "./localStore";
import { filesHttpClient } from "./httpClient";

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
export const filesClient = {
  async list(): Promise<FileItem[]> {
    // Use HTTP client to fetch from API
    try {
      const items = await filesHttpClient.list();
      return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    } catch (error) {
      // Fallback to local storage if API fails
      console.error("Failed to fetch files from API, using local storage:", error);
      const items = loadFiles();
      return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }
  },

  async create(input: CreateFileInput): Promise<FileItem> {
    // Use HTTP client to upload to the API
    const item = await filesHttpClient.create(input);
    
    // Also save to local storage for now (until list/delete endpoints are available)
    const items = loadFiles();
    const next = [item, ...items];
    saveFiles(next);
    return item;
  },

  async update(input: UpdateFileInput): Promise<FileItem> {
    const items = loadFiles();
    const existing = items.find((x) => x.id === input.id);
    if (!existing) throw new Error("File not found");

    // If a new file is provided, upload it using the HTTP client
    if (input.file) {
      const updated = await filesHttpClient.update({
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
      saveFiles(next);
      return next[idx]!;
    } else {
      // No file upload, just update title locally
      const updatedAt = nowIso();
      const title = typeof input.title === "string" ? input.title.trim() : existing.title;
      const updated: FileItem = {
        ...existing,
        title: title || "Untitled",
        updatedAt,
      };
      const idx = items.findIndex((x) => x.id === input.id);
      const next = [...items];
      next[idx] = updated;
      saveFiles(next);
      return updated;
    }
  },

  async getById(id: string): Promise<FileItem> {
    // Use HTTP client to fetch from the API
    return await filesHttpClient.getById(id);
  },

  async remove(id: string): Promise<void> {
    // Use HTTP client to delete from the API
    await filesHttpClient.remove(id);
    
    // Also remove from local storage
    const items = loadFiles();
    const next = items.filter((x) => x.id !== id);
    saveFiles(next);
  },
};

