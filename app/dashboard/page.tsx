"use client";
import { useEffect, useState, useMemo } from "react";
import { useStore, Tender } from "@/store";
import { Header } from "@/components/Header";
import { TenderCard } from "@/components/TenderCard";
import { TenderDetailPanel } from "@/components/TenderDetailPanel";
import { SkeletonCard } from "@/components/SkeletonCard";
import { StatusBanner } from "@/components/StatusBanner";
import { EmptyState } from "@/components/EmptyState";
import {
  FilterSortBar,
  FilterType,
  SortType,
} from "@/components/FilterSortBar";
import type { SourceFilterType } from "@/components/FilterSortBar";
import styles from "@/components/styles.module.css";

export default function Dashboard() {
  const {
    profile,
    tenders,
    setTenders,
    updateTenderStatus,
    isScraping,
    setIsScraping,
    fetchProfile,
  } = useStore();
  const [loading, setLoading] = useState(true);
  const [staleMessage, setStaleMessage] = useState(false);
  const [selectedTender, setSelectedTender] = useState<Tender | null>(null);

  const [activeFilter, setActiveFilter] = useState<FilterType>("All");
  const [activeSort, setActiveSort] = useState<SortType>("Relevance");
  const [activeSource, setActiveSource] =
    useState<SourceFilterType>("All Sources");

  useEffect(() => {
    fetchProfile();
  }, []);

  useEffect(() => {
    fetch("/api/tenders")
      .then((res) => res.json())
      .then((data) => {
        if (data.tenders) setTenders(data.tenders);
        if (data.stale) setStaleMessage(true);
      })
      .finally(() => setLoading(false));
  }, [setTenders]);

  const handleSearchNow = async () => {
    setIsScraping(true);
    setStaleMessage(false);
    try {
      const res = await fetch("/api/scrape", { method: "POST" });
      const data = await res.json();
      if (data.tenders) setTenders(data.tenders);
    } catch (err) {
      console.error(err);
    }
    setIsScraping(false);
  };

  const handleMarkApplied = async (id: string) => {
    try {
      await fetch(`/api/tender/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ applied: true }),
      });
      updateTenderStatus(id, { applied: true });
      if (selectedTender?.id === id || selectedTender?.notice_id === id) {
        setSelectedTender({ ...selectedTender, applied: true });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSave = async (id: string, currentlySaved: boolean) => {
    try {
      await fetch(`/api/tender/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ saved: !currentlySaved }),
      });
      updateTenderStatus(id, { saved: !currentlySaved });
      if (selectedTender?.id === id || selectedTender?.notice_id === id) {
        setSelectedTender({ ...selectedTender, saved: !currentlySaved });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filteredAndSortedTenders = useMemo(() => {
    let result = [...tenders];

    // Source filter
    if (activeSource !== "All Sources") {
      result = result.filter((t) => t.portal === activeSource);
    }

    // Filter
    if (activeFilter === "Active") {
      result = result.filter(
        (t) =>
          new Date(t.deadline).getTime() - Date.now() >=
          14 * 24 * 60 * 60 * 1000,
      );
    } else if (activeFilter === "Saved") {
      result = result.filter((t) => t.saved);
    } else if (activeFilter === "Applied") {
      result = result.filter((t) => t.applied);
    } else if (activeFilter === "Expiring Soon") {
      result = result.filter((t) => {
        const d =
          (new Date(t.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24);
        return d >= 0 && d < 14;
      });
    }

    // Sort
    result.sort((a, b) => {
      if (activeSort === "Relevance")
        return b.relevance_score - a.relevance_score;
      if (activeSort === "Deadline: Closest first")
        return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
      if (activeSort === "Deadline: Furthest first")
        return new Date(b.deadline).getTime() - new Date(a.deadline).getTime();
      if (activeSort === "Recently Posted")
        return (
          new Date(b.scraped_at).getTime() - new Date(a.scraped_at).getTime()
        );
      if (activeSort === "Oldest Posted")
        return (
          new Date(a.scraped_at).getTime() - new Date(b.scraped_at).getTime()
        );
      return 0;
    });

    return result;
  }, [tenders, activeFilter, activeSort, activeSource]);

  return (
    <div>
      <section className="rounded-xl border border-border bg-card px-5 py-4 flex flex-col gap-3">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
          <div className="flex-1 min-w-0">
            <h2 className="text-base font-semibold text-foreground">
              Matched tenders
            </h2>
            <p className="text-sm text-muted-foreground mt-0.5">
              {profile.trade || "Your profile"} in{" "}
              {profile.location || "your region"}. The list stays live while
              fresh tenders are indexed.
            </p>
          </div>

          <button
            onClick={handleSearchNow}
            disabled={isScraping}
            className="self-start sm:self-auto shrink-0 h-9 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 disabled:opacity-50 transition-opacity"
          >
            {isScraping ? "Refreshing..." : "Refresh Tenders"}
          </button>
        </div>

        <p className="text-xs text-muted-foreground">
          {staleMessage && !isScraping
            ? "Last synced over 24 hours ago. Refreshing in the background."
            : `Tracking ${tenders.length} tenders from your configured criteria.`}
        </p>
      </section>

      {isScraping && <StatusBanner />}

      <FilterSortBar
        activeFilter={activeFilter}
        onFilterChange={setActiveFilter}
        activeSort={activeSort}
        onSortChange={setActiveSort}
        filterOptions={["All", "Active", "Saved", "Applied", "Expiring Soon"]}
        activeSource={activeSource}
        onSourceChange={setActiveSource}
      />

      {loading ? (
        <div className={styles.cardGrid}>
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : filteredAndSortedTenders.length === 0 && !isScraping ? (
        <EmptyState onSearch={handleSearchNow} />
      ) : (
        <div className={styles.cardGrid}>
          {filteredAndSortedTenders.map((t) => (
            <TenderCard
              key={t.id || t.notice_id}
              tender={t}
              onClick={() => setSelectedTender(t)}
              onSave={handleSave}
              onMarkApplied={handleMarkApplied}
            />
          ))}
        </div>
      )}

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
