"use client";

import { useEffect, useEffectEvent, useState, useTransition } from "react";
import { Icon } from "@/components/ui/Icons";
import { StatusPill } from "@/components/ui/StatusPill";
import type { DiscoveryResult, DiscoveryRunPayload } from "@/lib/discovery";
import { discoveryInsights, discoveryResults } from "@/lib/mock-data";
import styles from "./DiscoveryScreen.module.css";

type UiRunStatus = "IDLE" | "STARTING" | "RUNNING" | "COMPLETED" | "FAILED";

type DiscoveryRunState = {
  error: string | null;
  lastBackendStatus: string | null;
  logs: string[];
  message: string;
  runId: string | null;
  status: UiRunStatus;
};

const POLL_INTERVAL_MS = 2500;

function toUiStatus(status: string | null): UiRunStatus {
  if (!status) {
    return "IDLE";
  }

  if (status === "COMPLETED") {
    return "COMPLETED";
  }

  if (status === "FAILED" || status === "CANCELLED") {
    return "FAILED";
  }

  return "RUNNING";
}

function getStatusTone(status: UiRunStatus) {
  switch (status) {
    case "COMPLETED":
      return "teal";
    case "FAILED":
      return "rose";
    case "RUNNING":
    case "STARTING":
      return "violet";
    default:
      return "neutral";
  }
}

function formatRunLabel(runId: string | null): string {
  if (!runId) {
    return "Not started";
  }

  return `${runId.slice(0, 8)}...${runId.slice(-4)}`;
}

function getResultsMessage(results: DiscoveryResult[]): string {
  if (results.length === 0) {
    return "TinyFish completed the scan, but no matching opportunities were returned.";
  }

  return `TinyFish found ${results.length} live discovery results for the current procurement brief.`;
}

