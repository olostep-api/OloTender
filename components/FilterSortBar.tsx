"use client";
import React, { useState, useRef, useEffect } from "react";
import { ArrowUpDown, Filter } from "lucide-react";
import styles from "./styles.module.css";

export type FilterType =
  | "All"
  | "All Saved"
  | "Active"
  | "Saved"
  | "Applied"
  | "Expiring Soon";
export type SortType =
  | "Relevance"
  | "Deadline: Closest first"
  | "Deadline: Furthest first"
  | "Recently Posted"
  | "Oldest Posted";
export type SourceFilterType = "All Sources" | "SAM.gov" | "NYSCR";

interface Props {
  activeFilter: FilterType;
  onFilterChange: (f: FilterType) => void;
  activeSort: SortType;
  onSortChange: (s: SortType) => void;
  filterOptions: FilterType[];
  activeSource?: SourceFilterType;
  onSourceChange?: (s: SourceFilterType) => void;
}

export function FilterSortBar({
  activeFilter,
  onFilterChange,
  activeSort,
  onSortChange,
  filterOptions,
  activeSource = "All Sources",
  onSourceChange,
}: Props) {
  const [openSort, setOpenSort] = useState(false);
  const [openSource, setOpenSource] = useState(false);
  const sortRef = useRef<HTMLDivElement>(null);
  const sourceRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (sortRef.current && !sortRef.current.contains(e.target as Node)) {
        setOpenSort(false);
      }
      if (sourceRef.current && !sourceRef.current.contains(e.target as Node)) {
        setOpenSource(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const sortOptions: SortType[] = [
    "Relevance",
    "Deadline: Closest first",
    "Deadline: Furthest first",
    "Recently Posted",
    "Oldest Posted",
  ];
  const sourceOptions: SourceFilterType[] = ["All Sources", "SAM.gov", "NYSCR"];

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 my-4">
      {/* Filter pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-0.5">
        {filterOptions.map((opt) => (
          <button
            key={opt}
            onClick={() => onFilterChange(opt)}
            className={`shrink-0 h-6 px-3 rounded-sm text-xs font-medium transition-colors
          ${
            activeFilter === opt
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-muted-foreground hover:bg-secondary hover:text-foreground"
          }`}
          >
            {opt}
          </button>
        ))}
      </div>

      {/* Source + Sort dropdowns */}
      <div className="flex items-center gap-2 shrink-0">
        {onSourceChange && (
          <div className="relative" ref={sourceRef}>
            <button
              onClick={() => setOpenSource(!openSource)}
              className="flex items-center gap-1.5 h-8 px-3 rounded-lg border border-border bg-background text-xs font-medium text-foreground hover:bg-muted transition-colors"
            >
              <Filter size={13} />
              {activeSource}
            </button>

            {openSource && (
              <div className="absolute right-0 top-full mt-1 z-20 min-w-[140px] rounded-lg border border-border bg-popover shadow-md overflow-hidden">
                {sourceOptions.map((opt) => (
                  <button
                    key={opt}
                    onClick={() => {
                      onSourceChange(opt);
                      setOpenSource(false);
                    }}
                    className={`w-full text-left px-3 py-2 text-xs transition-colors
                  ${
                    activeSource === opt
                      ? "bg-primary text-primary-foreground"
                      : "text-popover-foreground hover:bg-muted"
                  }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="relative" ref={sortRef}>
          <button
            onClick={() => setOpenSort(!openSort)}
            className="flex items-center gap-1.5 h-8 px-3 rounded-lg border border-border bg-background text-xs font-medium text-foreground hover:bg-muted transition-colors"
          >
            <ArrowUpDown size={13} />
            {activeSort.split(":")[0]}
          </button>

          {openSort && (
            <div className="absolute right-0 top-full mt-1 z-20 min-w-[160px] rounded-lg border border-border bg-popover shadow-md overflow-hidden">
              {sortOptions.map((opt) => (
                <button
                  key={opt}
                  onClick={() => {
                    onSortChange(opt);
                    setOpenSort(false);
                  }}
                  className={`w-full text-left px-3 py-2 text-xs transition-colors
                ${
                  activeSort === opt
                    ? "bg-primary text-primary-foreground"
                    : "text-popover-foreground hover:bg-muted"
                }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
