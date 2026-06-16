"use client";
import { useMemo, useState } from "react";
import { Tender } from "@/store";
import {
  FilterSortBar,
  type FilterType,
  type SortType,
  type SourceFilterType,
} from "@/components/FilterSortBar";
import { TenderCard } from "@/components/TenderCard";
import { TenderDetailPanel } from "@/components/TenderDetailPanel";
import styles from "@/components/styles.module.css";

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Tender[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedTender, setSelectedTender] = useState<Tender | null>(null);
  const [activeFilter, setActiveFilter] = useState<FilterType>("All");
  const [activeSort, setActiveSort] = useState<SortType>("Relevance");
  const [activeSource, setActiveSource] =
    useState<SourceFilterType>("All Sources");

  const updateTenderInResults = (id: string, updates: Partial<Tender>) => {
    setResults((current) =>
      current.map((t) =>
        t.id === id || t.notice_id === id ? { ...t, ...updates } : t,
      ),
    );

    setSelectedTender((current) => {
      if (!current) return current;
      return current.id === id || current.notice_id === id
        ? { ...current, ...updates }
        : current;
    });
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query) return;

    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Search failed");
      }

      let resultsToSet: Tender[] = data.results || [];
      setResults(resultsToSet);
    } catch (err: any) {
      setError(err.message);
    }
    setLoading(false);
  };

  const handleSave = async (id: string, currentlySaved: boolean) => {
    try {
      await fetch(`/api/tender/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ saved: !currentlySaved }),
      });
      updateTenderInResults(id, { saved: !currentlySaved });
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkApplied = async (id: string) => {
    try {
      await fetch(`/api/tender/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ applied: true }),
      });
      updateTenderInResults(id, { applied: true });
    } catch (err) {
      console.error(err);
    }
  };

  const filteredAndSortedResults = useMemo(() => {
    let filtered = [...results];

    if (activeSource !== "All Sources") {
      filtered = filtered.filter((r) => r.portal === activeSource);
    }

    if (activeFilter === "Active") {
      filtered = filtered.filter(
        (t) =>
          new Date(t.deadline).getTime() - Date.now() >=
          14 * 24 * 60 * 60 * 1000,
      );
    } else if (activeFilter === "Saved") {
      filtered = filtered.filter((t) => t.saved);
    } else if (activeFilter === "Applied") {
      filtered = filtered.filter((t) => t.applied);
    } else if (activeFilter === "Expiring Soon") {
      filtered = filtered.filter((t) => {
        const daysUntilDeadline =
          (new Date(t.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24);
        return daysUntilDeadline >= 0 && daysUntilDeadline < 14;
      });
    }

    filtered.sort((a, b) => {
      if (activeSort === "Relevance") {
        return b.relevance_score - a.relevance_score;
      }
      if (activeSort === "Deadline: Closest first") {
        return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
      }
      if (activeSort === "Deadline: Furthest first") {
        return new Date(b.deadline).getTime() - new Date(a.deadline).getTime();
      }
      if (activeSort === "Recently Posted") {
        return (
          new Date(b.scraped_at).getTime() - new Date(a.scraped_at).getTime()
        );
      }
      if (activeSort === "Oldest Posted") {
        return (
          new Date(a.scraped_at).getTime() - new Date(b.scraped_at).getTime()
        );
      }
      return 0;
    });

    return filtered;
  }, [results, activeFilter, activeSort, activeSource]);

  return (
    <div>
      <section className="rounded-xl border border-border bg-card px-6 py-5 flex flex-col gap-4">
        <div>
          <h2 className="text-lg font-semibold text-foreground">
            Search Past Tenders
          </h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Use natural language to find the past tenders you searched by
            project type, region, or agency.
          </p>
        </div>

        <form
          onSubmit={handleSearch}
          className="flex flex-col sm:flex-row gap-2"
        >
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g., boiler replacement projects in New York"
            className="flex-1 h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-shadow"
          />
          <button
            type="submit"
            disabled={loading}
            className="h-10 px-5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 disabled:opacity-50 transition-opacity"
          >
            {loading ? "Searching..." : "Search"}
          </button>
        </form>

        {error && <p className="text-sm text-destructive">{error}</p>}
      </section>

      <FilterSortBar
        activeFilter={activeFilter}
        onFilterChange={setActiveFilter}
        activeSort={activeSort}
        onSortChange={setActiveSort}
        filterOptions={["All", "Active", "Saved", "Applied", "Expiring Soon"]}
        activeSource={activeSource}
        onSourceChange={setActiveSource}
      />

      <div className={styles.cardGrid}>
        {filteredAndSortedResults.map((r) => (
          <TenderCard
            key={r.id || r.notice_id}
            tender={r}
            onClick={() => setSelectedTender(r)}
            onSave={handleSave}
            onMarkApplied={handleMarkApplied}
          />
        ))}
      </div>

      {selectedTender && (
        <TenderDetailPanel
          tender={selectedTender}
          onClose={() => setSelectedTender(null)}
          onMarkApplied={() => handleMarkApplied(selectedTender.notice_id)}
        />
      )}
    </div>
  );
}
