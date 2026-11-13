"use client";

import {
  useEffect,
  useId,
  useReducer,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import type { EmulatorJSInstance } from "@/lib/emulatorjs";
import {
  formatKeyName,
  getGameplayControls,
  remapPlayerOneControl,
  resetPlayerOneControls,
} from "@/lib/controls";
import type { SystemDefinition } from "@/lib/systems";

export type ControlsOverlayProps = {
  instance: EmulatorJSInstance | null;
  system: SystemDefinition;
  open: boolean;
  onClose: () => void;
};

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

function getFocusableElements(panel: HTMLElement): HTMLElement[] {
  return Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (element) =>
      element.tabIndex >= 0 && element.getAttribute("aria-hidden") !== "true",
  );
}

type ControlsDialogProps = Omit<ControlsOverlayProps, "open">;

function ControlsDialog({ instance, system, onClose }: ControlsDialogProps) {
  const titleId = useId();
  const descriptionId = useId();
  const statusId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const [listening, setListening] = useState<number | null>(null);
  const [notice, setNotice] = useState(
    "Select a control, then press one key. Modified shortcuts are not supported.",
  );
  const [, refreshBindings] = useReducer((revision: number) => revision + 1, 0);
  const mappings = getGameplayControls(system.controlScheme);
  const controlsAvailable = Boolean(instance?.controls?.[0]);

  useEffect(() => {
    const previouslyFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    closeButtonRef.current?.focus({ preventScroll: true });

    return () => {
      if (previouslyFocused?.isConnected) {
        previouslyFocused.focus({ preventScroll: true });
      }
    };
  }, []);

  useEffect(() => {
    if (listening === null) return;

    const captureKey = (event: KeyboardEvent) => {
      // EmulatorJS listens for gameplay keys on its player. Capture at the
      // document boundary so this key only edits the selected mapping.
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();

      if (event.key === "Escape" || event.key === "Esc") {
        setListening(null);
        setNotice("Remapping cancelled.");
        return;
      }
      if (event.repeat || event.isComposing) return;
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
        setNotice(
          "Modified shortcuts are not supported. Press a single key or Escape to cancel.",
        );
        return;
      }

      const keyCode = event.keyCode;
      if (!Number.isInteger(keyCode) || keyCode <= 0 || keyCode === 229) {
        setNotice("That key cannot be mapped. Press another key or Escape to cancel.");
        return;
      }

      const mapping = mappings.find((candidate) => candidate.id === listening);
      if (!mapping) {
        setListening(null);
        return;
      }

      if (remapPlayerOneControl(instance, mapping.id, keyCode)) {
        setListening(null);
        refreshBindings();
        setNotice(`${mapping.label} mapped to ${formatKeyName(keyCode)}.`);
      } else {
        setListening(null);
        setNotice("Controls are not available yet. Start the emulator and try again.");
      }
    };

    document.addEventListener("keydown", captureKey, true);
    return () => document.removeEventListener("keydown", captureKey, true);
  }, [instance, listening, mappings]);

  const handleDialogKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      onClose();
      return;
    }
    if (event.key !== "Tab") return;

    const panel = panelRef.current;
    if (!panel) return;
    const focusable = getFocusableElements(panel);
    if (focusable.length === 0) {
      event.preventDefault();
      panel.focus();
      return;
    }

    const first = focusable[0]!;
    const last = focusable[focusable.length - 1]!;
    const active = document.activeElement;
    const focusIsOutside = !panel.contains(active);

    if (event.shiftKey && (active === first || focusIsOutside)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (active === last || focusIsOutside)) {
      event.preventDefault();
      first.focus();
    }
  };

  const beginRemapping = (buttonId: number, label: string) => {
    setListening(buttonId);
    setNotice(`Press a key for ${label}. Escape cancels remapping.`);
  };

  const resetDefaults = () => {
    setListening(null);
    if (resetPlayerOneControls(instance)) {
      refreshBindings();
      setNotice("Player 1 controls restored to their defaults.");
    } else {
      setNotice("Controls are not available yet. Start the emulator and try again.");
    }
  };

  return (
    <div className="pixel-dialog__backdrop">
      <div
        ref={panelRef}
        className="pixel-dialog__panel controls-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        tabIndex={-1}
        onKeyDown={handleDialogKeyDown}
      >
        <div className="pixel-dialog__header">
          <div>
            <span className="section-index">{system.shortName} / INPUT 01</span>
            <h2 id={titleId} className="pixel-font">PLAYER 1 CONTROLS</h2>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            className="pixel-button pixel-button--small pixel-button--secondary"
            onClick={onClose}
          >
            CLOSE
          </button>
        </div>

        <p id={descriptionId} className="controls-help">
          Keyboard mappings for {system.name}. Select a control, then press one key.
          Escape cancels a remap; otherwise it closes this dialog.
        </p>

        {controlsAvailable ? (
          <ul className="control-list">
            {mappings.map((mapping) => {
              const isListening = listening === mapping.id;
              const keyName = formatKeyName(
                instance?.controls?.[0]?.[mapping.id]?.value,
              );
              return (
                <li className="control-row" key={mapping.id}>
                  <span>{mapping.label}</span>
                  <button
                    type="button"
                    className="pixel-button control-key"
                    data-control-id={mapping.id}
                    aria-label={
                      isListening
                        ? `Listening for a new key for ${mapping.label}. Escape cancels.`
                        : `Remap ${mapping.label}, currently ${keyName}`
                    }
                    aria-pressed={isListening}
                    onClick={() => beginRemapping(mapping.id, mapping.label)}
                  >
                    {isListening ? "Press a key" : keyName}
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="controls-help" role="status">Controls become available when the emulator starts.</p>
        )}

        <p id={statusId} className="controls-status" role="status" aria-live="polite">
          {notice}
        </p>

        <div className="controls-footer">
          <span className="section-index">PLAYER 1 / KEYBOARD</span>
          <button
            type="button"
            className="pixel-button pixel-button--small pixel-button--secondary"
            disabled={!instance?.controls || !instance.defaultControllers?.[0]}
            onClick={resetDefaults}
          >
            RESET DEFAULTS
          </button>
        </div>
      </div>
    </div>
  );
}

export function ControlsOverlay({ open, ...props }: ControlsOverlayProps) {
  if (!open) return null;
  return <ControlsDialog key={props.system.controlScheme} {...props} />;
}
