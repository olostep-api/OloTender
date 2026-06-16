"use client";
import styles from "./styles.module.css";

export function EmptyState({ onSearch }: { onSearch: () => void }) {
  return (
    <div className={styles.emptyState}>
      <div className={styles.emptyStateIcon} aria-hidden="true">
        <svg
          width="34"
          height="34"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <circle cx="10" cy="13" r="2" />
          <line x1="11.4" y1="14.4" x2="15" y2="18" />
        </svg>
      </div>

      <h2 className={styles.emptyStateTitle}>No tenders yet</h2>
      <p className={styles.emptyStateText}>
        Run a fresh sync to find contracts that match your profile and current
        region.
      </p>

      <button className={styles.button} onClick={onSearch}>
        Search now
      </button>
    </div>
  );
}
