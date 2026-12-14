import type { Metadata } from "next";
import { Suspense } from "react";
import { ResultsViewer } from "./results-viewer";
import styles from "./results.module.css";

export const metadata: Metadata = {
  title: "Voting Results | EventVote",
  description: "View live and final EventVote tallies by event ID.",
};

export default function ResultsPage() {
  return (
    <main className={styles.page}>
      <div className={styles.shell}>
        <header className={styles.header}>
          <span className={styles.brand}>EventVote</span>
          <h1>Voting results</h1>
          <p>Enter an event ID to see its live or final tally.</p>
        </header>
        <Suspense fallback={<p role="status">Loading results viewer…</p>}>
          <ResultsViewer />
        </Suspense>
      </div>
    </main>
  );
}