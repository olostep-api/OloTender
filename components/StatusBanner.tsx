"use client";
import { useState, useEffect } from "react";
import styles from "./styles.module.css";

const MESSAGES = [
  "Connecting to SAM.gov...",
  "Fetching active contract listings...",
  "Extracting tender details with AI...",
  "Scoring relevance for your profile...",
  "Indexing results into database...",
  "Almost done, preparing your results...",
];

export function StatusBanner() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % MESSAGES.length);
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className={styles.banner}>
      <div className={styles.bannerIcon}>
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M21 12a9 9 0 1 1-6.219-8.56" />
        </svg>
      </div>

      <div className={styles.bannerText}>
        <p className={styles.bannerTitle}>Syncing fresh tenders</p>
        <p key={index} className={styles.bannerMessage}>
          {MESSAGES[index]}
        </p>
      </div>

      <div className={styles.bannerProgress} />
    </div>
  );
}
