import { Icon } from "@/components/ui/Icons";
import { StatusPill } from "@/components/ui/StatusPill";
import { discoveryInsights, discoveryResults } from "@/lib/mock-data";
import styles from "./DiscoveryScreen.module.css";

export function DiscoveryScreen() {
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
            Orchestrating across sam.gov, GSA, and 42+ regional portals to surface
            high-probability opportunities.
          </p>
        </div>
        <button className={styles.primaryButton} type="button">
          <Icon name="sparkle" />
          Run New Discovery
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
          <div className={styles.accuracyLabel}>Agent Accuracy</div>
          <div className={styles.accuracyValue}>98.4%</div>
          <div className={styles.accuracyText}>Machine learning refinement</div>
          <div className={styles.graphic}>
            <div className={styles.graphicFrame} />
            <div className={styles.graphicLine} />
          </div>
        </aside>
      </div>

      <div className={styles.resultsList}>
        {discoveryResults.map((result) => (
          <article key={result.id} className={styles.resultCard}>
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
              <button className={styles.arrowButton} type="button">
                <Icon name="arrowRight" />
              </button>
            </div>
          </article>
        ))}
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
