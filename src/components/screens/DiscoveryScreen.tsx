"use client";

import { useEffect, useEffectEvent, useState, useTransition } from "react";
import { Icon } from "@/components/ui/Icons";
import { StatusPill } from "@/components/ui/StatusPill";
import type { DiscoveryResult, DiscoveryRunPayload } from "@/lib/discovery";
import { discoveryInsights, discoveryResults } from "@/lib/mock-data";
import styles from "./DiscoveryScreen.module.css";

type UiRunStatus = "IDLE" | "STARTING" | "RUNNING" | "COMPLETED" | "FAILED";

type DiscoveryLogEntry = {
  id: string;
  message: string;
  timeLabel: string;
};

type DiscoveryRunState = {
  error: string | null;
  lastBackendStatus: string | null;
  logs: DiscoveryLogEntry[];
  message: string;
  runId: string | null;
  startedAtMs: number | null;
  status: UiRunStatus;
};

type MonitorStage = {
  label: string;
  state: "active" | "complete" | "pending";
};

type AgentMonitorCard = {
  detail: string;
  label: string;
  platform: string;
  state: "active" | "complete" | "idle";
};

const POLL_INTERVAL_MS = 2500;

function createLogEntry(message: string): DiscoveryLogEntry {
  const now = new Date();

  return {
    id: `${now.getTime()}-${Math.random().toString(16).slice(2)}`,
    message,
    timeLabel: new Intl.DateTimeFormat("en-US", {
      hour: "2-digit",
      hour12: false,
      minute: "2-digit",
      second: "2-digit",
    }).format(now),
  };
}

function appendLogs(
  existingLogs: DiscoveryLogEntry[],
  ...messages: string[]
): DiscoveryLogEntry[] {
  return [...existingLogs, ...messages.map((message) => createLogEntry(message))];
}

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

function formatElapsed(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  if (minutes === 0) {
    return `${remainingSeconds}s`;
  }

  return `${minutes}m ${remainingSeconds.toString().padStart(2, "0")}s`;
}

function getResultsMessage(results: DiscoveryResult[]): string {
  if (results.length === 0) {
    return "TinyFish completed the scan, but no matching opportunities were returned.";
  }

  return `TinyFish found ${results.length} live discovery results for the current procurement brief.`;
}

function getEstimatedProgress(status: UiRunStatus, elapsedSeconds: number): number {
  if (status === "IDLE") {
    return 0;
  }

  if (status === "STARTING") {
    return 8;
  }

  if (status === "FAILED") {
    return Math.min(92, 18 + elapsedSeconds * 3);
  }

  if (status === "COMPLETED") {
    return 100;
  }

  return Math.min(88, 16 + elapsedSeconds * 4);
}

function getStageIndex(status: UiRunStatus, elapsedSeconds: number): number {
  if (status === "IDLE") {
    return -1;
  }

  if (status === "STARTING") {
    return 0;
  }

  if (status === "FAILED") {
    return Math.min(3, Math.floor(elapsedSeconds / 10) + 1);
  }

  if (status === "COMPLETED") {
    return 3;
  }

  if (elapsedSeconds < 8) {
    return 0;
  }

  if (elapsedSeconds < 18) {
    return 1;
  }

  if (elapsedSeconds < 32) {
    return 2;
  }

  return 3;
}

function getMonitorStages(status: UiRunStatus, elapsedSeconds: number): MonitorStage[] {
  const stageIndex = getStageIndex(status, elapsedSeconds);
  const labels = [
    "Dispatch browser",
    "Sweep SAM.gov listings",
    "Extract opportunity fields",
    "Publish structured output",
  ];

  return labels.map((label, index) => {
    if (status === "COMPLETED") {
      return { label, state: "complete" };
    }

    if (status === "FAILED") {
      return {
        label,
        state: index < stageIndex ? "complete" : index === stageIndex ? "active" : "pending",
      };
    }

    if (index < stageIndex) {
      return { label, state: "complete" };
    }

    if (index === stageIndex) {
      return { label, state: "active" };
    }

    return { label, state: "pending" };
  });
}

