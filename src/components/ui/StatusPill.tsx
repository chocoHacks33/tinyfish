import styles from "./Primitives.module.css";

type Tone = "neutral" | "rose" | "solid" | "teal" | "violet";

export function StatusPill({
  label,
  mono = false,
  tone = "neutral",
}: {
  label: string;
  mono?: boolean;
  tone?: Tone;
}) {
  return (
    <span
      className={`${styles.pill} ${styles[tone]} ${mono ? styles.mono : ""}`}
    >
      {label}
    </span>
  );
}
