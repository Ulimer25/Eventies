"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { parseEventId, summarizeResults, type VotingResults } from "./results-data";
import styles from "./results.module.css";

const refreshDelay = 5000;
const numbers = new Intl.NumberFormat("en");
const connectionError = "Unable to refresh voting results. Retrying automatically.";

function ResultsForm({ initialId }: { initialId: string | null }) {
  const router = useRouter();
  const [invalid, setInvalid] = useState(initialId !== null && parseEventId(initialId) === null);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const id = parseEventId(String(new FormData(event.currentTarget).get("eventId") ?? ""));
    setInvalid(!id);
    if (id) router.push("/results?eventId=" + id);
  }

  return (
    <form className={styles.form} action="/results" method="get" onSubmit={submit}>
      <label htmlFor="event-id">Event ID</label>
      <div className={styles.controls}>
        <input
          id="event-id"
          name="eventId"
          inputMode="numeric"
          autoComplete="off"
          placeholder="e.g. 1"
          defaultValue={initialId ?? ""}
          aria-invalid={invalid}
          aria-describedby={invalid ? "event-id-error" : undefined}
          onChange={() => setInvalid(false)}
        />
        <button type="submit">View results</button>
      </div>
      {invalid && <p id="event-id-error" role="alert">Enter a valid positive event ID.</p>}
    </form>
  );
}

function Leaderboard({ results }: { results: VotingResults }) {
  const { rows, totalVotes, leaders } = summarizeResults(results.candidates);

  return (
    <section className={styles.board} aria-labelledby="event-name">
      <div className={styles.eventHeader}>
        <div className={styles.eventIdentity}>
          <span className={styles.eventId}>Event #{results.id}</span>
          <h2 id="event-name">{results.name}</h2>
          {results.description && <p>{results.description}</p>}
        </div>
        <span className={results.isActive ? styles.live : styles.closed}>
          {results.isActive ? "Voting open" : "Voting closed"}
        </span>
      </div>
      <div className={styles.summary}>
        <div>
          <span>Total votes</span>
          <strong>{numbers.format(totalVotes)}</strong>
        </div>
        {!results.isActive && leaders.length > 0 && (
          <div>
            <span>{leaders.length === 1 ? "Winner" : "Tied winners"}</span>
            <strong>{leaders.map((candidate) => candidate.name).join(", ")}</strong>
          </div>
        )}
      </div>
      <div className={styles.tally}>
        <h3>Leaderboard</h3>
        {rows.length === 0 && <p>No candidates have been added.</p>}
        {rows.length > 0 && totalVotes === BigInt(0) && <p>No votes have been cast.</p>}
        {rows.length > 0 && (
          <ul className={styles.candidates}>
            {rows.map((candidate) => (
              <li key={candidate.id} className={styles.candidate}>
                <span className={styles.rank} aria-label={candidate.rank ? "Rank " + candidate.rank : "Unranked"}>
                  {candidate.rank ?? "—"}
                </span>
                <div className={styles.candidateInfo}>
                  <strong>{candidate.name}</strong>
                  <div className={styles.track} aria-hidden="true">
                    <div style={{ width: candidate.share + "%" }} />
                  </div>
                </div>
                <div className={styles.votes}>
                  <strong>{numbers.format(candidate.votes)}</strong>
                  <span>{candidate.votes === BigInt(1) ? "vote" : "votes"}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

function EventResults({ eventId }: { eventId: string }) {
  const [results, setResults] = useState<VotingResults | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;

    async function load() {
      try {
        const response = await fetch("/api/results?eventId=" + eventId, {
          cache: "no-store",
          signal: controller.signal,
        });
        const body: VotingResults | { error: string } = await response.json();
        if (controller.signal.aborted) return;
        if ("error" in body) {
          setError(body.error);
          if (response.status === 400) return;
        } else if (response.ok) {
          setResults(body);
          setError(null);
          if (!body.isActive) return;
        } else {
          setError(connectionError);
        }
      } catch {
        if (controller.signal.aborted) return;
        setError(connectionError);
      }

      timer = setTimeout(load, refreshDelay);
    }

    void load();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [eventId]);

  return (
    <>
      {error && (
        <p className={styles.notice} role="status">
          {results && <strong>Showing the last available tally. </strong>}
          {error}
        </p>
      )}
      {!results && !error && <p className={styles.notice} role="status">Loading event #{eventId}…</p>}
      {results && <Leaderboard results={results} />}
    </>
  );
}

export function ResultsViewer() {
  const rawId = useSearchParams().get("eventId");
  const eventId = parseEventId(rawId);

  return (
    <>
      <ResultsForm key={rawId ?? ""} initialId={rawId} />
      {eventId && <EventResults key={eventId} eventId={eventId} />}
    </>
  );
}