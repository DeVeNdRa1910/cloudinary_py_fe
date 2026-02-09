export type ImageItem = {
  id: string;
  title: string;
  /**
   * For now, we store a dataURL (base64) in localStorage.
   * After API integration, this will typically be a CDN URL.
   */
  url: string;
  createdAt: string; // ISO
  updatedAt: string; // ISO
};

export type CreateImageInput = {
  title: string;
  /**
   * For API integration, you’ll likely send `file` to upload.
   * For now we accept it to build a preview + local dataURL.
   */
  file: File;
};

export type UpdateImageInput = {
  id: string;
  title?: string;
  file?: File | null;
};


