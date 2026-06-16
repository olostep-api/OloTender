"use client";
import { useEffect, useState, useMemo } from "react";
import { useStore, Tender } from "@/store";
import { TenderCard } from "@/components/TenderCard";
import { TenderDetailPanel } from "@/components/TenderDetailPanel";
import { SkeletonCard } from "@/components/SkeletonCard";
import { exportToCsv } from "@/lib/csv";
import {
  FilterSortBar,
  FilterType,
  SortType,
} from "@/components/FilterSortBar";
import type { SourceFilterType } from "@/components/FilterSortBar";
import { Bookmark, Download } from "lucide-react";
import styles from "@/components/styles.module.css";

export default function SavedContracts() {
  const { tenders, setTenders, updateTenderStatus } = useStore();
  const [loading, setLoading] = useState(true);
  const [selectedTender, setSelectedTender] = useState<Tender | null>(null);

  const [activeFilter, setActiveFilter] = useState<FilterType>("All");
  const [activeSort, setActiveSort] = useState<SortType>("Relevance");
  const [activeSource, setActiveSource] =
    useState<SourceFilterType>("All Sources");

  const savedTenders = useMemo(() => tenders.filter((t) => t.saved), [tenders]);

  useEffect(() => {
    fetch("/api/tenders?filter=saved")
      .then((res) => res.json())
      .then((data) => {
        if (data.tenders) setTenders(data.tenders);
      })
      .finally(() => setLoading(false));
  }, [setTenders]);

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

  const handleDownloadSavedTenders = () => {
    const csv = exportToCsv(savedTenders);
    if (!csv) return;

    const blob = new Blob(["\ufeff", csv], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "saved-tenders.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const filteredAndSortedTenders = useMemo(() => {
    // Only strictly saved tenders since saving toggles state on client.
    let result = tenders.filter((t) => t.saved);

    // Source filter
    if (activeSource !== "All Sources") {
      result = result.filter((t) => t.portal === activeSource);
    }

    // Filter
    if (activeFilter === "All Saved") {
      // noop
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
      <section className={styles.heroBlock}>
        <div className={styles.toolbarCard}>
          <div className={styles.toolbarTitleRow}>
            <div>
              <h2 className={styles.heroTitle}>Saved Contracts</h2>
              <p className={styles.heroLead}>
                Contracts you have bookmarked for later review.
              </p>
            </div>
            {savedTenders.length > 0 && (
              <button
                type="button"
                onClick={handleDownloadSavedTenders}
                className={styles.button}
              >
                <Download size={14} />
                Download saved tenders
              </button>
            )}
          </div>
        </div>
      </section>

      {savedTenders.length > 0 && (
        <FilterSortBar
          activeFilter={activeFilter}
          onFilterChange={setActiveFilter}
          activeSort={activeSort}
          onSortChange={setActiveSort}
          filterOptions={["All Saved", "Applied", "Expiring Soon"]}
          activeSource={activeSource}
          onSourceChange={setActiveSource}
        />
      )}

      {loading ? (
        <div className={styles.cardGrid}>
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : filteredAndSortedTenders.length === 0 ? (
        <div className={styles.emptyState}>
          <div className={styles.emptyStateIcon}>
            <Bookmark size={32} />
          </div>
          <h3 className={styles.emptyStateTitle}>No saved contracts yet</h3>
          <p className={styles.emptyStateText}>
            Bookmark tenders from the dashboard or search to track them here.
          </p>
          <a
            href="/dashboard"
            className={styles.button}
            style={{ marginTop: 16 }}
          >
            Go to Dashboard
          </a>
        </div>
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
