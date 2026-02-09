"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { imagesClient } from "@/lib/images/client";
import { filesClient } from "@/lib/files/client";
import type { ImageItem } from "@/lib/images/types";
import type { FileItem } from "@/lib/files/types";
import Button from "@/components/ui/Button";
import { useTheme } from "@/contexts/ThemeContext";

export default function ViewPage() {
  const params = useParams();
  const router = useRouter();
  const { setTheme } = useTheme();
  const type = params?.type as string;
  const id = params?.id as string;

  const [item, setItem] = useState<ImageItem | FileItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Update theme context based on type
  useEffect(() => {
    if (type === "image") {
      setTheme("images");
    } else if (type === "file") {
      setTheme("files");
    }
  }, [type, setTheme]);

  useEffect(() => {
    if (!type || !id) return;

    async function fetchItem() {
      setLoading(true);
      setError(null);
      try {
        if (type === "image") {
          const imageData = await imagesClient.getById(id);
          setItem(imageData);
        } else if (type === "file") {
          const fileData = await filesClient.getById(id);
          setItem(fileData);
        } else {
          setError("Invalid type. Use 'image' or 'file'");
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load item");
      } finally {
        setLoading(false);
      }
    }

    void fetchItem();
  }, [type, id]);

  const isImage = type === "image";
  const isPdf = item && "fileType" in item && item.fileType?.includes("pdf");
  const isDocx = item && "fileType" in item && (item.fileType?.includes("docx") || item.fileType?.includes("word"));
  
  // Theme colors based on type
  const borderColor = isImage ? "#0000ff" : "#ff00ff";
  const shadowColor = isImage ? "rgba(0,0,255,0.5)" : "rgba(255,0,255,0.5)";
  const ringColor = isImage ? "#0000ff" : "#ff00ff";
  const buttonBg = isImage ? "rgba(0,0,255,0.2)" : "rgba(255,0,255,0.2)";
  const buttonHover = isImage ? "rgba(0,0,255,0.3)" : "rgba(255,0,255,0.3)";

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="text-lg text-(--muted)">Loading...</div>
        </div>
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4 max-w-md">
          <div className="text-xl font-semibold text-foreground">Error</div>
          <div className="text-sm text-(--muted)">{error || "Item not found"}</div>
          <Button onClick={() => router.back()} variant="secondary">
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#000000]">
      {/* Header */}
      <div 
        className="sticky top-0 z-50 border-b bg-[rgba(0,0,0,0.9)] backdrop-blur-md"
        style={{ borderColor: borderColor }}
      >
        <div className="mx-auto w-full max-w-6xl px-5 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                onClick={() => router.back()}
                style={{ borderColor: ringColor }}
                className="ring-1"
              >
                ← Back
              </Button>
              <div>
                <div className="text-sm font-semibold text-foreground">
                  {isImage ? "Image Viewer" : "File Viewer"}
                </div>
                <div className="text-xs text-(--muted)">
                  {item.title}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                onClick={() => window.open(item.url, "_blank")}
                style={{ borderColor: ringColor }}
                className="ring-1"
              >
                Open in New Tab
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="mx-auto w-full max-w-6xl px-5 py-8">
        <div className="space-y-4">
          {/* Title and Info */}
          <div 
            className="rounded-xl border bg-[rgba(0,0,0,0.8)] p-6"
            style={{ 
              borderColor: borderColor,
              boxShadow: `0 0 20px ${shadowColor}`
            }}
          >
            <div className="space-y-2">
              <h1 className="text-2xl font-bold text-foreground">{item.title}</h1>
              <div className="flex flex-wrap items-center gap-4 text-sm text-(--muted)">
                {isImage ? (
                  <>
                    <span>Type: Image</span>
                    <span>•</span>
                    <span>Created: {new Date(item.createdAt).toLocaleString()}</span>
                  </>
                ) : (
                  <>
                    <span>Type: {"fileType" in item ? item.fileType : "File"}</span>
                    {"fileSize" in item && (
                      <>
                        <span>•</span>
                        <span>Size: {formatFileSize(item.fileSize)}</span>
                      </>
                    )}
                    <span>•</span>
                    <span>Created: {new Date(item.createdAt).toLocaleString()}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Display Area */}
          <div 
            className="rounded-xl border bg-[rgba(0,0,0,0.8)] p-6 min-h-[500px] flex items-center justify-center"
            style={{ 
              borderColor: borderColor,
              boxShadow: `0 0 20px ${shadowColor}`
            }}
          >
            {isImage ? (
              <div className="w-full h-full flex items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.url}
                  alt={item.title}
                  className="max-w-full max-h-[70vh] object-contain rounded-lg"
                />
              </div>
            ) : isPdf ? (
              <div className="w-full h-full flex flex-col items-center justify-center space-y-4">
                <div className="text-6xl mb-4">📄</div>
                <div className="text-lg text-foreground font-semibold">PDF Document</div>
                <div className="text-sm text-(--muted) mb-4">
                  {"fileSize" in item && formatFileSize(item.fileSize)}
                </div>
                <Button
                  variant="primary"
                  onClick={() => window.open(item.url, "_blank")}
                  className="text-white ring-1 transition-all duration-300 hover:scale-105"
                  style={{
                    backgroundColor: buttonBg,
                    borderColor: ringColor,
                    boxShadow: `0 0 10px ${shadowColor}`
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = buttonHover;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = buttonBg;
                  }}
                >
                  Open PDF
                </Button>
              </div>
            ) : isDocx ? (
              <div className="w-full h-full flex flex-col items-center justify-center space-y-4">
                <div className="text-6xl mb-4">📝</div>
                <div className="text-lg text-foreground font-semibold">Word Document</div>
                <div className="text-sm text-(--muted) mb-4">
                  {"fileSize" in item && formatFileSize(item.fileSize)}
                </div>
                <Button
                  variant="primary"
                  onClick={() => window.open(item.url, "_blank")}
                  className="text-white ring-1 transition-all duration-300 hover:scale-105"
                  style={{
                    backgroundColor: buttonBg,
                    borderColor: ringColor,
                    boxShadow: `0 0 10px ${shadowColor}`
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = buttonHover;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = buttonBg;
                  }}
                >
                  Download DOCX
                </Button>
              </div>
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center space-y-4">
                <div className="text-6xl mb-4">📎</div>
                <div className="text-lg text-foreground font-semibold">File</div>
                <div className="text-sm text-(--muted) mb-4">
                  {"fileSize" in item && formatFileSize(item.fileSize)}
                </div>
                <Button
                  variant="primary"
                  onClick={() => window.open(item.url, "_blank")}
                  className="text-white ring-1 transition-all duration-300 hover:scale-105"
                  style={{
                    backgroundColor: buttonBg,
                    borderColor: ringColor,
                    boxShadow: `0 0 10px ${shadowColor}`
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = buttonHover;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = buttonBg;
                  }}
                >
                  Download File
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + " " + sizes[i];
}

