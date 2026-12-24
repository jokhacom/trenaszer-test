import type { CSSProperties } from "react";
import Icon, { type IconName } from "./Icon";

/** The thread colours of the activities, from the atlas. */
export const THREADS = { violet: "#7655a6", indigo: "#526d91", jade: "#5f8a63", saffron: "#c1902f", terracotta: "#b0604f", turquoise: "#4b8488" };

/** A wooden spool wound with thread, the sign of one activity. */
export default function Spool({ icon, color, size = 72 }: { icon?: IconName; color: string; size?: number }) {
  return (
    <span className="spool" style={{ width: size, height: size * 1.1, "--c": color } as CSSProperties} aria-hidden>
      <svg viewBox="0 0 100 110" width="100%" height="100%">
        {/* The lower disc is seen whole from above; the thread stands on it, so its edge is a curve too. */}
        <path d="M8 86v9a42 11 0 0 0 84 0v-9z" fill="#c98c4e" />
        <ellipse cx="50" cy="86" rx="42" ry="11" fill="#e3b27a" />
        <ellipse cx="50" cy="87" rx="35" ry="9.4" fill="#8f5b2c" opacity=".28" />
        <path d="M18 24v62a32 8.4 0 0 0 64 0V24z" fill="var(--c)" />
        <path d="M18 24v62a32 8.4 0 0 0 12 6.6V24zM76 24v66.9a32 8.4 0 0 0 6-4.9V24z" fill="#000" opacity=".1" />
        <path d="M18 28a32 8.4 0 0 0 64 0M18 37a32 8.4 0 0 0 64 0M18 46a32 8.4 0 0 0 64 0M18 55a32 8.4 0 0 0 64 0M18 64a32 8.4 0 0 0 64 0M18 73a32 8.4 0 0 0 64 0M18 82a32 8.4 0 0 0 64 0" fill="none" stroke="#fff" strokeWidth="1.6" opacity=".28" />
        <path d="M8 14v9a42 11 0 0 0 84 0v-9z" fill="#c98c4e" />
        <ellipse cx="50" cy="14" rx="42" ry="11" fill="#e3b27a" />
        <ellipse cx="50" cy="13" rx="11" ry="3.6" fill="#8f5b2c" />
      </svg>
      {icon && (
        <span className="spool-icon">
          <Icon name={icon} size={Math.round(size * 0.42)} />
        </span>
      )}
    </span>
  );
}
