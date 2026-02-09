import type { CreateImageInput, ImageItem, UpdateImageInput } from "./types";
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
 * Determines if a file is an image based on its MIME type
 */
function isImageFile(file: File): boolean {
  return file.type.startsWith("image/");
}

/**
 * API response type for the images list endpoint
 */
type ApiImageResponse = {
  images: Array<{
    id: number;
    file_name: string;
    file_type: string;
    created_at: string;
    cloudinary_url: string;
  }>;
};

/**
 * API response type for a single image
 */
type ApiImageItem = {
  id: number;
  file_name: string;
  file_type: string;
  created_at: string;
  cloudinary_url: string;
};

/**
 * HTTP client for image operations using the backend API.
 */
export const imagesHttpClient = {
  async list(): Promise<ImageItem[]> {
    const { data } = await http.get<ApiImageResponse>("/image/");
    
    // Map API response to ImageItem format
    return data.images.map((img) => ({
      id: String(img.id),
      title: img.file_name,
      url: img.cloudinary_url,
      createdAt: img.created_at,
      updatedAt: img.created_at, // API doesn't provide updated_at, so use created_at
    }));
  },

  async create(input: CreateImageInput): Promise<ImageItem> {
    const form = new FormData();
    
    // Use /image/ for image files, /file/file for other files
    const endpoint = isImageFile(input.file) ? "/image/" : "/file/file";
    const fieldName = isImageFile(input.file) ? "image" : "file";
    
    form.append(fieldName, input.file);
    
    // The http interceptor will handle Content-Type automatically for FormData
    const { data } = await http.post<string>(endpoint, form);
    
    // API returns a string (URL), so we construct the ImageItem
    const createdAt = nowIso();
    const item: ImageItem = {
      id: genId(),
      title: input.title.trim() || "Untitled",
      url: data, // The URL returned from the API
      createdAt,
      updatedAt: createdAt,
    };
    
    return item;
  },

  async update(input: UpdateImageInput): Promise<ImageItem> {
    // PUT /image/{image_id} - Only updates the title
    // Get the current image data first to preserve URL and other fields
    const currentImage = await this.getById(input.id);
    
    // PUT request with title in query parameter
    // According to API docs: PUT /image/{image_id} with request query parameter
    const titleToUpdate = input.title?.trim() || currentImage.title;
    
    // Send title in the request query parameter as JSON string
    const { data } = await http.put<string>(`/image/${input.id}`, null, {
      params: {
        request: JSON.stringify({ title: titleToUpdate })
      }
    });
    
    // API returns a string response
    // Update the ImageItem with new title while preserving other fields
    const updatedAt = nowIso();
    const item: ImageItem = {
      id: input.id,
      title: titleToUpdate,
      url: currentImage.url, // Keep the existing URL (can't change image file via PUT)
      createdAt: currentImage.createdAt, // Keep the original createdAt
      updatedAt,
    };
    
    return item;
  },

  async getById(id: string): Promise<ImageItem> {
    // GET /image/{image_id}
    const { data } = await http.get<ApiImageItem>(`/image/${id}`);
    
    return {
      id: String(data.id),
      title: data.file_name,
      url: data.cloudinary_url,
      createdAt: data.created_at,
      updatedAt: data.created_at,
    };
  },

  async remove(id: string): Promise<void> {
    // DELETE /image/{image_id}
    await http.delete(`/image/${id}`);
  },
};


