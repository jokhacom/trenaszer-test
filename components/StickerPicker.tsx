"use client";

import { useBackSteps } from "@/lib/back";
import { tr } from "@/lib/i18n";
import type { Profile } from "@/lib/progress";
import type { StickerId, StickerState } from "@/lib/stickers";
import Icon from "./Icon";
import { StickerRow } from "./Sticker";

/** Opened by a touch on the circle: which living sticker stands in it. */
export default function StickerPicker({ profile, all, onPick, onClose }: { profile: Profile; all: StickerState[]; onPick: (id: StickerId) => void; onClose: () => void }) {
  const { lang } = profile;
  useBackSteps(0, 1, onClose);
  return (
    <div className="share picker" role="dialog" aria-modal="true" aria-label={tr(lang, "chooseSticker")}>
      <button className="round-btn" onClick={onClose} aria-label={tr(lang, "back")}>
        <Icon name="back" />
      </button>
      <div className="stack">
        <h2>{tr(lang, "chooseSticker")}</h2>
        <StickerRow profile={profile} all={all} onPick={onPick} />
      </div>
    </div>
  );
}
