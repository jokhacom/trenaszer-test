import type { CSSProperties } from "react";
import Icon, { type IconName } from "./Icon";

/** The thread colours of the activities, from the atlas. */
export const THREADS = { violet: "#7655a6", indigo: "#526d91", jade: "#5f8a63", saffron: "#c1902f", terracotta: "#b0604f", turquoise: "#4b8488" };

/** A wooden spool wound with thread, the sign of one activity. */
export default function Spool({ icon, color, size = 72 }: { icon?: IconName; color: string; size?: number }) {
  return (
    <span className="spool" style={{ width: size, height: size * 1.1, "--c": color } as CSSProperties} aria-hidden>
      <svg viewBox="0 0 100 110" width="100%" height="100%">
        <path d="M18 24h64v62H18z" fill="var(--c)" />
        <path d="M18 24h12v62H18zM76 24h6v62h-6z" fill="#000" opacity=".1" />
        <path d="M18 32q32 7 64 0M18 41q32 7 64 0M18 50q32 7 64 0M18 59q32 7 64 0M18 68q32 7 64 0M18 77q32 7 64 0" fill="none" stroke="#fff" strokeWidth="1.6" opacity=".28" />
        <path d="M8 86q42-9 84 0v9q0 11-42 11T8 95z" fill="#c98c4e" />
        <path d="M8 86q42-9 84 0q-4 9-42 9T8 86z" fill="#e3b27a" />
        <path d="M8 14v8q0 10 42 10t42-10v-8z" fill="#c98c4e" />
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
