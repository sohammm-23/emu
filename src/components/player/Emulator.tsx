"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  ensureEmulatorJSCss,
  loadEmulatorJS,
  resumeAudio,
  type EmulatorJSInstance,
} from "@/lib/emulatorjs";
import { loadSram, saveSram } from "@/lib/save-store";
import type { SystemDefinition } from "@/lib/systems";

export type EmulatorStatus = "loading" | "ready" | "running" | "error";

type EmulatorProps = {
  system: SystemDefinition;
  rom: Blob;
  /** Stable key used for engine saves; must be unique per game. */
  engineKey: string;
  /** Accessible title for the host element. */
  title: string;
  /** Muted, chrome-less, non-interactive home-page demo. */
  attractMode?: boolean;
  onStatus?: (status: EmulatorStatus, detail?: string) => void;
  onInstance?: (instance: EmulatorJSInstance | null) => void;
  onAudioState?: (state: string | undefined) => void;
  onSavePath?: (path: string) => void;
};

export function Emulator({
  system,
  rom,
  engineKey,
  title,
  attractMode = false,
  onStatus,
  onInstance,
  onAudioState,
  onSavePath,
}: EmulatorProps) {
  const rawId = useId();
  const playerId = `ejs-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const hostRef = useRef<HTMLDivElement>(null);
  const callbacksRef = useRef({ onStatus, onInstance, onAudioState, onSavePath });
  const [status, setStatus] = useState<EmulatorStatus>("loading");
  const [detail, setDetail] = useState<string | undefined>();

  useEffect(() => {
    callbacksRef.current = { onStatus, onInstance, onAudioState, onSavePath };
  }, [onStatus, onInstance, onAudioState, onSavePath]);

  useEffect(() => {
    let cancelled = false;
    let instance: EmulatorJSInstance | undefined;
    let blobUrl: string | undefined;
    let pollTimer: ReturnType<typeof setInterval> | undefined;
    let timeoutTimer: ReturnType<typeof setTimeout> | undefined;
    let flushTimer: ReturnType<typeof setInterval> | undefined;
    let detachFlush: (() => void) | undefined;
    let touchTimer: ReturnType<typeof setTimeout> | undefined;

    const report = (next: EmulatorStatus, message?: string) => {
      if (cancelled) return;
      setStatus(next);
      setDetail(message);
      callbacksRef.current.onStatus?.(next, message);
    };

    const fail = (message: string) => {
      report("error", message);
      if (pollTimer) clearInterval(pollTimer);
      if (timeoutTimer) clearTimeout(timeoutTimer);
    };

    if (system.threads && typeof SharedArrayBuffer !== "function") {
      fail(
        "This core needs SharedArrayBuffer. Serve the site with COOP/COEP headers, then reload.",
      );
      return;
    }

    report("loading");
    ensureEmulatorJSCss();

    const unlockAudio = () => {
      if (!instance || attractMode) return;
      void resumeAudio(instance).then((state) => {
        callbacksRef.current.onAudioState?.(state);
      });
    };

    const host = hostRef.current;
    if (!attractMode) {
      host?.addEventListener("pointerdown", unlockAudio, { once: true });
      host?.addEventListener("keydown", unlockAudio, { once: true });
    }

    loadEmulatorJS()
      .then(async () => {
        if (cancelled) return;
        const Constructor = window.EmulatorJS;
        if (!Constructor) throw new Error("EmulatorJS is not available.");

        const savedSram = attractMode
          ? undefined
          : await loadSram(engineKey).catch(() => undefined);
        if (cancelled) return;

        blobUrl = URL.createObjectURL(rom);
        const config = {
          gameUrl: blobUrl,
          gameName: engineKey,
          system: system.engineSystem,
          controlScheme: system.controlScheme,
          dataPath: "/emulatorjs/",
          threads: system.threads === true,
          startOnLoad: true,
          disableDatabases: attractMode,
          disableLocalStorage: attractMode,
          noAutoFocus: attractMode,
          color: "#9bbc0f",
          backgroundColor: "#171713",
          volume: attractMode ? 0 : 0.5,
          buttonOpts: attractMode
            ? {
                playPause: false,
                restart: false,
                mute: false,
                settings: false,
                fullscreen: false,
                saveState: false,
                loadState: false,
                saveSavFiles: false,
                loadSavFiles: false,
                gamepad: false,
                cheat: false,
                cacheManager: false,
                exitEmulation: false,
                netplay: false,
                diskButton: false,
                volumeSlider: false,
                screenshot: false,
                screenRecord: false,
                quickSave: false,
                quickLoad: false,
              }
            : undefined,
          defaultOptions: {
            "save-state-location": "browser",
            "save-save-interval": "30",
            ...(attractMode
              ? { "virtual-gamepad": "disabled" }
              : typeof navigator !== "undefined" && navigator.maxTouchPoints > 0
                ? { "virtual-gamepad": "enabled" }
                : {}),
            ...system.defaultOptions,
          },
        };

        instance = new Constructor(`#${playerId}`, config);

        // The engine emits this after it has mounted `/data/saves` and before
        // it boots the ROM. Attract mode never reads or writes player saves.
        instance.on("saveDatabaseLoaded", (fsArg) => {
          if (attractMode || !savedSram) return;
          const savePath = instance?.gameManager?.getSaveFilePath?.();
          if (!savePath) return;
          try {
            const fs = fsArg as {
              mkdirTree?: (path: string) => void;
              writeFile: (path: string, data: Uint8Array) => void;
            };
            const slash = savePath.lastIndexOf("/");
            if (slash > 0) fs.mkdirTree?.(savePath.slice(0, slash));
            fs.writeFile(savePath, savedSram);
            instance?.gameManager?.loadSaveFiles?.();
          } catch {
            // Best effort; the engine can still start with a fresh save.
          }
        });

        instance.on("saveSaveFiles", (data) => {
          if (!attractMode && data instanceof Uint8Array) void saveSram(engineKey, data);
        });

        instance.on("ready", () => {
          if (!cancelled) report("ready");
        });

        instance.on("start", () => {
          if (cancelled) return;
          report("running");
          if (attractMode) {
            instance?.setVolume?.(0);
            instance?.toggleVirtualGamepad?.(false);
            instance?.elements?.parent
              .querySelectorAll(".ejs_popup_container, .ejs_menu_bar, .ejs_context_menu")
              .forEach((element) => element.remove());
          } else {
            if (typeof navigator !== "undefined" && navigator.maxTouchPoints > 0) {
              instance?.toggleVirtualGamepad?.(true);
              // The engine's first resize can schedule a 250ms hide of the
              // virtual gamepad. Re-assert touch controls after that window.
              touchTimer = setTimeout(() => {
                if (!cancelled) instance?.toggleVirtualGamepad?.(true);
              }, 400);
            }
            const savePath = instance?.gameManager?.getSaveFilePath?.();
            if (savePath) callbacksRef.current.onSavePath?.(savePath);
            void resumeAudio(instance!).then((state) => {
              callbacksRef.current.onAudioState?.(state);
            });
          }
        });

        instance.on("exit", () => {
          if (!cancelled) report("ready", "Emulation stopped.");
        });

        callbacksRef.current.onInstance?.(instance);

        const flushSave = () => {
          if (attractMode) return;
          try {
            instance?.gameManager?.saveSaveFiles?.();
          } catch {
            // The core may not be ready yet.
          }
        };
        if (!attractMode) {
          flushTimer = setInterval(flushSave, 5_000);
          const onPageHide = () => flushSave();
          const onVisibility = () => {
            if (document.visibilityState === "hidden") flushSave();
          };
          window.addEventListener("pagehide", onPageHide);
          document.addEventListener("visibilitychange", onVisibility);
          detachFlush = () => {
            window.removeEventListener("pagehide", onPageHide);
            document.removeEventListener("visibilitychange", onVisibility);
          };
        }

        if (process.env.NODE_ENV === "development" && !attractMode) {
          (window as unknown as { __emu?: EmulatorJSInstance }).__emu = instance;
        }

        pollTimer = setInterval(() => {
          if (cancelled || !instance) return;
          if (instance.failedToStart) {
            fail(
              "The core could not start this file. Check that the ROM matches the selected system.",
            );
          } else if (instance.started) {
            if (pollTimer) clearInterval(pollTimer);
            if (timeoutTimer) clearTimeout(timeoutTimer);
            report("running");
          }
        }, 250);

        timeoutTimer = setTimeout(() => {
          if (!cancelled && !instance?.started) {
            fail(
              "The core is taking too long to start. Heavy systems may need a desktop-class device.",
            );
          }
        }, 60_000);
      })
      .catch((error: unknown) => {
        const message =
          error instanceof Error ? error.message : "Could not start the emulator.";
        fail(message);
      });

    return () => {
      cancelled = true;
      if (pollTimer) clearInterval(pollTimer);
      if (timeoutTimer) clearTimeout(timeoutTimer);
      if (flushTimer) clearInterval(flushTimer);
      if (touchTimer) clearTimeout(touchTimer);
      detachFlush?.();
      host?.removeEventListener("pointerdown", unlockAudio);
      host?.removeEventListener("keydown", unlockAudio);
      if (instance) {
        try {
          if (!attractMode) instance.gameManager?.saveSaveFiles?.();
          instance.callEvent("exit");
        } catch {
          // The engine may already be torn down.
        }
        callbacksRef.current.onInstance?.(null);
      }
      if (process.env.NODE_ENV === "development" && !attractMode) {
        delete (window as unknown as { __emu?: EmulatorJSInstance }).__emu;
      }
      if (blobUrl) URL.revokeObjectURL(blobUrl);
    };
  }, [system, rom, engineKey, playerId, attractMode]);

  return (
    <div className={`emulator-frame${attractMode ? " attract-mode" : ""}`}>
      <div
        id={playerId}
        ref={hostRef}
        aria-label={title}
        role={attractMode ? "img" : "group"}
        className={
          system.dualScreen
            ? "emulator-host emulator-host--ds"
            : "emulator-host emulator-host--standard"
        }
      />
      {status !== "running" && (
        <div className="emulator-status">
          <div>
            <div className="pixel-loader" aria-hidden="true"><i /><i /><i /><i /></div>
            <p className="pixel-font">
              {status === "error"
                ? "COULD NOT START"
                : status === "ready"
                  ? "STARTING CORE"
                  : "NOW LOADING"}
            </p>
            {detail && <p className="emulator-status__detail">{detail}</p>}
          </div>
        </div>
      )}
    </div>
  );
}
