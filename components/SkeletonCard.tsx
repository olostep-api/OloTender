"use client";
import styles from "./styles.module.css";

export function SkeletonCard() {
  return (
    <div className={styles.skeletonCard} aria-hidden="true">
      <div className={styles.skeletonLine} style={{ width: "72%" }} />
      <div className={styles.skeletonRow}>
        <div className={styles.skeletonPill} style={{ width: "26%" }} />
        <div className={styles.skeletonPill} style={{ width: "34%" }} />
      </div>
      <div className={styles.skeletonBlock} />
      <div className={styles.skeletonLine} style={{ width: "58%" }} />
    </div>
  );
}
