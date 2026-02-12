"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import ImageCrud from "@/components/images/ImageCrud";
import FileCrud from "@/components/files/FileCrud";
import BackgroundCar from "@/components/3d/BackgroundCar";
import { useTheme } from "@/contexts/ThemeContext";

type Tab = "images" | "files";

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("images");
  const { setTheme } = useTheme();

  // Update theme context when tab changes
  useEffect(() => {
    setTheme(activeTab);
  }, [activeTab, setTheme]);

  console.log("Active Tab:", activeTab);

  return (
    <div className="space-y-10 relative" data-scroll-section>
      {/* Background Rotating Car */}
      <BackgroundCar theme={activeTab} />

      {/* Header Section */}
      <div className="flex flex-col gap-8 relative z-10" data-scroll data-scroll-speed="0.5">
        <div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground mb-3">
            Media Library
          </h1>
          <p className="text-base md:text-lg text-(--muted) max-w-3xl">
            Manage and organize your images and documents with Cloudinary integration
          </p>
        </div>

        {/* Tabs */}
        <div 
          className={`flex gap-2 p-1.5 rounded-2xl bg-[rgba(0,0,0,0.6)] border w-fit backdrop-blur-sm transition-all duration-300`}
          style={{
            borderColor: activeTab === "images" ? "#0000ff" : "#ff00ff"
          }}
        >
          <button
            onClick={() => setActiveTab("images")}
            className={`px-8 py-3 text-base font-medium transition-all duration-300 rounded-xl transform ${
              activeTab === "images"
                ? "bg-[rgba(0,0,255,0.2)] text-foreground shadow-lg shadow-[rgba(0,0,255,0.4)] border border-[#0000ff] scale-105"
                : "text-(--muted) hover:text-foreground hover:scale-105"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <span className="transition-transform duration-300 hover:rotate-12 text-lg">🖼️</span>
              <span>Images</span>
            </span>
          </button>
          <button
            onClick={() => setActiveTab("files")}
            className={`px-8 py-3 text-base font-medium transition-all duration-300 rounded-xl transform ${
              activeTab === "files"
                ? "bg-[rgba(255,0,255,0.2)] text-foreground shadow-lg shadow-[rgba(255,0,255,0.4)] border border-[#ff00ff] scale-105"
                : "text-(--muted) hover:text-foreground hover:scale-105"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <span className="transition-transform duration-300 hover:rotate-12 text-lg">📄</span>
              <span>Files</span>
            </span>
          </button>
        </div>
      </div>

      {/* Tab Content */}
      <div className="relative z-10">
        {activeTab === "images" && <ImageCrud />}
        {activeTab === "files" && <FileCrud />}
      </div>
    </div>
  );
}
