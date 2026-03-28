type IconName =
  | "analytics"
  | "arrowRight"
  | "bell"
  | "bids"
  | "calendar"
  | "certificate"
  | "check"
  | "cloud"
  | "comment"
  | "dashboard"
  | "document"
  | "download"
  | "externalLink"
  | "filter"
  | "lightning"
  | "pipeline"
  | "plus"
  | "print"
  | "requirements"
  | "robot"
  | "search"
  | "settings"
  | "shield"
  | "sparkle"
  | "support"
  | "user"
  | "warning"
  | "zoomIn"
  | "zoomOut";

type IconProps = {
  className?: string;
  name: IconName;
  title?: string;
};

function Svg({
  children,
  className,
  title,
}: PropsWithChildren<Pick<IconProps, "className" | "title">>) {
  return (
    <svg
      aria-hidden={title ? undefined : true}
      className={className}
      fill="none"
      role={title ? "img" : undefined}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.75"
      viewBox="0 0 24 24"
    >
      {title ? <title>{title}</title> : null}
      {children}
    </svg>
  );
}

export function Icon({ className, name, title }: IconProps) {
  switch (name) {
    case "analytics":
      return (
        <Svg className={className} title={title}>
          <path d="M4 19h16" />
          <path d="M7 15v-4" />
          <path d="M12 15V8" />
          <path d="M17 15v-7" />
          <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" />
        </Svg>
      );
    case "arrowRight":
      return (
        <Svg className={className} title={title}>
          <path d="M5 12h14" />
          <path d="m13 6 6 6-6 6" />
        </Svg>
      );
    case "bell":
      return (
        <Svg className={className} title={title}>
          <path d="M15 17H9l-1.5-2.5v-4a4.5 4.5 0 1 1 9 0v4z" />
          <path d="M10 20a2 2 0 0 0 4 0" />
        </Svg>
      );
    case "bids":
      return (
        <Svg className={className} title={title}>
          <circle cx="10" cy="10" r="5.5" />
          <path d="m14 14 6 6" />
          <path d="M10 7v6" />
          <path d="M7 10h6" />
        </Svg>
      );
    case "calendar":
      return (
        <Svg className={className} title={title}>
          <rect x="4" y="5" width="16" height="15" rx="2.5" />
          <path d="M8 3v4" />
          <path d="M16 3v4" />
          <path d="M4 9.5h16" />
        </Svg>
      );
    case "certificate":
      return (
        <Svg className={className} title={title}>
          <circle cx="9" cy="8.5" r="3" />
          <path d="m7.5 14 1.5 2 1.5-2" />
          <path d="M14.5 6.5h4" />
          <path d="M14.5 10.5h4" />
          <rect x="4" y="3.5" width="16" height="17" rx="3" />
        </Svg>
      );
    case "check":
      return (
        <Svg className={className} title={title}>
          <circle cx="12" cy="12" r="8.5" />
          <path d="m8.5 12.3 2.2 2.2 4.8-5.1" />
        </Svg>
      );
    case "cloud":
      return (
        <Svg className={className} title={title}>
          <path d="M8 18a4 4 0 0 1-.5-8A5.5 5.5 0 0 1 18 8.5a3.5 3.5 0 1 1 .5 7H8Z" />
          <path d="m10 13 2-2 2 2" />
          <path d="M12 11v6" />
        </Svg>
      );
    case "comment":
      return (
        <Svg className={className} title={title}>
          <path d="M5 6.5h14a2 2 0 0 1 2 2V15a2 2 0 0 1-2 2H10l-4.5 3V17H5a2 2 0 0 1-2-2V8.5a2 2 0 0 1 2-2Z" />
        </Svg>
      );
    case "dashboard":
      return (
        <Svg className={className} title={title}>
          <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" />
          <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" />
          <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" />
          <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" />
        </Svg>
      );
    case "document":
      return (
        <Svg className={className} title={title}>
          <path d="M8 3.5h6l4 4v13H8a3 3 0 0 1-3-3v-11a3 3 0 0 1 3-3Z" />
          <path d="M14 3.5v4h4" />
          <path d="M9.5 12h5" />
          <path d="M9.5 15.5h5" />
        </Svg>
      );
    case "download":
      return (
        <Svg className={className} title={title}>
          <path d="M12 4v10" />
          <path d="m8.5 10.5 3.5 3.5 3.5-3.5" />
          <path d="M5 18.5h14" />
        </Svg>
      );
    case "externalLink":
      return (
        <Svg className={className} title={title}>
          <path d="M14 5h5v5" />
          <path d="M10 14 19 5" />
          <path d="M18.5 13.5v4a2 2 0 0 1-2 2h-10a2 2 0 0 1-2-2v-10a2 2 0 0 1 2-2h4" />
        </Svg>
      );
    case "filter":
      return (
        <Svg className={className} title={title}>
          <path d="M4 6h12" />
          <path d="M4 12h8" />
          <path d="M4 18h14" />
          <circle cx="18" cy="6" r="2" />
          <circle cx="14" cy="12" r="2" />
          <circle cx="10" cy="18" r="2" />
        </Svg>
      );
    case "lightning":
      return (
        <Svg className={className} title={title}>
          <path d="m13.5 3.5-7 9h4l-1 8 7-10h-4l1-7Z" />
        </Svg>
      );
    case "pipeline":
      return (
        <Svg className={className} title={title}>
          <path d="M5 7h4v4H5z" />
          <path d="M15 5h4v4h-4z" />
          <path d="M15 15h4v4h-4z" />
          <path d="M9 9h6v2" />
          <path d="M12 10v6h3" />
        </Svg>
      );
    case "plus":
      return (
        <Svg className={className} title={title}>
          <path d="M12 5v14" />
          <path d="M5 12h14" />
        </Svg>
      );
    case "print":
      return (
        <Svg className={className} title={title}>
          <path d="M7 8V4h10v4" />
          <rect x="5" y="14" width="14" height="6" rx="1.5" />
          <rect x="4" y="8" width="16" height="7" rx="2.5" />
        </Svg>
      );
    case "requirements":
      return (
        <Svg className={className} title={title}>
          <path d="M8 7h10" />
          <path d="M8 12h10" />
          <path d="M8 17h10" />
          <path d="M5.5 7h.01" />
          <path d="M5.5 12h.01" />
          <path d="M5.5 17h.01" />
        </Svg>
      );
    case "robot":
      return (
        <Svg className={className} title={title}>
          <rect x="6" y="7" width="12" height="11" rx="3" />
          <path d="M12 4v3" />
          <path d="M9.5 11h.01" />
          <path d="M14.5 11h.01" />
          <path d="M9 14.5h6" />
          <path d="M4 10v4" />
          <path d="M20 10v4" />
        </Svg>
      );
    case "search":
      return (
        <Svg className={className} title={title}>
          <circle cx="11" cy="11" r="6" />
          <path d="m20 20-4.2-4.2" />
        </Svg>
      );
    case "settings":
      return (
        <Svg className={className} title={title}>
          <circle cx="12" cy="12" r="2.75" />
          <path d="m19.4 15-1-.6c.1-.5.1-.9.1-1.4s0-.9-.1-1.4l1-.6-1.8-3.1-1 .6a7 7 0 0 0-2.4-1.4V4h-3.6v1.1a7 7 0 0 0-2.4 1.4l-1-.6L4.4 9l1 .6c-.1.5-.1.9-.1 1.4s0 .9.1 1.4l-1 .6 1.8 3.1 1-.6a7 7 0 0 0 2.4 1.4V20h3.6v-1.1a7 7 0 0 0 2.4-1.4l1 .6Z" />
        </Svg>
      );
    case "shield":
      return (
        <Svg className={className} title={title}>
          <path d="M12 3.5 18.5 6v5.5c0 4.1-2.8 7.2-6.5 9-3.7-1.8-6.5-4.9-6.5-9V6z" />
          <path d="m9.2 12.2 1.8 1.8 3.9-4.3" />
        </Svg>
      );
    case "sparkle":
      return (
        <Svg className={className} title={title}>
          <path d="m12 3 1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5Z" />
          <path d="m18 15 .7 2.1L21 18l-2.3.9L18 21l-.7-2.1L15 18l2.3-.9Z" />
        </Svg>
      );
    case "support":
      return (
        <Svg className={className} title={title}>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M8.5 10a3.5 3.5 0 1 1 6.5 1.8c-.7 1-1.9 1.5-2.4 2.7" />
          <path d="M12 17.4h.01" />
        </Svg>
      );
    case "user":
      return (
        <Svg className={className} title={title}>
          <circle cx="12" cy="8.5" r="3.5" />
          <path d="M5.5 19a6.5 6.5 0 0 1 13 0" />
        </Svg>
      );
    case "warning":
      return (
        <Svg className={className} title={title}>
          <path d="M12 4.5 20 19H4z" />
          <path d="M12 10v4.5" />
          <path d="M12 17.5h.01" />
        </Svg>
      );
    case "zoomIn":
      return (
        <Svg className={className} title={title}>
          <circle cx="10.5" cy="10.5" r="5.5" />
          <path d="M10.5 8v5" />
          <path d="M8 10.5h5" />
          <path d="m15 15 5 5" />
        </Svg>
      );
    case "zoomOut":
      return (
        <Svg className={className} title={title}>
          <circle cx="10.5" cy="10.5" r="5.5" />
          <path d="M8 10.5h5" />
          <path d="m15 15 5 5" />
        </Svg>
      );
    default:
      return null;
  }
}
import type { PropsWithChildren } from "react";
