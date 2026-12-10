"use client";

import React, { useRef, useState, useEffect, useId } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Check } from "lucide-react";
import { useOnClickOutside } from "@/hooks/useOnClickOutside";
import { cn } from "@/lib/utils";

export interface FluidDropdownItem {
  label: string;
  value: string;
  icon?: React.ReactNode;
}

export type FluidDropdownOption = string | FluidDropdownItem;

export interface FluidDropdownProps {
  items: FluidDropdownOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  width?: string | number;
  className?: string;
  menuClassName?: string;
  align?: "left" | "right";
  disabled?: boolean;
}

interface HighlightRect {
  x: number;
  y: number;
  width: number;
  height: number;
  visible: boolean;
}

export const FluidDropdown: React.FC<FluidDropdownProps> = ({
  items,
  value,
  onChange,
  placeholder = "Select option",
  width = "180px",
  className,
  menuClassName,
  align = "left",
  disabled = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [highlight, setHighlight] = useState<HighlightRect>({
    x: 0,
    y: 0,
    width: 0,
    height: 0,
    visible: false,
  });

  const dropdownId = useId();

  // Normalize options to uniform { label, value, icon } objects
  const normalizedItems: FluidDropdownItem[] = items.map((item) =>
    typeof item === "string" ? { label: item, value: item } : item
  );

  const selectedItem = normalizedItems.find((item) => item.value === value);

  useOnClickOutside(containerRef, () => {
    if (isOpen) {
      setIsOpen(false);
      setHighlight((prev) => ({ ...prev, visible: false }));
    }
  });

  // Handle ESC key to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  const handleItemHover = (el: HTMLElement) => {
    setHighlight({
      x: el.offsetLeft,
      y: el.offsetTop,
      width: el.offsetWidth,
      height: el.offsetHeight,
      visible: true,
    });
  };

  const handleMenuLeave = () => {
    setHighlight((prev) => ({ ...prev, visible: false }));
  };

  const handleSelect = (itemValue: string) => {
    onChange(itemValue);
    setIsOpen(false);
    setHighlight((prev) => ({ ...prev, visible: false }));
  };

  return (
    <div
      ref={containerRef}
      className={cn("relative inline-block text-left select-none", className)}
      style={{ width }}
    >
      {/* Trigger Button */}
      <button
        type="button"
        id={dropdownId}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        disabled={disabled}
        onClick={() => !disabled && setIsOpen((prev) => !prev)}
        className={cn(
          "w-full h-9 px-3 flex items-center justify-between gap-2.5",
          "rounded-xl text-[13.5px] font-medium tracking-tight",
          "bg-white/[0.045] hover:bg-white/[0.08] active:scale-[0.98]",
          "border border-white/[0.07] hover:border-white/[0.12]",
          "text-white/90 hover:text-white",
          "backdrop-blur-md transition-all duration-200 ease-out",
          "focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500/50",
          isOpen && "bg-white/[0.09] border-white/[0.15] text-white shadow-sm",
          disabled && "opacity-40 cursor-not-allowed hover:bg-white/[0.045] active:scale-100"
        )}
      >
        <span className="truncate flex items-center gap-2">
          {selectedItem?.icon && (
            <span className="flex-shrink-0 text-white/60">{selectedItem.icon}</span>
          )}
          {selectedItem ? selectedItem.label : placeholder}
        </span>
        <ChevronDown
          className={cn(
            "w-3.5 h-3.5 flex-shrink-0 text-white/50 transition-transform duration-200 ease-out",
            isOpen && "rotate-180 text-white"
          )}
        />
      </button>

      {/* Dropdown Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            ref={menuRef}
            initial={{ opacity: 0, scale: 0.96, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -6 }}
            transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
            onMouseLeave={handleMenuLeave}
            role="listbox"
            aria-labelledby={dropdownId}
            className={cn(
              "absolute z-50 mt-1.5 min-w-full p-1.5",
              "rounded-2xl bg-[#18141f]/95 backdrop-blur-2xl",
              "border border-white/10",
              "shadow-[0_20px_45px_-10px_rgba(0,0,0,0.8),0_0_0_1px_rgba(255,255,255,0.06)]",
              align === "right" ? "right-0" : "left-0",
              menuClassName
            )}
            style={{ width: "max-content", minWidth: "100%" }}
          >
            {/* Fluid Floating Highlight Pill */}
            <motion.div
              aria-hidden="true"
              initial={false}
              animate={{
                x: highlight.x,
                y: highlight.y,
                width: highlight.width,
                height: highlight.height,
                opacity: highlight.visible ? 1 : 0,
              }}
              transition={{
                type: "spring",
                stiffness: 550,
                damping: 38,
                mass: 0.6,
                opacity: { duration: 0.12 },
              }}
              className="absolute top-0 left-0 rounded-[9px] bg-white/[0.08] pointer-events-none"
            />

            {/* Menu Items */}
            <div className="relative flex flex-col gap-0.5">
              {normalizedItems.map((item) => {
                const isSelected = item.value === value;

                return (
                  <button
                    key={item.value}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={(e) => handleItemHover(e.currentTarget)}
                    onClick={() => handleSelect(item.value)}
                    className={cn(
                      "relative z-10 w-full h-[34px] px-2.5 flex items-center justify-between gap-3",
                      "rounded-[9px] text-[13.5px] font-medium tracking-tight text-left",
                      "text-white/80 hover:text-white transition-colors duration-150",
                      "cursor-pointer outline-none select-none",
                      isSelected && "text-white font-semibold"
                    )}
                  >
                    <span className="flex items-center gap-2 truncate">
                      {item.icon && (
                        <span className="flex-shrink-0 text-white/60">{item.icon}</span>
                      )}
                      <span>{item.label}</span>
                    </span>

                    {isSelected && (
                      <Check className="w-3.5 h-3.5 flex-shrink-0 text-purple-400 stroke-[2.5]" />
                    )}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
