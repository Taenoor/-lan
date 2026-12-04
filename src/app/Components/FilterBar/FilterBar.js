"use client";

import { useState } from "react";

export default function FilterBar({ perfumes, onSort }) {
  const [sortBy, setSortBy] = useState("default");

  const handleSort = (value) => {
    setSortBy(value);
    onSort(value);
  };

  return (
    <div className="w-full border-y border-black/10">
      <div className="mx-auto flex h-14 w-full max-w-7xl items-center px-4 sm:px-7 md:px-10 lg:grid lg:h-14 lg:grid-cols-[1fr_1fr_0.8fr_1.5fr] lg:px-14 xl:px-20 min-[1441px]:grid-cols-4">
        <button className="flex shrink-0 items-center gap-2 text-left text-xs font-medium text-black transition-opacity duration-300 hover:opacity-60 sm:gap-3 sm:text-sm lg:h-14 lg:border-r lg:border-black/10">
          <span className="flex w-[16px] shrink-0 flex-col gap-[3px] sm:w-[18px]">
            <span className="h-[1.5px] w-[16px] bg-black sm:w-[18px]" />
            <span className="h-[1.5px] w-[16px] bg-black sm:w-[18px]" />
            <span className="h-[1.5px] w-[16px] bg-black sm:w-[18px]" />
          </span>

          <span>Filter</span>
        </button>

        <div className="flex flex-1 items-center justify-center lg:h-14 lg:border-r lg:border-black/10">
          <span className="mx-3 h-5 w-px bg-black/15 sm:mx-6 lg:hidden" />

          <p className="whitespace-nowrap text-[11px] font-medium text-black/60 sm:text-xs md:text-sm">
            {perfumes.length} Fragrances
          </p>

          <span className="mx-3 h-5 w-px bg-black/15 sm:mx-6 lg:hidden" />
        </div>

        <div className="hidden h-14 items-center justify-center border-r border-black/10 lg:flex">
          <span className="mr-3 text-sm text-black/45">
            View
          </span>

          <button
            aria-label="Grid view"
            className="flex items-center gap-[3px]"
          >
            <span className="grid h-[15px] w-[15px] grid-cols-2 gap-[2px]">
              <span className="border border-black" />
              <span className="border border-black" />
              <span className="border border-black" />
              <span className="border border-black" />
            </span>
          </button>
        </div>

        <div className="flex shrink-0 items-center justify-end gap-2 sm:gap-3 md:gap-4 lg:h-14 lg:gap-3 xl:gap-4">
          <span className="text-[11px] font-medium text-black/55 sm:text-xs md:text-sm">
            Sort by
          </span>

          <div className="relative">
            <select
              value={sortBy}
              onChange={(e) => handleSort(e.target.value)}
              className="h-9 w-[82px] cursor-pointer appearance-none border border-black/20 bg-white px-2 pr-5 text-[11px] font-medium text-black outline-none transition-all duration-300 hover:border-black/40 focus:border-black sm:h-10 sm:w-[135px] sm:px-3 sm:pr-8 sm:text-xs md:w-[145px] md:text-sm lg:w-[145px] lg:px-3 lg:pr-8 xl:w-[175px] xl:px-4 xl:pr-10"
            >
              <option value="default">Default</option>
              <option value="low">Price: Low → High</option>
              <option value="high">Price: High → Low</option>
              <option value="popular">Popularity</option>
            </select>

            <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[9px] text-black/50 sm:right-3 sm:text-[10px] md:right-3 lg:text-sm xl:right-4">
              ▾
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}