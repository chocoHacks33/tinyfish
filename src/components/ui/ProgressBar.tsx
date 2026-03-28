import type { CSSProperties } from "react";
import styles from "./Primitives.module.css";

export function ProgressBar({
  tone,
  value,
}: {
  tone: string;
  value: number;
}) {
  return (
    <div className={styles.progressTrack}>
      <div
        className={styles.progressFill}
        style={
          {
            "--tone": tone,
            width: `${Math.max(0, Math.min(100, value))}%`,
          } as CSSProperties
        }
      />
    </div>
  );
}
