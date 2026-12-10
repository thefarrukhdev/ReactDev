"use client";

import React, { useState } from "react";
import { FluidDropdown } from "./FluidDropdown";
import { Sparkles, Layers, Wand2, Type, Box, SlidersHorizontal, Search } from "lucide-react";

export const FluidDropdownDemo: React.FC = () => {
  const [category, setCategory] = useState("All Components");
  const [sort, setSort] = useState("Newest");
  const [search, setSearch] = useState("");

  const categories = [
    { label: "All Components", value: "All Components", icon: <Layers className="w-3.5 h-3.5" /> },
    { label: "Animations", value: "Animations", icon: <Wand2 className="w-3.5 h-3.5" /> },
    { label: "Backgrounds", value: "Backgrounds", icon: <Sparkles className="w-3.5 h-3.5" /> },
    { label: "Components", value: "Components", icon: <Box className="w-3.5 h-3.5" /> },
    { label: "Text Animations", value: "Text Animations", icon: <Type className="w-3.5 h-3.5" /> },
    { label: "Micro Interactions", value: "Micro", icon: <SlidersHorizontal className="w-3.5 h-3.5" /> },
  ];

  const sortOptions = ["Newest", "A to Z", "Most Popular"];

  return (
    <div className="w-full max-w-3xl mx-auto flex flex-col gap-8 p-6 md:p-8 rounded-3xl bg-[#120f18]/80 border border-white/10 backdrop-blur-xl shadow-2xl">
      {/* Header section matching React Bits */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <span>Components</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30 font-medium">
              Fluid Spring
            </span>
          </h2>
          <p className="text-xs text-white/50 mt-1">
            Hover over options to experience the physics-based floating highlight
          </p>
        </div>

        {/* The React Bits Toolbar */}
        <div className="flex items-center flex-wrap gap-2.5 w-full md:w-auto">
          {/* Search box */}
          <div className="relative flex-1 md:w-44 h-9">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/40" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search..."
              className="w-full h-full pl-8 pr-3 rounded-xl bg-white/[0.045] hover:bg-white/[0.08] focus:bg-white/[0.08] border border-white/[0.07] focus:border-purple-500/40 text-xs text-white placeholder-white/40 outline-none transition-colors"
            />
          </div>

          {/* Category Dropdown */}
          <FluidDropdown
            items={categories}
            value={category}
            onChange={setCategory}
            width="170px"
          />

          {/* Sort Dropdown */}
          <FluidDropdown
            items={sortOptions}
            value={sort}
            onChange={setSort}
            width="125px"
            align="right"
          />
        </div>
      </div>

      {/* Selected State Showcase */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.06] flex flex-col gap-1">
          <span className="text-[11px] uppercase tracking-wider text-white/40 font-semibold">
            Active Category
          </span>
          <span className="text-sm font-semibold text-purple-300">
            {category}
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.06] flex flex-col gap-1">
          <span className="text-[11px] uppercase tracking-wider text-white/40 font-semibold">
            Sort Order
          </span>
          <span className="text-sm font-semibold text-emerald-300">
            {sort}
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.06] flex flex-col gap-1">
          <span className="text-[11px] uppercase tracking-wider text-white/40 font-semibold">
            Animation Engine
          </span>
          <span className="text-sm font-semibold text-sky-300">
            Framer Motion (Spring)
          </span>
        </div>
      </div>
    </div>
  );
};
