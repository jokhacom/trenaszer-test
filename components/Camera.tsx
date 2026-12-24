"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { goBack, useBackSteps } from "@/lib/back";
import { tr, type Key } from "@/lib/i18n";
import { frameCrop } from "@/lib/image";
import type { Lang } from "@/lib/types";
import Icon from "./Icon";

type State = "opening" | "live" | "denied" | "failed";

// Not yet in TypeScript's list of camera settings.
type Torch = { torch?: boolean };

/**
 * The camera over the whole screen, with a frame for the task. The picture is
 * what the child sees inside the frame. Nothing is recorded: the preview stays
 * on the device and the camera is switched off as soon as this screen closes.
 */
export default function Camera({
  lang,
  onPhoto,
  onClose,
  onTasks,
}: {
  lang: Lang;
  onPhoto: (photo: Blob) => void;
  onClose: () => void;
  /** Opens "My tasks"; without it (nothing saved yet) there is no button. */
  onTasks?: () => void;
}) {
  const t = (k: Key) => tr(lang, k);
  const [state, setState] = useState<State>("opening");
  // Goes up to open the camera again, when the child comes back to the app.
  const [attempt, setAttempt] = useState(0);
  const [canFlash, setCanFlash] = useState(false);
  const [flash, setFlash] = useState(false);
  const [touch, setTouch] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const track = useRef<MediaStreamTrack | null>(null);
  const gallery = useRef<HTMLInputElement>(null);
  const phoneCamera = useRef<HTMLInputElement>(null);
  const taken = useRef(false);

  useBackSteps(3, 1, onClose);

  useEffect(() => {
    setTouch(window.matchMedia("(pointer: coarse)").matches);
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);

  const stop = useCallback(() => {
    track.current?.stop();
    track.current = null;
    if (video.current) video.current.srcObject = null;
  }, []);

  useEffect(() => {
    let left = false;
    setState("opening");
    setCanFlash(false);
    setFlash(false);
    navigator.mediaDevices
      // Sharp enough for small print, and not too heavy for a simple phone.
      .getUserMedia({ audio: false, video: { facingMode: { ideal: "environment" }, width: { ideal: 2560 }, height: { ideal: 1440 } } })
      .then((stream) => {
        const [camera] = stream.getVideoTracks();
        // Closed while the browser was asking for permission.
        if (left || !video.current) return camera.stop();
        track.current = camera;
        camera.addEventListener("ended", () => track.current === camera && setState("failed"));
        video.current.srcObject = stream;
        video.current.play().catch(() => undefined);
        setCanFlash(Boolean((camera.getCapabilities?.() as Torch | undefined)?.torch));
      })
      .catch((e: unknown) => {
        if (!left) setState(e instanceof DOMException && e.name === "NotAllowedError" ? "denied" : "failed");
      });
    return () => {
      left = true;
      stop();
    };
  }, [attempt, stop]);

  // Another app or the gallery is open over this one: the camera is off until the child returns.
  useEffect(() => {
    const onChange = () => {
      if (document.hidden) stop();
      else setAttempt((n) => n + 1);
    };
    document.addEventListener("visibilitychange", onChange);
    return () => document.removeEventListener("visibilitychange", onChange);
  }, [stop]);

  async function toggleFlash() {
    const on = !flash;
    try {
      await track.current?.applyConstraints({ advanced: [{ torch: on } as MediaTrackConstraintSet] });
      setFlash(on);
    } catch {
      // The phone promised a flash but has none for the browser.
      setCanFlash(false);
    }
  }

  function shoot() {
    const v = video.current;
    if (!v || !frame.current || !v.videoWidth || taken.current) return;
    const view = v.getBoundingClientRect();
    const box = frame.current.getBoundingClientRect();
    const crop = frameCrop(
      { width: v.videoWidth, height: v.videoHeight },
      view,
      { x: box.x - view.x, y: box.y - view.y, width: box.width, height: box.height },
    );
    const canvas = document.createElement("canvas");
    canvas.width = crop.width;
    canvas.height = crop.height;
    canvas.getContext("2d")?.drawImage(v, crop.x, crop.y, crop.width, crop.height, 0, 0, crop.width, crop.height);
    taken.current = true;
    v.pause();
    canvas.toBlob(
      (photo) => {
        if (photo) return onPhoto(photo);
        taken.current = false;
        setState("failed");
      },
      "image/jpeg",
      0.92,
    );
  }

  const off = state === "denied" || state === "failed";

  return createPortal(
    // Escape closes the window itself; then the app goes one step back.
    <dialog ref={dialog} className={`camera${off ? " off" : ""}`} aria-label={t("photoShort")} onClose={goBack}>
      <video ref={video} className="camera-view" playsInline muted autoPlay onPlaying={() => setState("live")} />

      <header className="camera-top">
        <button className="camera-btn" onClick={goBack} aria-label={t("camClose")}>
          <Icon name="times" size={26} />
        </button>
        {onTasks && (
          <button className="camera-tasks" onClick={onTasks}>
            {t("myTasks")}
          </button>
        )}
        {canFlash && (
          <button className={`camera-btn${flash ? " on" : ""}`} onClick={toggleFlash} aria-label={t("camFlash")} aria-pressed={flash}>
            <Icon name="flash" size={26} />
          </button>
        )}
      </header>

      {off ? (
        <div className="camera-off">
          <div className="card stack" role="alert">
            <span className="camera-off-icon" aria-hidden>
              <Icon name="photo" size={38} />
            </span>
            <h2>{t(state === "denied" ? "camDenied" : "camFailed")}</h2>
            <p className="muted">{t(state === "denied" ? "camDeniedMore" : "camFailedMore")}</p>
            <button className="btn btn-violet" onClick={() => gallery.current?.click()}>
              <Icon name="image" /> {t(touch ? "fromGallery" : "chooseFile")}
            </button>
            {touch && (
              <button className="btn btn-outline" onClick={() => phoneCamera.current?.click()}>
                <Icon name="photo" /> {t("camPhone")}
              </button>
            )}
          </div>
        </div>
      ) : (
        <>
          <p className="camera-hint" role="status">
            {t(state === "live" ? "camHint" : "camOpening")}
          </p>
          <div className="camera-space">
            <div ref={frame} className="camera-frame" aria-hidden>
              <i />
              <i />
              <i />
              <i />
            </div>
          </div>
          <footer className="camera-bar">
            <button className="camera-btn big" onClick={() => gallery.current?.click()} aria-label={t(touch ? "fromGallery" : "chooseFile")}>
              <Icon name="image" size={28} />
            </button>
            <button className="shutter" onClick={shoot} disabled={state !== "live"} aria-label={t("takePhoto")} />
          </footer>
        </>
      )}

      {[gallery, phoneCamera].map((ref) => (
        <input
          key={ref === gallery ? "gallery" : "camera"}
          ref={ref}
          className="file-hidden"
          type="file"
          accept="image/*"
          capture={ref === phoneCamera ? "environment" : undefined}
          tabIndex={-1}
          aria-hidden
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onPhoto(file);
          }}
        />
      ))}
    </dialog>,
    document.body,
  );
}
