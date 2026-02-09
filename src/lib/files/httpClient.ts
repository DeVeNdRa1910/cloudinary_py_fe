import type { CreateFileInput, FileItem, UpdateFileInput } from "./types";
import { http } from "@/lib/http";

function nowIso() {
  return new Date().toISOString();
}

function genId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

/**
 * API response type for the files list endpoint
 */
type ApiFileResponse = {
  files: Array<{
    id: number;
    file_name: string;
    file_type: string;
    created_at: string;
    cloudinary_url: string;
    file_size?: number;
  }>;
};

/**
 * API response type for a single file
 */
type ApiFileItem = {
  id: number;
  file_name: string;
  file_type: string;
  created_at: string;
  cloudinary_url: string;
  file_size?: number;
};

/**
 * HTTP client for file operations using the backend API.
 */
export const filesHttpClient = {
  async list(): Promise<FileItem[]> {
    const { data } = await http.get<ApiFileResponse>("/file/");
    
    // Map API response to FileItem format
    return data.files.map((file) => ({
      id: String(file.id),
      title: file.file_name,
      url: file.cloudinary_url,
      fileName: file.file_name,
      fileSize: file.file_size || 0,
      fileType: file.file_type || "application/octet-stream",
      createdAt: file.created_at,
      updatedAt: file.created_at, // API doesn't provide updated_at, so use created_at
    }));
  },

  async getById(id: string): Promise<FileItem> {
    // GET /file/{file_id}
    const { data } = await http.get<ApiFileItem>(`/file/${id}`);
    
    return {
      id: String(data.id),
      title: data.file_name,
      url: data.cloudinary_url,
      fileName: data.file_name,
      fileSize: data.file_size || 0,
      fileType: data.file_type || "application/octet-stream",
      createdAt: data.created_at,
      updatedAt: data.created_at,
    };
  },

  async create(input: CreateFileInput): Promise<FileItem> {
    const form = new FormData();
    
    // POST /file endpoint - multipart/form-data with 'file' field
    form.append("file", input.file);
    
    // The http interceptor will handle Content-Type automatically for FormData
    const { data } = await http.post<string>("/file", form);
    
    // API returns a string (URL), so we construct the FileItem
    const createdAt = nowIso();
    const item: FileItem = {
      id: genId(),
      title: input.title.trim() || "Untitled",
      url: data, // The URL returned from the API
      fileName: input.file.name,
      fileSize: input.file.size,
      fileType: input.file.type || "application/octet-stream",
      createdAt,
      updatedAt: createdAt,
    };
    
    return item;
  },

  async update(input: UpdateFileInput): Promise<FileItem> {
    // PUT /file/{file_id} - Only updates the file name
    // Get the current file data first to preserve URL and other fields
    const currentFile = await this.getById(input.id);
    
    // PUT request with file name in query parameter
    // According to API docs: PUT /file/{file_id} with request query parameter
    const fileNameToUpdate = input.title?.trim() || currentFile.title;
    
    // Send file name in the request query parameter as JSON string
    const { data } = await http.put<string>(`/file/${input.id}`, null, {
      params: {
        request: JSON.stringify({ file_name: fileNameToUpdate })
      }
    });
    
    // API returns a string response
    // Update the FileItem with new file name while preserving other fields
    const updatedAt = nowIso();
    const item: FileItem = {
      id: input.id,
      title: fileNameToUpdate,
      url: currentFile.url, // Keep the existing URL (can't change file via PUT)
      fileName: fileNameToUpdate,
      fileSize: currentFile.fileSize, // Keep the existing file size
      fileType: currentFile.fileType, // Keep the existing file type
      createdAt: currentFile.createdAt, // Keep the original createdAt
      updatedAt,
    };
    
    return item;
  },

  async remove(id: string): Promise<void> {
    // DELETE /file/{file_id}
    // API: DELETE /file/{file_id}
    // Response: 200 (Successful Response) returns "string"
    // Error: 422 (Validation Error) for invalid file_id
    await http.delete(`/file/${id}`);
  },
};