export function DiscoveryScreen() {
  const [results, setResults] = useState<DiscoveryResult[]>(discoveryResults);
  const [runState, setRunState] = useState<DiscoveryRunState>({
    error: null,
    lastBackendStatus: null,
    logs: ["Ready to launch a fresh TinyFish discovery run."],
    message: "Standing by for a new discovery run.",
    runId: null,
    status: "IDLE",
  });
  const [, startTransition] = useTransition();

  const pollRun = useEffectEvent(async (currentRunId: string) => {
    const response = await fetch(`/api/discovery/run/${currentRunId}`, {
      cache: "no-store",
    });
    const payload = (await response.json()) as
      | DiscoveryRunPayload
      | { error?: string };

    if (!response.ok) {
      throw new Error(payload.error || "Unable to fetch TinyFish discovery run.");
    }

    const run = payload as DiscoveryRunPayload;

    startTransition(() => {
      setRunState((previousState) => {
        const nextStatus = toUiStatus(run.status);
        const statusChanged = previousState.lastBackendStatus !== run.status;
        const nextLogs = statusChanged
          ? [...previousState.logs, `TinyFish status: ${run.status}`]
          : previousState.logs;

        return {
          error: run.error,
          lastBackendStatus: run.status,
          logs:
            nextStatus === "COMPLETED"
              ? [...nextLogs, getResultsMessage(run.results)]
              : nextLogs,
          message:
            nextStatus === "COMPLETED"
              ? getResultsMessage(run.results)
              : nextStatus === "FAILED"
                ? run.error || "TinyFish discovery did not complete."
                : "TinyFish is scanning SAM.gov for procurement opportunities.",
          runId: run.runId,
          status: nextStatus,
        };
      });

      if (run.status === "COMPLETED") {
        setResults(run.results);
      }
    });

    return run.status;
  });

  useEffect(() => {
    if (!runState.runId || (runState.status !== "RUNNING" && runState.status !== "STARTING")) {
      return;
    }

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;

    const poll = async () => {
      try {
        const status = await pollRun(runState.runId as string);

        if (
          cancelled ||
          status === "COMPLETED" ||
          status === "FAILED" ||
          status === "CANCELLED"
        ) {
          return;
        }

        timer = setTimeout(poll, POLL_INTERVAL_MS);
      } catch (error) {
        if (cancelled) {
          return;
        }

        startTransition(() => {
          setRunState((previousState) => ({
            ...previousState,
            error:
              error instanceof Error
                ? error.message
                : "Unable to fetch TinyFish discovery status.",
            logs: [
              ...previousState.logs,
              "Discovery polling failed before completion.",
            ],
            message: "TinyFish discovery polling failed.",
            status: "FAILED",
          }));
        });
      }
    };

    timer = setTimeout(poll, 800);

    return () => {
      cancelled = true;
      if (timer) {
        clearTimeout(timer);
      }
    };
  }, [runState.runId, runState.status, startTransition]);

  async function handleRunDiscovery() {
    startTransition(() => {
      setRunState({
        error: null,
        lastBackendStatus: "PENDING",
        logs: ["Queueing a new TinyFish discovery run..."],
        message: "Submitting discovery request to TinyFish.",
        runId: null,
        status: "STARTING",
      });
    });

    try {
      const response = await fetch("/api/discovery/run", {
        method: "POST",
      });
      const payload = (await response.json()) as
        | { error?: string }
        | { goal: string; runId: string; sourceUrl: string; status: string };

      if (!response.ok || !("runId" in payload)) {
        const message =
          "error" in payload && typeof payload.error === "string"
            ? payload.error
            : "Unable to start TinyFish discovery.";

        throw new Error(message);
      }

      startTransition(() => {
        setRunState({
          error: null,
          lastBackendStatus: payload.status,
          logs: [
            "TinyFish accepted the discovery request.",
            `Run ${formatRunLabel(payload.runId)} started against SAM.gov.`,
          ],
          message: "TinyFish is scanning SAM.gov for procurement opportunities.",
          runId: payload.runId,
          status: "RUNNING",
        });
      });
    } catch (error) {
      startTransition(() => {
        setRunState({
          error:
            error instanceof Error
              ? error.message
              : "Unable to start TinyFish discovery.",
          lastBackendStatus: "FAILED",
          logs: [
            "TinyFish discovery failed to start.",
            error instanceof Error ? error.message : "Unknown discovery error.",
          ],
          message: "TinyFish discovery failed to start.",
          runId: null,
          status: "FAILED",
        });
      });
    }
  }

  const isBusy = runState.status === "STARTING" || runState.status === "RUNNING";

  return (
    <section className={styles.screen}>
      <div className={styles.header}>
        <div className={styles.headerCopy}>
          <div className={styles.eyebrowRow}>
            <StatusPill label="Agent Discovery Active" mono tone="teal" />
            <span className={styles.activeDot} />
          </div>
          <h1 className={styles.title}>Discovery Results: TinyFish Intelligence</h1>
          <p className={styles.description}>
            Launch a real TinyFish procurement discovery run against SAM.gov and
            replace the static shell data with live opportunities.
          </p>
        </div>
        <button
          className={styles.primaryButton}
          disabled={isBusy}
          onClick={handleRunDiscovery}
          type="button"
        >
          <Icon name="sparkle" />
          {isBusy ? "Discovery Running..." : "Run New Discovery"}
        </button>
      </div>

      <div className={styles.filtersGrid}>
        <div className={styles.filterCard}>
          <div className={styles.filterRow}>
            <label className={styles.filterControl}>
              <span>Industry Vertical</span>
              <button type="button">
                Cybersecurity &amp; Defense
                <Icon name="filter" />
              </button>
            </label>
            <label className={styles.filterControl}>
              <span>Budget Floor</span>
              <button type="button">
                $500k - $1M
                <Icon name="filter" />
              </button>
            </label>
          </div>
          <div className={styles.filterRow}>
            <label className={styles.filterControl}>
              <span>Region</span>
              <button type="button">
                CONUS (Global)
                <Icon name="filter" />
              </button>
            </label>
            <button className={styles.inlineLink} type="button">
              <Icon name="analytics" />
              Advanced Filters
            </button>
          </div>
        </div>

        <aside className={styles.accuracyCard}>
          <div className={styles.accuracyLabel}>TinyFish Run Status</div>
          <div className={styles.runStatusTop}>
            <div className={styles.accuracyValue}>{formatRunLabel(runState.runId)}</div>
            <StatusPill
              label={runState.status}
              mono
              tone={getStatusTone(runState.status)}
            />
          </div>
          <div className={styles.accuracyText}>{runState.message}</div>
          <div className={styles.runMetaGrid}>
            <div>
              <span>Target</span>
              <strong>SAM.gov Opportunities</strong>
            </div>
            <div>
              <span>Polling</span>
              <strong>{isBusy ? "Every 2.5s" : "Idle"}</strong>
            </div>
          </div>
          <div className={styles.logPanel}>
            {runState.logs.slice(-4).map((log) => (
              <div key={log} className={styles.logRow}>
                <span className={styles.logDot} />
                <span>{log}</span>
              </div>
            ))}
          </div>
          {runState.error ? (
            <p className={styles.errorText}>
              <Icon name="warning" />
              {runState.error}
            </p>
          ) : null}
        </aside>
      </div>

      <div className={styles.resultsList}>
        {results.length > 0 ? (
          results.map((result) => (
            <article key={`${result.id}-${result.title}`} className={styles.resultCard}>
              <div className={styles.resultMain}>
                <div className={styles.resultMeta}>
                  <span className={styles.sourceTag}>{result.source}</span>
                  <span className={styles.sourceId}>ID: {result.id}</span>
                </div>
                <h2 className={styles.resultTitle}>{result.title}</h2>
                <p className={styles.resultDescription}>{result.description}</p>
              </div>
              <div className={styles.resultStats}>
                <div>
                  <div className={styles.resultStatLabel}>Budget</div>
                  <div className={styles.resultStatValue}>{result.budget}</div>
                </div>
                <div>
                  <div className={styles.resultStatLabel}>Deadline</div>
                  <div className={styles.resultStatValue}>{result.deadline}</div>
                </div>
                <div>
                  <div className={styles.resultStatLabel}>Loc</div>
                  <div className={styles.resultStatValue}>{result.location}</div>
                </div>
                {result.sourceUrl ? (
                  <a
                    className={styles.arrowButton}
                    href={result.sourceUrl}
                    rel="noreferrer"
                    target="_blank"
                  >
                    <Icon name="externalLink" />
                  </a>
                ) : (
                  <button
                    aria-label="No external source available"
                    className={styles.arrowButton}
                    disabled
                    type="button"
                  >
                    <Icon name="arrowRight" />
                  </button>
                )}
              </div>
            </article>
          ))
        ) : (
          <article className={styles.emptyState}>
            <StatusPill label="No Matches Yet" mono tone="neutral" />
            <h2>No discovery results yet</h2>
            <p>
              Launch a TinyFish run to replace the shell data with live procurement
              opportunities.
            </p>
          </article>
        )}
      </div>

      <div className={styles.insightGrid}>
        {discoveryInsights.map((insight) => (
          <article key={insight.title} className={styles.insightCard}>
            <Icon className={styles.insightIcon} name={insight.icon} />
            <h3 className={styles.insightTitle}>{insight.title}</h3>
            <p className={styles.insightBody}>{insight.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