function getAgentCards(status: UiRunStatus, elapsedSeconds: number): AgentMonitorCard[] {
  const sequences =
    status === "COMPLETED"
      ? [
          "Mission brief archived",
          "Listings scanned and scored",
          "Fields extracted successfully",
          "JSON payload ready for review",
        ]
      : status === "FAILED"
        ? [
            "Run interrupted before completion",
            "Last visible sweep checkpoint recorded",
            "Partial extraction retained",
            "Awaiting retry request",
          ]
        : [
            "Preparing search brief",
            elapsedSeconds < 10
              ? "Opening stealth browser profile"
              : elapsedSeconds < 22
                ? "Scanning SAM.gov search results"
                : "Refreshing listing windows",
            elapsedSeconds < 16
              ? "Waiting for structured content"
              : elapsedSeconds < 30
                ? "Extracting opportunity fields"
                : "Validating schema consistency",
            elapsedSeconds < 22
              ? "Standing by for upstream fields"
              : elapsedSeconds < 36
                ? "Normalizing JSON payload"
                : "Publishing results to the interface",
          ];

  const states: AgentMonitorCard["state"][] =
    status === "COMPLETED"
      ? ["complete", "complete", "complete", "complete"]
      : status === "FAILED"
        ? ["complete", "active", "idle", "idle"]
        : status === "IDLE"
          ? ["idle", "idle", "idle", "idle"]
          : ["active", "active", elapsedSeconds >= 12 ? "active" : "idle", elapsedSeconds >= 24 ? "active" : "idle"];

  return [
    {
      detail:
        status === "IDLE"
          ? "Awaiting a judge-triggered discovery run."
          : sequences[0],
      label: "Discovery Coordinator",
      platform: "TinyFish Core",
      state: states[0],
    },
    {
      detail:
        status === "IDLE"
          ? "No procurement portals being scanned yet."
          : sequences[1],
      label: "Portal Sweep",
      platform: "SAM.gov",
      state: states[1],
    },
    {
      detail:
        status === "IDLE"
          ? "Result extraction will begin after launch."
          : sequences[2],
      label: "Opportunity Parser",
      platform: "Structured JSON",
      state: states[2],
    },
    {
      detail:
        status === "IDLE"
          ? "Normalized results will stream to the board here."
          : sequences[3],
      label: "Results Publisher",
      platform: "Judge View",
      state: states[3],
    },
  ];
}

