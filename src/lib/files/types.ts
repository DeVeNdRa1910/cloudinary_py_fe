export type FileItem = {
  id: string;
  title: string;
  /**
   * For now, we store a dataURL (base64) in localStorage.
   * After API integration, this will typically be a CDN URL.
   */
  url: string;
  fileName: string;
  fileSize: number;
  fileType: string;
  createdAt: string; // ISO
  updatedAt: string; // ISO
};

export type CreateFileInput = {
  title: string;
  /**
   * For API integration, you'll likely send `file` to upload.
   * For now we accept it to build a preview + local dataURL.
   */
  file: File;
};

export type UpdateFileInput = {
  id: string;
  title?: string;
  file?: File | null;
};

