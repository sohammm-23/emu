"use client";

import { useState, type KeyboardEvent, type PointerEvent } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from "pixelarticons/react";
import type { EmulatorJSInstance } from "@/lib/emulatorjs";
import { formatKeyName, getGameplayControls } from "@/lib/controls";
import { getPocketActions, type PocketCategory, type PocketCustomization } from "@/lib/pocket";
import type { SystemDefinition } from "@/lib/systems";

type PocketControlsProps = {
  system: SystemDefinition;
  customization: PocketCustomization;
  instance?: EmulatorJSInstance | null;
  preview?: boolean;
  onPartSelect?: (category: PocketCategory) => void;
  onInput?: (buttonId: number, value: 0 | 1) => void;
};

type PocketButtonProps = {
  id: number;
  label: string;
  className: string;
  keyName: string;
  children: React.ReactNode;
  active: boolean;
  disabled: boolean;
  onPress: (id: number, event: PointerEvent<HTMLButtonElement>) => void;
  onRelease: (id: number) => void;
  onKeyPress: (id: number, event: KeyboardEvent<HTMLButtonElement>) => void;
  onPreview?: () => void;
  useContentLabel?: boolean;
};

function PocketButton({
  id,
  label,
  className,
  keyName,
  children,
  active,
  disabled,
  onPress,
  onRelease,
  onKeyPress,
  onPreview,
  useContentLabel = true,
}: PocketButtonProps) {
  return (
    <button
      type="button"
      className={`${className}${active ? " is-active" : ""}`}
      aria-label={useContentLabel ? undefined : `${label} ${keyName}`}
      aria-pressed={active}
      title={`${label} · ${keyName}`}
      disabled={disabled}
      onPointerDown={(event) => onPress(id, event)}
      onPointerUp={() => onRelease(id)}
      onPointerCancel={() => onRelease(id)}
      onLostPointerCapture={() => onRelease(id)}
      onKeyDown={(event) => onKeyPress(id, event)}
      onKeyUp={() => onRelease(id)}
      onBlur={() => onRelease(id)}
      onClick={onPreview}
    >
      {children}
    </button>
  );
}

export function PocketControls({
  system,
  customization,
  instance,
  preview = false,
  onPartSelect,
  onInput,
}: PocketControlsProps) {
  const [active, setActive] = useState<ReadonlySet<number>>(new Set());
  const mappings = getGameplayControls(system.controlScheme);
  const actions = getPocketActions(system);
  const controlsAvailable = Boolean(onInput || instance?.gameManager?.simulateInput);
  const keyFor = (id: number) => formatKeyName(instance?.controls?.[0]?.[id]?.value);
  const sendInput = (id: number, value: 0 | 1) => {
    if (onInput) onInput(id, value);
    else instance?.gameManager?.simulateInput?.(0, id, value);
  };

  const mark = (id: number, pressed: boolean) => {
    setActive((current) => {
      const next = new Set(current);
      if (pressed) next.add(id);
      else next.delete(id);
      return next;
    });
  };

  const press = (id: number, event: PointerEvent<HTMLButtonElement>) => {
    if (preview || !controlsAvailable) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    sendInput(id, 1);
    mark(id, true);
  };

  const release = (id: number) => {
    if (preview) return;
    sendInput(id, 0);
    mark(id, false);
  };

  const keyPress = (id: number, event: KeyboardEvent<HTMLButtonElement>) => {
    if (preview || !controlsAvailable || (event.key !== " " && event.key !== "Enter")) return;
    event.preventDefault();
    if (!event.repeat) {
      sendInput(id, 1);
      mark(id, true);
    }
  };

  const buttonProps = (id: number, label: string, className: string, useContentLabel = true) => ({
    id,
    label,
    className,
    keyName: keyFor(id),
    active: active.has(id),
    disabled: !preview && !controlsAvailable,
    onPress: press,
    onRelease: release,
    onKeyPress: keyPress,
    onPreview: preview ? () => onPartSelect?.("controls") : undefined,
    useContentLabel,
  });

  const directions = [
    { id: 4, label: "D-pad up", className: "pocket-dpad__up", icon: ArrowUp },
    { id: 5, label: "D-pad down", className: "pocket-dpad__down", icon: ArrowDown },
    { id: 6, label: "D-pad left", className: "pocket-dpad__left", icon: ArrowLeft },
    { id: 7, label: "D-pad right", className: "pocket-dpad__right", icon: ArrowRight },
  ];

  return (
    <div className={`pocket-controls${preview ? " pocket-controls--preview" : ""}`} data-button-skin={customization.buttonSkin}>
      <div className="pocket-shoulders">
        {[10, 11].flatMap((id) => {
          const mapping = mappings.find((candidate) => candidate.id === id);
          return mapping ? (
            <PocketButton key={id} {...buttonProps(id, `${mapping.label} shoulder`, "pocket-shoulder")}>
              {mapping.label}
            </PocketButton>
          ) : [];
        })}
      </div>
      <div className="pocket-controls__main">
        <div className="pocket-dpad" aria-label="D-pad">
          {directions.map(({ id, label, className, icon: Icon }) => (
            <PocketButton key={id} {...buttonProps(id, label, `pocket-dpad__button ${className}`, false)}>
              <Icon width={18} height={18} aria-hidden="true" />
            </PocketButton>
          ))}
          <span className="pocket-dpad__center" aria-hidden="true" />
        </div>

        <div className="pocket-system-buttons">
          {mappings.some((mapping) => mapping.id === 2) && (
            <PocketButton {...buttonProps(2, system.controlScheme === "arcade" ? "Insert coin" : "Select", "pocket-system-button")}>
              <span>SELECT</span><small>{keyFor(2)}</small>
            </PocketButton>
          )}
          <PocketButton {...buttonProps(3, "Start", "pocket-system-button")}>
            <span>START</span><small>{keyFor(3)}</small>
          </PocketButton>
        </div>

        <div className={`pocket-actions${actions.length > 2 ? " pocket-actions--extended" : ""}`}>
          {actions.map((action) => (
            <PocketButton key={action.id} {...buttonProps(action.id, action.controlLabel, `pocket-action pocket-action--${action.label.toLowerCase()}`)}>
              {action.label}
            </PocketButton>
          ))}
        </div>
      </div>
    </div>
  );
}
