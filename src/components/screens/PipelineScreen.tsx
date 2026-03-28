"use client";

import { useEffect, useState } from "react";
import { AvatarStack } from "@/components/ui/AvatarStack";
import { Icon } from "@/components/ui/Icons";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { StatusPill } from "@/components/ui/StatusPill";
import { activityFeed, pipelineStats, queueItems } from "@/lib/mock-data";
import styles from "./PipelineScreen.module.css";

type SubmissionState = "idle" | "submitting" | "submitted";

export function PipelineScreen() {
  const [submissionState, setSubmissionState] = useState<SubmissionState>("idle");
  const [submissionTimestamp, setSubmissionTimestamp] = useState("");

  useEffect(() => {
    if (submissionState !== "submitting") {
      return;
    }

    const timer = window.setTimeout(() => {
      const timestamp = new Intl.DateTimeFormat("en-SG", {
        dateStyle: "medium",
        hour: "numeric",
        hour12: true,
        minute: "2-digit",
        timeZone: "Asia/Singapore",
      }).format(new Date());

      setSubmissionTimestamp(timestamp);
      setSubmissionState("submitted");
    }, 1400);

    return () => window.clearTimeout(timer);
  }, [submissionState]);

  const displayedQueueItems = queueItems.map((item, index) => {
    if (index !== 0) {
      return item;
    }

    if (submissionState === "submitting") {
      return {
        ...item,
        note: "Submitting to Portal 02...",
        status: "Submitting",
        tone: "violet" as const,
      };
    }

    if (submissionState === "submitted") {
      return {
        ...item,
        note: "Receipt captured • Audit trail sealed",
        status: "Submitted",
      };
    }

    return item;
  });

  const displayedActivityFeed =
    submissionState === "submitted"
      ? [
          `[${submissionTimestamp}] Submission confirmed: Portal 02 accepted package INFRA-2024-AUTO.`,
          `[${submissionTimestamp}] Approval receipt stored under audit key A4-228-SOV for reviewer traceability.`,
          ...activityFeed,
        ]
      : submissionState === "submitting"
        ? [
            "[LIVE] Submission Agent is packaging the approved response for secure portal delivery...",
            ...activityFeed,
          ]
        : activityFeed;

  function handleApproveSubmit() {
    if (submissionState !== "idle") {
      return;
    }

    setSubmissionState("submitting");
  }

  return (
    <section className={styles.screen}>
      <div className={styles.header}>
        <div className={styles.headerCopy}>
          <div className={styles.breadcrumb}>Procurement &gt; Submission Pipeline</div>
          <h1 className={styles.title}>Submission Pipeline</h1>
          <p className={styles.description}>
            Orchestrate high-value bids through the final stages of the procurement
            lifecycle. AI-generated pre-fills are ready for validation.
          </p>
        </div>

        <div className={styles.agentCard}>
          <div className={styles.agentCardLabel}>Active Agents</div>
          <div className={styles.agentCardValue}>
            <span className={styles.agentDot} />
            4 Running
          </div>
        </div>
      </div>

      <div className={styles.workspaceGrid}>
        <aside className={styles.queueColumn}>
          <div className={styles.queueHeader}>
            <span className={styles.queueTitle}>Active Queue</span>
            <StatusPill label="12 Total" mono tone="violet" />
          </div>

          <div className={styles.queueList}>
            {displayedQueueItems.map((item, index) => (
              <article key={item.title} className={styles.queueItem}>
                <div className={styles.queueMeta}>
                  <StatusPill
                    label={item.status}
                    mono
                    tone={item.tone === "teal" ? "teal" : item.tone === "violet" ? "violet" : "neutral"}
                  />
                  <span className={styles.queueId}>ID: BID-99{21 + index}</span>
                </div>
                <h2 className={styles.queueItemTitle}>{item.title}</h2>
                <p className={styles.queueItemMeta}>{item.meta}</p>
                {item.progress ? (
                  <div className={styles.queueProgress}>
                    <span className={styles.queueProgressLabel}>{item.note}</span>
                    <div className={styles.queueProgressBar}>
                      <ProgressBar tone="#c0c1ff" value={item.progress} />
                    </div>
                    <span className={styles.queueProgressValue}>{item.progress}%</span>
                  </div>
                ) : (
                  <div
                    className={`${styles.queueNote} ${
                      item.tone === "teal" ? styles.queueNoteAccent : ""
                    }`}
                  >
                    {item.note}
                  </div>
                )}
              </article>
            ))}
          </div>
        </aside>

        <article className={styles.workspaceCard}>
          <div className={styles.workspaceHeader}>
            <div>
              <h2 className={styles.workspaceTitle}>Bid Validation Workspace</h2>
              <p className={styles.workspaceSubtitle}>
                Review pre-filled data for Infrastructure Expansion 2024
              </p>
            </div>
            <div className={styles.workspaceActions}>
              <button type="button">Discard Draft</button>
              <button type="button">Save for Later</button>
            </div>
          </div>

          {submissionState !== "idle" ? (
            <div
              aria-live="polite"
              className={`${styles.confirmationBanner} ${
                submissionState === "submitted"
                  ? styles.confirmationSuccess
                  : styles.confirmationPending
              }`}
              role="status"
            >
              <div className={styles.confirmationIcon}>
                <Icon
                  name={submissionState === "submitted" ? "check" : "lightning"}
                />
              </div>
              <div className={styles.confirmationCopy}>
                <div className={styles.confirmationTitle}>
                  {submissionState === "submitted"
                    ? "Submission Confirmed"
                    : "Submitting Approved Bid"}
                </div>
                <p className={styles.confirmationBody}>
                  {submissionState === "submitted"
                    ? "Infrastructure Expansion 2024 has been accepted by Portal 02 and routed into the secured audit trail."
                    : "TinyFish is packaging the validated response, attaching the approval record, and performing the portal handshake."}
                </p>
              </div>
              <div className={styles.confirmationMeta}>
                <span>Ref INFRA-2024-AUTO</span>
                <span>
                  {submissionState === "submitted"
                    ? submissionTimestamp
                    : "Awaiting receipt"}
                </span>
              </div>
            </div>
          ) : null}

          <div className={styles.summaryBlock}>
            <div className={styles.sectionLabel}>Executive Summary (AI Generated)</div>
            <p>
              This proposal outlines a 24-month phased expansion for the City
              Municipal Authority&apos;s digital infrastructure. Our approach
              leverages proprietary Edge Computing modules to ensure 99.9% uptime
              during the transition, prioritizing legacy system compatibility and
              zero-downtime integration as specified in Section 4.2 of the RFP.
            </p>
          </div>

          <div className={styles.fieldsGrid}>
            <div>
              <div className={styles.sectionLabel}>Primary Compliance Vector</div>
              <div className={styles.fieldInput}>ISO 27001 / SOC2 Type II</div>
            </div>
            <div>
              <div className={styles.sectionLabel}>Resource Allocation Model</div>
              <div className={styles.fieldInput}>
                Hybrid Distributed (Recommended)
                <Icon name="filter" />
              </div>
            </div>
          </div>

          <div className={styles.insightPanel}>
            <div className={styles.insightIcon}>
              <Icon name="sparkle" />
            </div>
            <div>
              <h3 className={styles.insightTitle}>Pre-fill Insight</h3>
              <p className={styles.insightBody}>
                The Pre-fill Agent has cross-referenced historical bids from 2022
                and identified a 94% alignment with the current pricing matrix. We
                have auto-adjusted for the 2024 inflation index.
              </p>
            </div>
          </div>

          <div className={styles.workspaceFooter}>
            <div className={styles.reviewing}>
              <AvatarStack
                avatars={[
                  { initials: "AC", tone: "teal" },
                  { initials: "LM", tone: "violet" },
                ]}
                overflowLabel="+2"
              />
              <span className={styles.reviewingLabel}>Reviewing live</span>
            </div>
            <div className={styles.ctaRow}>
              <button
                className={styles.secondaryCta}
                disabled={submissionState === "submitting"}
                type="button"
              >
                <Icon name="comment" />
                Manual Override
              </button>
              <button
                aria-busy={submissionState === "submitting"}
                className={styles.primaryCta}
                disabled={submissionState !== "idle"}
                onClick={handleApproveSubmit}
                type="button"
              >
                <Icon
                  name={submissionState === "submitted" ? "check" : "lightning"}
                />
                {submissionState === "idle"
                  ? "Approve & Submit"
                  : submissionState === "submitting"
                    ? "Submitting..."
                    : "Submitted"}
              </button>
            </div>
          </div>
        </article>
      </div>

      <div className={styles.statsGrid}>
        {pipelineStats.map((stat) => (
          <article key={stat.title} className={styles.statCard}>
            <Icon className={styles.statIcon} name={stat.icon} />
            <div className={styles.statTitle}>{stat.title}</div>
            <div className={styles.statValue}>{stat.value}</div>
            <div className={styles.statBody}>{stat.body}</div>
          </article>
        ))}

        <article className={`${styles.statCard} ${styles.logCard}`}>
          <div className={styles.logHeader}>
            <div className={styles.statTitle}>Agent Activity Log</div>
            <span className={styles.liveFeed}>LIVE_FEED</span>
          </div>
          <div className={styles.logList}>
            {displayedActivityFeed.map((entry) => (
              <p key={entry} className={styles.logEntry}>
                {entry}
              </p>
            ))}
          </div>
          <div className={styles.logDecoration}>
            <Icon name="arrowRight" />
          </div>
        </article>
      </div>
    </section>
  );
}
