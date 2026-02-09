"use client";

import { useEffect, useMemo, useState } from "react";
import type { ImageItem } from "@/lib/images/types";
import { imagesClient } from "@/lib/images/client";
import Button from "@/components/ui/Button";
import Dialog from "@/components/ui/Dialog";
import UploadCelebration from "@/components/ui/UploadCelebration";
import Select from "@/components/ui/Select";

type EditorMode = "create" | "edit";
type SortMode = "newest" | "oldest" | "title";

function sortItems(items: ImageItem[], mode: SortMode) {
  const copy = [...items];
  if (mode === "oldest") return copy.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  if (mode === "title") return copy.sort((a, b) => a.title.localeCompare(b.title));
  return copy.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export default function ImageCrud() {
  const [items, setItems] = useState<ImageItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [query, setQuery] = useState("");
  const [sortMode, setSortMode] = useState<SortMode>("newest");

  const [editorOpen, setEditorOpen] = useState(false);
  const [editorMode, setEditorMode] = useState<EditorMode>("create");
  const [editing, setEditing] = useState<ImageItem | null>(null);

  const [confirmDelete, setConfirmDelete] = useState<ImageItem | null>(null);

  const [title, setTitle] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);

  const count = useMemo(() => items.length, [items.length]);

  const visibleItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = q
      ? items.filter((x) => x.title.toLowerCase().includes(q))
      : items;
    return sortItems(filtered, sortMode);
  }, [items, query, sortMode]);

  async function refresh() {
    setError(null);
    setLoading(true);
    try {
      const data = await imagesClient.list();
      setItems(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load images");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void refresh();
  }, []);

  useEffect(() => {
    if (!file) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }

  function handleDragLeave(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile && droppedFile.type.startsWith("image/")) {
      setFile(droppedFile);
    }
  }

  function openCreate() {
    setEditorMode("create");
    setEditing(null);
    setTitle("");
    setFile(null);
    setPreview(null);
    setEditorOpen(true);
  }

  function openEdit(item: ImageItem) {
    setEditorMode("edit");
    setEditing(item);
    setTitle(item.title);
    setFile(null); // No file needed for update - only title can be updated
    setPreview(item.url);
    setEditorOpen(true);
  }

  async function onSave() {
    setSaving(true);
    setError(null);
    try {
      if (editorMode === "create") {
        if (!file) throw new Error("Please choose an image file");
        await imagesClient.create({ title, file });
        // Show celebration on successful upload
        setShowCelebration(true);
      } else {
        if (!editing) return;
        // Update only supports title, not file
        await imagesClient.update({ id: editing.id, title });
      }
      setEditorOpen(false);
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to save image");
    } finally {
      setSaving(false);
    }
  }

  async function onDeleteConfirmed() {
    if (!confirmDelete) return;
    setSaving(true);
    setError(null);
    try {
      await imagesClient.remove(confirmDelete.id);
      setConfirmDelete(null);
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to delete image");
    } finally {
      setSaving(false);
    }
  }

  async function handleImageClick(item: ImageItem) {
    // Navigate to the view page
    window.location.href = `/view/image/${item.id}`;
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Control Panel */}
      <div className="relative overflow-hidden rounded-3xl border border-[#0000ff] bg-[rgba(0,0,0,0.8)] backdrop-blur-sm p-8 shadow-lg card-3d animate-slide-in">
        <div className="pointer-events-none absolute inset-0 opacity-60 [background:radial-gradient(circle_at_15%_10%,rgba(0,0,255,0.2),transparent_55%),radial-gradient(circle_at_85%_30%,rgba(0,0,255,0.15),transparent_60%)]" />
        <div className="relative space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="h-14 w-14 rounded-2xl bg-[rgba(0,0,255,0.2)] border border-[#0000ff] flex items-center justify-center transition-transform duration-300 hover:scale-110 hover:rotate-12">
                <span className="text-2xl">🖼️</span>
              </div>
              <div>
                <div className="text-2xl font-semibold tracking-tight text-foreground">
                  Image Library
                </div>
                <div className="text-sm text-(--muted) mt-1">
                  {count} {count === 1 ? "image" : "images"} stored
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button 
                variant="secondary" 
                onClick={() => void refresh()}
                className="transition-all duration-300 hover:scale-105 hover:-rotate-12 active:scale-95 ring-1 ring-[#0000ff]"
              >
                <span className="flex items-center gap-1.5">
                  <span className="transition-transform duration-300 hover:rotate-180">↻</span>
                  <span>Refresh</span>
                </span>
              </Button>
              <Button 
                variant="primary" 
                onClick={openCreate}
                className="transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-[rgba(0,0,255,0.5)] active:scale-95"
              >
                <span className="flex items-center gap-1.5">
                  <span className="transition-transform duration-300 hover:rotate-90">+</span>
                  <span>Upload Image</span>
                </span>
              </Button>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative flex-1 min-w-[200px]">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-(--muted) text-base">
                🔍
              </span>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search images by name…"
                className="h-10 w-full rounded-xl border border-[#0000ff] bg-[rgba(0,0,0,0.6)] pl-10 pr-3 text-sm outline-none transition-all duration-300 focus:border-[#0000ff] focus:bg-[rgba(0,0,0,0.8)] focus:scale-[1.02] focus:shadow-lg focus:shadow-[rgba(0,0,255,0.4)]"
              />
            </div>

            <Select
              value={sortMode}
              onChange={(value) => setSortMode(value as SortMode)}
              theme="images"
              options={[
                { value: "newest", label: "Newest First" },
                { value: "oldest", label: "Oldest First" },
                { value: "title", label: "Title A–Z" },
              ]}
            />

            {query.trim() && (
              <div className="text-xs text-(--muted) whitespace-nowrap ml-auto">
                Showing <span className="text-foreground font-medium">{visibleItems.length}</span> of <span className="text-foreground font-medium">{count}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {error ? (
        <div className="rounded-xl border border-[rgba(239,68,68,0.35)] bg-[rgba(239,68,68,0.10)] px-4 py-3 text-sm animate-scale-in backdrop-blur-sm">
          {error}
        </div>
      ) : null}

      <div className="rounded-3xl border border-(--card-border) bg-(--card) p-6 animate-fade-in">
        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                // eslint-disable-next-line react/no-array-index-key
                key={i}
                className="overflow-hidden rounded-xl border border-(--card-border) bg-[rgba(0,0,0,0.2)] backdrop-blur-sm stagger-item"
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                <div className="aspect-square w-full relative overflow-hidden">
                  <div className="absolute inset-0 bg-linear-to-br from-[rgba(59,130,246,0.1)] to-[rgba(29,78,216,0.05)] animate-pulse" />
                  <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.1),transparent)] bg-size-[200%_100%] animate-[shimmer_2s_infinite]" />
                </div>
                <div className="space-y-2 p-4">
                  <div className="h-4 w-2/3 rounded bg-[rgba(255,255,255,0.06)] animate-pulse" />
                  <div className="h-3 w-1/2 rounded bg-[rgba(255,255,255,0.06)] animate-pulse" />
                  <div className="h-9 w-full rounded-xl bg-[rgba(255,255,255,0.06)] animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        ) : visibleItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-dashed border-[#0000ff] bg-[rgba(0,0,0,0.6)] px-6 py-16 text-center">
            <div className="text-5xl mb-2">📭</div>
            <div className="text-lg font-semibold text-foreground">No images found</div>
            <div className="text-sm text-(--muted) max-w-md">
              {query.trim() ? "Try a different search term" : "Get started by uploading your first image"}
            </div>
            <div className="flex items-center gap-2 mt-2">
              {query.trim() && (
                <Button variant="secondary" onClick={() => setQuery("")} className="ring-1 ring-[#0000ff]">
                  Clear search
                </Button>
              )}
              <Button variant="primary" onClick={openCreate}>
                <span className="flex items-center gap-1.5">
                  <span>+</span>
                  <span>Upload Image</span>
                </span>
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
            {visibleItems.map((it, index) => (
              <div
                key={it.id}
                onClick={() => void handleImageClick(it)}
                className="stagger-item card-3d group relative overflow-hidden rounded-xl border border-[#0000ff] bg-[rgba(0,0,0,0.6)] backdrop-blur-sm transition-all duration-300 hover:border-[#0000ff] hover:shadow-2xl hover:shadow-[rgba(0,0,255,0.5)] cursor-pointer"
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 [background:radial-gradient(circle_at_30%_20%,rgba(0,0,255,0.2),transparent_55%)]" />
                <div className="relative aspect-square w-full overflow-hidden bg-[rgba(0,0,0,0.3)] transform-gpu">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={it.url}
                    alt={it.title}
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-125 group-hover:rotate-2"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-black/60 via-transparent to-transparent" />
                  <div className="absolute left-2 top-2 rounded-lg border border-[#0000ff] bg-[rgba(0,0,0,0.9)] backdrop-blur px-2 py-1 text-[10px] font-medium text-foreground transition-transform duration-300 group-hover:scale-110">
                    Cloudinary
                  </div>
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 group-hover:scale-110">
                    <div className="rounded-full bg-[rgba(59,130,246,0.2)] backdrop-blur p-3 border border-[rgba(59,130,246,0.3)] transform transition-transform duration-300 group-hover:rotate-12">
                      <span className="text-xl">👁️</span>
                    </div>
                  </div>
                </div>

                <div className="p-4 space-y-3 transform-gpu">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-foreground transition-transform duration-300 group-hover:translate-x-1">
                      {it.title}
                    </div>
                    <div className="mt-1 text-xs text-(--muted) opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      {new Date(it.updatedAt).toLocaleDateString()}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0" onClick={(e) => e.stopPropagation()}>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => openEdit(it)}
                      className="flex-1 transition-transform duration-200 hover:scale-105 active:scale-95 ring-1 ring-[#0000ff]"
                    >
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => setConfirmDelete(it)}
                      className="flex-1 transition-transform duration-200 hover:scale-105 active:scale-95"
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Dialog
        open={editorOpen}
        title={editorMode === "create" ? "Upload image" : "Edit image"}
        description={
          editorMode === "create"
            ? "Choose an image and give it a title."
            : "Update the image title. The image file cannot be changed."
        }
        onClose={() => setEditorOpen(false)}
        theme="images"
      >
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm text-(--muted)">Title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Profile banner"
              className="h-11 w-full rounded-xl border border-[#0000ff] bg-[rgba(0,0,0,0.6)] px-3 text-sm outline-none focus:border-[#0000ff] focus:shadow-lg focus:shadow-[rgba(0,0,255,0.4)]"
            />
          </div>

          {editorMode === "create" && (
            <div className="space-y-2">
              <label className="text-sm text-(--muted)">
                Image file
              </label>
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`relative rounded-xl border-2 border-dashed transition-all duration-300 min-h-[120px] flex items-center justify-center transform-gpu ${
                  isDragging
                    ? "border-[#0000ff] bg-[rgba(0,0,255,0.2)] scale-105 rotate-1 shadow-lg shadow-[rgba(0,0,255,0.4)]"
                    : "border-[#0000ff] bg-[rgba(0,0,0,0.6)] hover:border-[#0000ff] hover:bg-[rgba(0,0,255,0.1)]"
                }`}
              >
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const selected = e.target.files?.[0] ?? null;
                    if (selected) {
                      console.log("Uploaded file:", selected);
                      console.log("File meta:", {
                        name: selected.name,
                        type: selected.type,
                        size: selected.size,
                        lastModified: selected.lastModified,
                      });
                    }
                    setFile(selected);
                  }}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <div className="text-center px-4 py-8 pointer-events-none">
                  <div className="text-sm text-(--muted)">
                    {isDragging ? (
                      <span className="text-[#0000ff] font-medium">Drop image here</span>
                    ) : (
                      <span>Drag & drop an image here, or click to browse</span>
                    )}
                  </div>
                  {file && !isDragging && (
                    <div className="mt-2 text-xs text-(--muted)">
                      Selected: {file.name}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
          
          {editorMode === "edit" && (
            <div className="rounded-xl border border-[#0000ff] bg-[rgba(0,0,0,0.6)] p-4">
              <div className="text-xs text-(--muted) mb-2">Current Image:</div>
              {preview && (
                <div className="overflow-hidden rounded-lg border border-[#0000ff]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={preview}
                    alt="Current image"
                    className="h-32 w-full object-cover"
                  />
                </div>
              )}
              <div className="text-xs text-(--muted) mt-2">
                Note: Only the title can be updated. The image file cannot be changed.
              </div>
            </div>
          )}

          {preview ? (
            <div className="overflow-hidden rounded-2xl border border-(--card-border) bg-[rgba(0,0,0,0.18)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={preview}
                alt="Preview"
                className="h-60 w-full object-cover"
              />
            </div>
          ) : null}

          <div className="flex items-center justify-end gap-2">
            <Button
              variant="ghost"
              onClick={() => setEditorOpen(false)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button variant="primary" onClick={() => void onSave()} disabled={saving}>
              {saving ? "Saving…" : "Save"}
            </Button>
          </div>
        </div>
      </Dialog>

      <Dialog
        open={!!confirmDelete}
        title="Delete image?"
        description="This cannot be undone (local mock storage)."
        onClose={() => setConfirmDelete(null)}
        theme="images"
      >
        <div className="space-y-4">
          <div className="text-sm text-(--muted)">
            You’re about to delete{" "}
            <span className="text-foreground">
              {confirmDelete?.title}
            </span>
            .
          </div>
          <div className="flex items-center justify-end gap-2">
            <Button
              variant="ghost"
              onClick={() => setConfirmDelete(null)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => void onDeleteConfirmed()}
              disabled={saving}
            >
              {saving ? "Deleting…" : "Delete"}
            </Button>
          </div>
        </div>
      </Dialog>

      {/* Upload Celebration */}
      <UploadCelebration 
        show={showCelebration} 
        onClose={() => setShowCelebration(false)}
        theme="images"
      />
    </div>
  );
}


