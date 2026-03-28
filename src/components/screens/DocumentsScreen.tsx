import { Icon } from "@/components/ui/Icons";
import { StatusPill } from "@/components/ui/StatusPill";
import { documentStats, extractedFields } from "@/lib/mock-data";
import styles from "./DocumentsScreen.module.css";

export function DocumentsScreen() {
  return (
    <section className={styles.screen}>
      <div className={styles.header}>
        <div className={styles.headerCopy}>
          <div className={styles.breadcrumb}>Documents &gt; RFP-2024-CLOUD-082</div>
          <h1 className={styles.title}>Technical Requirements Analysis</h1>
          <p className={styles.description}>
            Agent SOV-OBS-04 is currently dissecting the technical architecture
            requirements. Extracted entities are mapped to compliance matrix 08A.
          </p>
        </div>

        <div className={styles.headerActions}>
          <div className={styles.agentStatusCard}>
            <span className={styles.agentDot} />
            <div>
              <div className={styles.agentStatusLabel}>Agent</div>
              <div className={styles.agentStatusValue}>Active</div>
            </div>
          </div>
          <button className={styles.primaryButton} type="button">
            Approve Extraction
          </button>
        </div>
      </div>

      <div className={styles.contentGrid}>
        <article className={styles.viewerCard}>
          <div className={styles.viewerToolbar}>
            <div className={styles.toolbarLeft}>
              <div className={styles.docBadge}>
                <Icon name="document" />
                RFP_Main_Document_v2.pdf
              </div>
              <StatusPill label="Official" mono tone="neutral" />
            </div>
            <div className={styles.toolbarActions}>
              <button type="button">
                <Icon name="search" />
              </button>
              <span>100%</span>
              <button type="button">
                <Icon name="zoomIn" />
              </button>
              <button type="button">
                <Icon name="zoomOut" />
              </button>
              <button type="button">
                <Icon name="print" />
              </button>
              <button type="button">
                <Icon name="download" />
              </button>
            </div>
          </div>

          <div className={styles.documentStage}>
            <div className={styles.documentPage}>
              <h2>Section 4.2: Infrastructure Requirements</h2>
              <div className={`${styles.highlightBlock} ${styles.tealHighlight}`}>
                <p>
                  The bidder shall provide a fully redundant cloud architecture
                  spanning at least three availability zones. Recovery Time Objective
                  (RTO) must not exceed 15 minutes, and Recovery Point Objective
                  (RPO) must be near-zero.
                </p>
              </div>
              <div className={`${styles.highlightBlock} ${styles.violetHighlight}`}>
                <p>
                  All data must be encrypted at rest using AES-256 and in transit
                  using TLS 1.3 or higher. Multi-factor authentication is mandatory
                  for all administrative access pathways.
                </p>
              </div>
              <h3>4.2.1 Compliance Certifications</h3>
              <div className={`${styles.highlightBlock} ${styles.roseHighlight}`}>
                <p>
                  Proposals must include current SOC 2 Type II reports and proof of
                  ISO 27001 certification. Failure to provide these by the
                  submission deadline of October 24, 2024, will result in immediate
                  disqualification.
                </p>
              </div>
              <div className={styles.pageFootnote}>Page 42 of 118</div>
            </div>
          </div>

          <div className={styles.statsRow}>
            {documentStats.map((stat) => (
              <div key={stat.label} className={styles.statCard}>
                <div className={styles.statLabel}>{stat.label}</div>
                <div
                  className={`${styles.statValue} ${
                    stat.value === "Verified" ? styles.statValueAccent : ""
                  }`}
                >
                  {stat.value}
                </div>
              </div>
            ))}
          </div>
        </article>

        <aside className={styles.sidebar}>
          <article className={styles.sidebarCard}>
            <div className={styles.sidebarHeader}>
              <div className={styles.sidebarHeaderIcon}>
                <Icon name="robot" />
              </div>
              <div>
                <div className={styles.sidebarEyebrow}>Analysis Agent</div>
                <h2 className={styles.sidebarTitle}>Extraction Insights</h2>
              </div>
            </div>

            <div className={styles.fieldStack}>
              {extractedFields.map((field) => (
                <section key={field.title} className={styles.fieldCard}>
                  <div className={styles.fieldHeader}>
                    <div className={styles.fieldTitleGroup}>
                      <Icon className={styles.fieldIcon} name={field.icon} />
                      <span className={styles.fieldTitle}>{field.title}</span>
                    </div>
                    <StatusPill label={field.confidence} mono tone="teal" />
                  </div>
                  <div className={styles.fieldBody}>
                    {field.lines.map((line) => (
                      <p key={line}>{line}</p>
                    ))}
                  </div>
                </section>
              ))}

              <section className={styles.missingCard}>
                <div className={styles.fieldHeader}>
                  <div className={styles.fieldTitleGroup}>
                    <Icon className={styles.fieldIcon} name="warning" />
                    <span className={styles.missingTitle}>Evaluation Criteria</span>
                  </div>
                  <StatusPill label="MISSING" mono tone="rose" />
                </div>
                <p className={styles.missingBody}>
                  Agent could not locate the specific scoring weightage for
                  &quot;Financial Viability&quot;. Manual review suggested on Annexure C.
                </p>
                <button className={styles.resolveButton} type="button">
                  Mark as Resolved
                </button>
              </section>
            </div>

            <button className={styles.secondaryButton} type="button">
              <Icon name="comment" />
              Ask Agent about Document
            </button>
          </article>

          <article className={styles.contextCard}>
            <div className={styles.contextEyebrow}>Contextual Intelligence</div>
            <div className={styles.contextContent}>
              <div className={styles.contextGraphic}>
                <div className={styles.contextGlow} />
              </div>
              <div>
                <div className={styles.contextTitle}>Historical Conflict</div>
                <p className={styles.contextBody}>
                  Section 4.2 contradicts SLA terms in Project Alpha (2023).
                  Recommend flagging for Legal.
                </p>
              </div>
            </div>
            <button className={styles.contextLink} type="button">
              View Comparison Report
              <Icon name="arrowRight" />
            </button>
          </article>
        </aside>
      </div>
    </section>
  );
}
