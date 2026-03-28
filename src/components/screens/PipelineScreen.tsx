import { AvatarStack } from "@/components/ui/AvatarStack";
import { Icon } from "@/components/ui/Icons";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { StatusPill } from "@/components/ui/StatusPill";
import { activityFeed, pipelineStats, queueItems } from "@/lib/mock-data";
import styles from "./PipelineScreen.module.css";

export function PipelineScreen() {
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
            {queueItems.map((item, index) => (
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
              <button className={styles.secondaryCta} type="button">
                <Icon name="comment" />
                Manual Override
              </button>
              <button className={styles.primaryCta} type="button">
                <Icon name="lightning" />
                Approve &amp; Submit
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
            {activityFeed.map((entry) => (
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
