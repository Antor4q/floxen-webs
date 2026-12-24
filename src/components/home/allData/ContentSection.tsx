"use client";

import { useState } from "react";
import {
  CATEGORY_LABELS,
  DesignCategory,
} from "@/src/redux/design/designApi";
import CardsBar from "./CardsBar";

/* value gulo backend er public sort key (popular / recent) */
const SORTS = [
  { label: "Popular", value: "popular" },
  { label: "Recent", value: "recent" },
];

const CATEGORY_TABS: { label: string; value: DesignCategory | "" }[] = [
  { label: "All", value: "" },
  ...Object.values(DesignCategory).map((c) => ({
    label: CATEGORY_LABELS[c],
    value: c,
  })),
];

const ContentSection = () => {
  const [category, setCategory] = useState<DesignCategory | "">("");
  const [sort, setSort] = useState("popular");

  return (
    <div className="min-h-screen rounded-t-xl border-t-2 border-[#0c0a0d] px-10 py-10">
      {/* Badge */}
      <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-sm text-zinc-400 backdrop-blur-xl">
        <div className="relative flex h-3 w-3 items-center justify-center">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-violet-500/30"></span>
          <span className="relative h-2 w-2 rounded-full bg-violet-400 shadow-[0_0_8px_rgba(168,85,247,0.9)]"></span>
        </div>

        <span>THE COMPLETE DROP</span>
      </div>

      <h2 className="my-3 text-4xl font-bold leading-16 text-zinc-400">
        One library. Endless possibilities.
      </h2>

      {/* Toolbar: left e category, right e sort */}
      <div className="mb-6 mt-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {CATEGORY_TABS.map((tab) => {
            const active = category === tab.value;
            return (
              <button
                key={tab.label}
                type="button"
                onClick={() => setCategory(tab.value)}
                className={`shrink-0 rounded-full border px-5 py-2 text-sm transition ${
                  active
                    ? "border-[#8966E0] bg-[#8966E0]/15 text-white"
                    : "border-zinc-800 bg-[#0d0d0d] text-zinc-400 hover:border-zinc-600 hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-4">
          <span className="text-zinc-400">Sort by:</span>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="w-[150px] rounded-full border border-zinc-800 bg-[#0d0d0d] px-5 py-2 text-white focus:border-[#8966E0] focus:outline-none"
          >
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* key bodlale CardsBar remount hoy, tai page 1 theke shuru hoy */}
      <CardsBar key={`${category}-${sort}`} category={category} sort={sort} />
    </div>
  );
};

export default ContentSection;