export function DiscoveryScreen() {
  const [results, setResults] = useState<DiscoveryResult[]>(discoveryResults);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [runState, setRunState] = useState<DiscoveryRunState>({
    error: null,
    lastBackendStatus: null,
    logs: [createLogEntry("Ready to launch a fresh TinyFish discovery run.")],
    message: "Standing by for a new discovery run.",
    runId: null,
    startedAtMs: null,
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
          ? appendLogs(previousState.logs, `TinyFish status: ${run.status}`)
          : previousState.logs;

        return {
          error: run.error,
          lastBackendStatus: run.status,
          logs:
            nextStatus === "COMPLETED"
              ? appendLogs(nextLogs, getResultsMessage(run.results))
              : nextLogs,
          message:
            nextStatus === "COMPLETED"
              ? getResultsMessage(run.results)
              : nextStatus === "FAILED"
                ? run.error || "TinyFish discovery did not complete."
                : "TinyFish is scanning SAM.gov for procurement opportunities.",
          runId: run.runId,
          startedAtMs:
            run.startedAt && !Number.isNaN(new Date(run.startedAt).getTime())
              ? new Date(run.startedAt).getTime()
              : previousState.startedAtMs,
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
            logs: appendLogs(
              previousState.logs,
              "Discovery polling failed before completion.",
            ),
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

  useEffect(() => {
    if (runState.status !== "RUNNING" && runState.status !== "STARTING") {
      return;
    }

    setNowMs(Date.now());
    const interval = setInterval(() => {
      setNowMs(Date.now());
    }, 1000);

    return () => {
      clearInterval(interval);
    };
  }, [runState.status]);

  async function handleRunDiscovery() {
    startTransition(() => {
      setRunState({
        error: null,
        lastBackendStatus: "PENDING",
        logs: [createLogEntry("Queueing a new TinyFish discovery run...")],
        message: "Submitting discovery request to TinyFish.",
        runId: null,
        startedAtMs: Date.now(),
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
            createLogEntry("TinyFish accepted the discovery request."),
            createLogEntry(`Run ${formatRunLabel(payload.runId)} started against SAM.gov.`),
          ],
          message: "TinyFish is scanning SAM.gov for procurement opportunities.",
          runId: payload.runId,
          startedAtMs: Date.now(),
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
            createLogEntry("TinyFish discovery failed to start."),
            createLogEntry(
              error instanceof Error ? error.message : "Unknown discovery error.",
            ),
          ],
          message: "TinyFish discovery failed to start.",
          runId: null,
          startedAtMs: null,
          status: "FAILED",
        });
      });
    }
  }

  const isBusy = runState.status === "STARTING" || runState.status === "RUNNING";
  const elapsedSeconds = runState.startedAtMs
    ? Math.max(0, Math.floor((nowMs - runState.startedAtMs) / 1000))
    : 0;
  const estimatedProgress = getEstimatedProgress(runState.status, elapsedSeconds);
  const monitorStages = getMonitorStages(runState.status, elapsedSeconds);
  const agentCards = getAgentCards(runState.status, elapsedSeconds);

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
          <div className={styles.accuracyLabel}>TinyFish Run Snapshot</div>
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
          {runState.error ? (
            <p className={styles.errorText}>
              <Icon name="warning" />
              {runState.error}
            </p>
          ) : null}
        </aside>
      </div>

      <section className={styles.liveSection}>
        <div className={styles.liveSectionHeader}>
          <div>
            <div className={styles.liveEyebrow}>Live TinyFish Monitor</div>
            <h2 className={styles.liveTitle}>Show the judges the discovery engine running live</h2>
            <p className={styles.liveDescription}>
              This panel stays active while TinyFish works so the audience can watch
              the run ID, elapsed time, execution stages, and agent activity in
              real time.
            </p>
          </div>
          <div className={styles.liveHeaderBadges}>
            <div className={styles.livePulseBadge}>
              <span className={styles.livePulseDot} />
              {isBusy ? "LIVE" : runState.status === "COMPLETED" ? "COMPLETE" : "READY"}
            </div>
            <StatusPill
              label={runState.status}
              mono
              tone={getStatusTone(runState.status)}
            />
          </div>
        </div>

        <div className={styles.liveGrid}>
          <section className={styles.monitorCard}>
            <div className={styles.metricGrid}>
              <article className={styles.metricCard}>
                <span>Run ID</span>
                <strong>{formatRunLabel(runState.runId)}</strong>
                <p>Active TinyFish discovery session</p>
              </article>
              <article className={styles.metricCard}>
                <span>Elapsed</span>
                <strong>{runState.startedAtMs ? formatElapsed(elapsedSeconds) : "0s"}</strong>
                <p>Time since the run was launched</p>
              </article>
              <article className={styles.metricCard}>
                <span>Results</span>
                <strong>{runState.status === "COMPLETED" ? results.length : "Streaming"}</strong>
                <p>Opportunities returned to the board</p>
              </article>
              <article className={styles.metricCard}>
                <span>Poll cadence</span>
                <strong>{isBusy ? "2.5s" : "Standby"}</strong>
                <p>Judge-visible status heartbeat</p>
              </article>
            </div>

            <div className={styles.progressPanel}>
              <div className={styles.progressHeader}>
                <div>
                  <div className={styles.progressLabel}>Discovery pipeline progress</div>
                  <p className={styles.progressDescription}>{runState.message}</p>
                </div>
                <strong className={styles.progressValue}>{estimatedProgress}%</strong>
              </div>

              <div className={styles.progressTrack}>
                <div
                  className={styles.progressFill}
                  style={{ width: `${estimatedProgress}%` }}
                />
              </div>

              <div className={styles.stageGrid}>
                {monitorStages.map((stage) => (
                  <div
                    key={stage.label}
                    className={`${styles.stageCard} ${styles[`stage${stage.state}`]}`}
                  >
                    <span className={styles.stageIndicator} />
                    <div>
                      <div className={styles.stageLabel}>{stage.label}</div>
                      <div className={styles.stageState}>
                        {stage.state === "complete"
                          ? "Complete"
                          : stage.state === "active"
                            ? "In Progress"
                            : "Queued"}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className={styles.agentGrid}>
              {agentCards.map((agent) => (
                <article
                  key={agent.label}
                  className={`${styles.agentCard} ${styles[`agent${agent.state}`]}`}
                >
                  <div className={styles.agentCardTop}>
                    <div>
                      <div className={styles.agentPlatform}>{agent.platform}</div>
                      <h3 className={styles.agentLabel}>{agent.label}</h3>
                    </div>
                    <div className={styles.agentStateWrap}>
                      <span className={styles.agentSpinner} />
                      <span className={styles.agentState}>
                        {agent.state === "active"
                          ? "Active"
                          : agent.state === "complete"
                            ? "Complete"
                            : "Standby"}
                      </span>
                    </div>
                  </div>
                  <p className={styles.agentDetail}>{agent.detail}</p>
                  <div className={styles.agentFooter}>
                    <span>{agent.state === "active" ? "Streaming live" : "Status mirrored"}</span>
                    <strong>{runState.startedAtMs ? formatElapsed(elapsedSeconds) : "Waiting"}</strong>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <aside className={styles.logCard}>
            <div className={styles.logCardHeader}>
              <div>
                <div className={styles.logCardEyebrow}>Execution log</div>
                <h3 className={styles.logCardTitle}>Visible run activity for judges</h3>
              </div>
              <Icon name="pipeline" />
            </div>

            <div className={styles.logList}>
              {runState.logs.slice(-8).map((entry) => (
                <div key={entry.id} className={styles.logListRow}>
                  <div className={styles.logTime}>{entry.timeLabel}</div>
                  <div className={styles.logMessage}>{entry.message}</div>
                </div>
              ))}
            </div>

            <div className={styles.logFooter}>
              <div>
                <span>Current target</span>
                <strong>SAM.gov Opportunities</strong>
              </div>
              <div>
                <span>Heartbeat</span>
                <strong>{isBusy ? "Polling live" : "Waiting"}</strong>
              </div>
            </div>
          </aside>
        </div>
      </section>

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
