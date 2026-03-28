import styles from "./Primitives.module.css";

type AvatarTone = "slate" | "teal" | "violet";

const avatarToneClass: Record<AvatarTone, string> = {
  slate: styles.slateAvatar,
  teal: styles.tealAvatar,
  violet: styles.violetAvatar,
};

export function AvatarStack({
  avatars,
  overflowLabel,
}: {
  avatars: Array<{ initials: string; tone: AvatarTone }>;
  overflowLabel?: string;
}) {
  return (
    <div className={styles.avatarStack} aria-hidden="true">
      {avatars.map((avatar) => (
        <span
          key={`${avatar.initials}-${avatar.tone}`}
          className={`${styles.avatar} ${avatarToneClass[avatar.tone]}`}
        >
          {avatar.initials}
        </span>
      ))}
      {overflowLabel ? (
        <span className={`${styles.avatar} ${styles.avatarCount}`}>
          {overflowLabel}
        </span>
      ) : null}
    </div>
  );
}
