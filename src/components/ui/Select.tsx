"use client";

import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";

interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  theme?: "images" | "files";
  className?: string;
}

export default function Select({
  value,
  onChange,
  options,
  theme = "images",
  className = "",
}: SelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0, width: 0 });
  const selectRef = useRef<HTMLDivElement>(null);
  const selectedOption = options.find((opt) => opt.value === value) || options[0];

  const isBlueTheme = theme === "images";
  const borderColor = isBlueTheme ? "#0000ff" : "#ff00ff";
  const shadowColor = isBlueTheme ? "rgba(0,0,255,0.4)" : "rgba(255,0,255,0.4)";
  const hoverBg = isBlueTheme ? "rgba(0,0,255,0.1)" : "rgba(255,0,255,0.1)";
  const activeBg = isBlueTheme ? "rgba(0,0,255,0.15)" : "rgba(255,0,255,0.15)";

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (selectRef.current && !selectRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    function updatePosition() {
      if (selectRef.current) {
        const rect = selectRef.current.getBoundingClientRect();
        setDropdownPosition({
          top: rect.bottom + window.scrollY + 8, // 8px = mt-2 equivalent
          left: rect.left + window.scrollX,
          width: rect.width,
        });
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      updatePosition();
      
      // Update position on scroll or resize
      window.addEventListener("scroll", updatePosition, true);
      window.addEventListener("resize", updatePosition);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("resize", updatePosition);
    };
  }, [isOpen]);

  return (
    <div ref={selectRef} className={`relative z-[100] ${className}`}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`
          h-10 w-full sm:w-40 rounded-xl border px-4 text-sm text-foreground
          bg-[rgba(0,0,0,0.6)] backdrop-blur-sm
          transition-all duration-300
          flex items-center justify-between gap-2
          hover:bg-[rgba(0,0,0,0.8)] hover:scale-[1.02]
          focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-black
          ${isOpen ? "scale-[1.02] shadow-lg" : ""}
        `}
        style={{
          borderColor: borderColor,
          boxShadow: isOpen ? `0 0 20px ${shadowColor}` : "none",
        }}
      >
        <span className="font-medium">{selectedOption.label}</span>
        <span
          className={`transition-transform duration-300 text-xs ${
            isOpen ? "rotate-180" : ""
          }`}
          style={{ color: borderColor }}
        >
          ▼
        </span>
      </button>

      {/* Dropdown Menu - Rendered via Portal to ensure it's above everything */}
      {isOpen && typeof window !== "undefined" && createPortal(
        <div
          className={`
            fixed rounded-xl border
            bg-[rgba(0,0,0,0.95)] backdrop-blur-md
            shadow-2xl overflow-hidden
            animate-scale-in
          `}
          style={{
            top: `${dropdownPosition.top}px`,
            left: `${dropdownPosition.left}px`,
            width: `${dropdownPosition.width}px`,
            borderColor: borderColor,
            boxShadow: `0 10px 40px rgba(0,0,0,0.8), 0 0 20px ${shadowColor}`,
            zIndex: 1000,
          }}
        >
          <div className="py-1">
            {options.map((option) => {
              const isSelected = option.value === value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => {
                    onChange(option.value);
                    setIsOpen(false);
                  }}
                  className={`
                    w-full px-4 py-2.5 text-left text-sm
                    transition-all duration-200
                    flex items-center justify-between gap-2
                    ${
                      isSelected
                        ? "font-semibold text-foreground"
                        : "text-(--muted) hover:text-foreground"
                    }
                  `}
                  style={{
                    backgroundColor: isSelected ? activeBg : "transparent",
                  }}
                  onMouseEnter={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.backgroundColor = hoverBg;
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.backgroundColor = "transparent";
                    }
                  }}
                >
                  <span>{option.label}</span>
                  {isSelected && (
                    <span className="text-base" style={{ color: borderColor }}>
                      ✓
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}

