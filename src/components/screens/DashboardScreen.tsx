import type { CSSProperties } from "react";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { StatusPill } from "@/components/ui/StatusPill";
import {
  dashboardMetrics,
  liveAgents,
  pipelineVelocity,
  procurementLog,
} from "@/lib/mock-data";
import styles from "./DashboardScreen.module.css";

export function DashboardScreen() {
  return (
    <section className={styles.screen}>
      <div className={styles.hero}>
        <div>
          <h1 className={styles.title}>Intelligence Overview</h1>
          <p className={styles.description}>
            The autonomous multi-agent swarm is currently processing 14 high-value
            RFPs across three regional sectors.
          </p>
        </div>

        <div className={styles.health}>
          <div className={styles.healthLabel}>System Health</div>
          <div className={styles.healthValue}>
            <span className={styles.healthDot} />
            All Agents Nominal
          </div>
        </div>
      </div>

      <div className={styles.metricsGrid}>
        {dashboardMetrics.map((metric) => (
          <article
            key={metric.label}
            className={styles.metricCard}
            style={{ "--accent": metric.accent } as CSSProperties}
          >
            <div className={styles.metricLabel}>{metric.label}</div>
            <div className={styles.metricValueRow}>
              <div className={styles.metricValue}>{metric.value}</div>
              <div
                className={styles.metricHelper}
                style={{ color: metric.accent === "#03c6b2" ? "#44e2cd" : "#c0c1ff" }}
              >
                {metric.helper}
              </div>
            </div>
          </article>
        ))}
      </div>

      <div className={styles.mainGrid}>
        <article className={styles.card}>
          <div className={styles.cardHeader}>
            <h2 className={styles.cardTitle}>Bid Pipeline Velocity</h2>
          </div>
          <div className={styles.stepList}>
            {pipelineVelocity.map((step, index) => (
              <div key={step.step} className={styles.stepItem}>
                <div className={styles.stepTopline}>
                  <div className={styles.stepLabelGroup}>
                    <span
                      className={styles.stepDot}
                      style={{ background: step.color }}
                    />
                    <span className={styles.stepLabel}>{step.step}</span>
                  </div>
                  <span className={styles.stepValue}>{step.count}</span>
                </div>
                <ProgressBar tone={step.color} value={step.progress} />
                {index < pipelineVelocity.length - 1 ? (
                  <div className={styles.stepConnector} />
                ) : null}
              </div>
            ))}
          </div>
        </article>

        <article className={styles.card}>
          <div className={styles.cardHeader}>
            <h2 className={styles.cardTitle}>Agent Real-Time Status</h2>
            <StatusPill label="LIVE" mono tone="teal" />
          </div>
          <div className={styles.agentList}>
            {liveAgents.map((agent) => (
              <div key={agent.label} className={styles.agentItem}>
                <div
                  className={styles.agentIcon}
                  style={{ color: agent.accent, borderColor: `${agent.accent}22` }}
                >
                  <span className={styles.agentGlyph}>◎</span>
                </div>
                <div className={styles.agentCopy}>
                  <div className={styles.agentName}>{agent.label}</div>
                  <p className={styles.agentDetail}>{agent.detail}</p>
                </div>
                <StatusPill label={agent.status} mono tone={agent.tone} />
              </div>
            ))}
          </div>
        </article>
      </div>

      <article className={`${styles.card} ${styles.logCard}`}>
        <div className={styles.cardHeader}>
          <h2 className={styles.cardTitle}>Active Procurement Log</h2>
          <button className={styles.inlineAction} type="button">
            Export Intelligence
          </button>
        </div>
        <div className={styles.tableWrap}>
          <div className={styles.tableHeader}>
            <span>Bid Reference</span>
            <span>Issuer</span>
            <span>Current Agent</span>
            <span>Confidence</span>
            <span>Deadline</span>
            <span>Action</span>
          </div>
          {procurementLog.map((row) => (
            <div key={row.reference} className={styles.tableRow}>
              <div className={styles.tableCellStrong}>
                {row.reference.split("\n").map((line) => (
                  <span key={line}>{line}</span>
                ))}
              </div>
              <div className={styles.tableCellMuted}>
                {row.issuer.split("\n").map((line) => (
                  <span key={line}>{line}</span>
                ))}
              </div>
              <div className={styles.agentInline} style={{ color: row.tone }}>
                <span className={styles.agentInlineDot} />
                {row.agent}
              </div>
              <div className={styles.confidenceCell}>
                <div className={styles.confidenceBar}>
                  <div
                    className={styles.confidenceBarFill}
                    style={{
                      background: row.tone,
                      width: `${row.confidence}%`,
                    }}
                  />
                </div>
                <span>{row.confidence}%</span>
              </div>
              <div className={styles.tableCellStrong}>
                {row.deadline.split("\n").map((line) => (
                  <span key={line}>{line}</span>
                ))}
              </div>
              <div>
                <button className={styles.reviewButton} type="button">
                  {row.action}
                </button>
              </div>
            </div>
          ))}
        </div>
      </article>
    </section>
  );
}
