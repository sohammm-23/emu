"use client";

import Image from "next/image";
import { useEffect, useReducer, useState } from "react";
import { Check, Close, Shuffle } from "pixelarticons/react";
import { PixelDialog } from "@/components/ui/PixelDialog";
import type { EmulatorJSInstance } from "@/lib/emulatorjs";
import {
  formatKeyName,
  getGameplayControls,
  remapPlayerOneControl,
  resetPlayerOneControls,
} from "@/lib/controls";
import {
  POCKET_BUTTON_AREAS,
  POCKET_BUTTON_SHAPES,
  POCKET_BUTTON_SKINS,
  POCKET_DECALS,
  POCKET_SCREEN_FILTERS,
  POCKET_SKINS,
  type PocketButtonArea,
  type PocketButtonShape,
  type PocketButtonSkinId,
  type PocketCategory,
  type PocketCustomization,
  type PocketDecalId,
  type PocketScreenFilter,
  type PocketSkinId,
} from "@/lib/pocket";
import type { SystemDefinition } from "@/lib/systems";
import { PlayerShell } from "./PlayerShell";

type PocketCustomizerProps = {
  instance: EmulatorJSInstance | null;
  system: SystemDefinition;
  open: boolean;
  onClose: () => void;
  customization: PocketCustomization;
  update: (patch: Partial<PocketCustomization>) => void;
  reset: () => void;
  shuffle: () => void;
  previewImage?: string;
  initialCategory?: PocketCategory;
};

const CATEGORIES: Array<{ id: PocketCategory; label: string; detail: string }> = [
  { id: "shell", label: "Shell", detail: "Casing color" },
  { id: "decal", label: "Decals", detail: "Shell stickers" },
  { id: "buttons", label: "Buttons", detail: "Button color" },
  { id: "shape", label: "Shape", detail: "Button shape" },
  { id: "area", label: "Area", detail: "Button sizing" },
  { id: "screen", label: "Screen", detail: "LCD filter" },
  { id: "controls", label: "Controls", detail: "Keyboard map" },
];

export function PocketCustomizer(props: PocketCustomizerProps) {
  if (!props.open) return null;
  return <PocketCustomizerDialog key={props.system.controlScheme} {...props} />;
}

function PocketCustomizerDialog({
  instance,
  system,
  onClose,
  customization,
  update,
  reset,
  shuffle,
  previewImage,
  initialCategory = "shell",
}: Omit<PocketCustomizerProps, "open">) {
  const [category, setCategory] = useState<PocketCategory>(initialCategory);
  const [listening, setListening] = useState<number | null>(null);
  const [notice, setNotice] = useState("Select a part to customize your handheld.");
  const [, refreshBindings] = useReducer((revision: number) => revision + 1, 0);
  const mappings = getGameplayControls(system.controlScheme);

  useEffect(() => {
    if (listening === null) return;
    const capture = (event: KeyboardEvent) => {
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      if (event.key === "Escape" || event.key === "Esc") {
        setListening(null);
        setNotice("Key capture cancelled.");
        return;
      }
      if (event.repeat || event.isComposing) return;
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
        setNotice("Use one unmodified key, or Escape to cancel.");
        return;
      }
      const keyCode = event.keyCode;
      if (!Number.isInteger(keyCode) || keyCode <= 0 || keyCode === 229) {
        setNotice("That key cannot be mapped. Try another key.");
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
        setNotice(`${mapping.label} is now ${formatKeyName(keyCode)}.`);
      } else {
        setListening(null);
        setNotice("Start the game before remapping controls.");
      }
    };
    document.addEventListener("keydown", capture, true);
    return () => document.removeEventListener("keydown", capture, true);
  }, [instance, listening, mappings]);

  const selectCategory = (next: PocketCategory) => {
    setListening(null);
    setCategory(next);
  };

  return (
    <PixelDialog title="CUSTOMIZE HANDHELD" className="pocket-customizer-dialog" onClose={onClose}>
      <div className="pocket-editor">
        <nav className="pocket-editor__categories" aria-label="Handheld parts">
          {CATEGORIES.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={category === item.id}
              onClick={() => selectCategory(item.id)}
            >
              <strong>{item.label}</strong>
              <span>{item.detail}</span>
            </button>
          ))}
        </nav>

        <div className="pocket-editor__preview">
          <PlayerShell
            system={system}
            customization={customization}
            instance={instance}
            crt={false}
            aspect="contain"
            preview
            onPartSelect={selectCategory}
          >
            <div className="pocket-editor__screen">
              {previewImage ? (
                <Image src={previewImage} alt={`${system.name} game preview`} width={640} height={400} />
              ) : (
                <span>EMU<small>POCKET / {system.shortName}</small></span>
              )}
            </div>
          </PlayerShell>
          <p>Click the shell, screen, or a button to edit that part.</p>
        </div>

        <section className="pocket-editor__options" aria-label={`${category} options`}>
          <div className="pocket-editor__options-heading">
            <p className="section-index">PART / {category.toUpperCase()}</p>
            {category === "controls" && (
              <button
                type="button"
                onClick={() => {
                  if (resetPlayerOneControls(instance)) {
                    refreshBindings();
                    setNotice("Keyboard controls restored to defaults.");
                  }
                }}
              >
                Reset keys
              </button>
            )}
          </div>

          {category === "shell" && (
            <div className="pocket-option-grid">
              {POCKET_SKINS.map((skin) => (
                <button
                  key={skin.id}
                  type="button"
                  className="pocket-option"
                  aria-pressed={customization.skin === skin.id}
                  onClick={() => {
                    update({ skin: skin.id as PocketSkinId });
                    setNotice(`${skin.name} shell selected.`);
                  }}
                >
                  <span className="pocket-swatch" style={{ background: skin.body, borderColor: skin.edge }} />
                  <span>{skin.name}</span>
                  {customization.skin === skin.id && <Check width={16} height={16} aria-hidden="true" />}
                </button>
              ))}
            </div>
          )}

          {category === "shell" && customization.skin === "custom" && (
            <label className="pocket-color-field pocket-color-field--editor">
              <span>Custom shell color</span>
              <input
                type="color"
                value={customization.customColor}
                onChange={(event) => update({ customColor: event.target.value })}
              />
            </label>
          )}

          {category === "decal" && (
            <div className="pocket-option-grid">
              {POCKET_DECALS.map((decal) => (
                <button
                  key={decal.id}
                  type="button"
                  className="pocket-option"
                  data-decal-preview={decal.id}
                  aria-pressed={customization.decal === decal.id}
                  onClick={() => {
                    update({ decal: decal.id as PocketDecalId });
                    setNotice(`${decal.name} decal selected.`);
                  }}
                >
                  <span>{decal.name}</span>
                  {customization.decal === decal.id && <Check width={16} height={16} aria-hidden="true" />}
                </button>
              ))}
            </div>
          )}

          {category === "shape" && (
            <div className="pocket-option-grid">
              {POCKET_BUTTON_SHAPES.map((shape) => (
                <button
                  key={shape.id}
                  type="button"
                  className="pocket-option"
                  aria-pressed={customization.buttonShape === shape.id}
                  onClick={() => {
                    update({ buttonShape: shape.id as PocketButtonShape });
                    setNotice(`${shape.name} buttons selected.`);
                  }}
                >
                  <span>{shape.name}</span>
                  {customization.buttonShape === shape.id && <Check width={16} height={16} aria-hidden="true" />}
                </button>
              ))}
            </div>
          )}

          {category === "area" && (
            <div className="pocket-option-grid">
              {POCKET_BUTTON_AREAS.map((area) => (
                <button
                  key={area.id}
                  type="button"
                  className="pocket-option"
                  aria-pressed={customization.buttonArea === area.id}
                  onClick={() => {
                    update({ buttonArea: area.id as PocketButtonArea });
                    setNotice(`${area.name} button area selected.`);
                  }}
                >
                  <span>{area.name}</span>
                  {customization.buttonArea === area.id && <Check width={16} height={16} aria-hidden="true" />}
                </button>
              ))}
            </div>
          )}

          {category === "buttons" && (
            <div className="pocket-option-grid">
              {POCKET_BUTTON_SKINS.map((skin) => (
                <button
                  key={skin.id}
                  type="button"
                  className="pocket-option"
                  aria-pressed={customization.buttonSkin === skin.id}
                  onClick={() => {
                    update({ buttonSkin: skin.id as PocketButtonSkinId });
                    setNotice(`${skin.name} buttons selected.`);
                  }}
                >
                  <span className="pocket-swatch pocket-swatch--round" style={{ background: skin.button, color: skin.ink }}>A</span>
                  <span>{skin.name}</span>
                  {customization.buttonSkin === skin.id && <Check width={16} height={16} aria-hidden="true" />}
                </button>
              ))}
            </div>
          )}

          {category === "screen" && (
            <div className="pocket-option-grid">
              {POCKET_SCREEN_FILTERS.map((filter) => (
                <button
                  key={filter.id}
                  type="button"
                  className={`pocket-option pocket-option--screen pocket-option--${filter.id}`}
                  aria-pressed={customization.screenFilter === filter.id}
                  onClick={() => {
                    update({ screenFilter: filter.id as PocketScreenFilter });
                    setNotice(`${filter.name} screen selected.`);
                  }}
                >
                  <span className="pocket-screen-sample" aria-hidden="true" />
                  <span>{filter.name}</span>
                  {customization.screenFilter === filter.id && <Check width={16} height={16} aria-hidden="true" />}
                </button>
              ))}
            </div>
          )}

          {category === "controls" && (
            <div className="pocket-key-list">
              {mappings.map((mapping) => {
                const keyName = formatKeyName(instance?.controls?.[0]?.[mapping.id]?.value);
                const isListening = listening === mapping.id;
                return (
                  <button
                    key={mapping.id}
                    type="button"
                    disabled={!instance?.controls?.[0]}
                    aria-pressed={isListening}
                    aria-label={isListening ? `Listening for ${mapping.label}` : `Remap ${mapping.label}, currently ${keyName}`}
                    onClick={() => {
                      setListening(mapping.id);
                      setNotice(`Press a key for ${mapping.label}. Escape cancels.`);
                    }}
                  >
                    <span>{mapping.label}</span>
                    <strong>{isListening ? "PRESS KEY" : keyName}</strong>
                  </button>
                );
              })}
              {!instance?.controls?.[0] && <p>Start the game to remap keyboard controls.</p>}
            </div>
          )}
        </section>
      </div>

      <div className="pocket-editor__bottom">
        <div className="pocket-presets" aria-label="Shell presets">
          {POCKET_SKINS.map((skin) => (
            <button
              key={skin.id}
              type="button"
              aria-label={`Use ${skin.name} preset`}
              title={skin.name}
              style={{ background: skin.id === "custom" ? customization.customColor : skin.body, borderColor: skin.edge }}
              onClick={() => update({ skin: skin.id as PocketSkinId })}
            />
          ))}
        </div>
        <div className="pocket-editor__actions">
          <button type="button" className="pixel-button pixel-button--secondary" onClick={() => {
            shuffle();
            setNotice("Appearance shuffled. Keyboard controls are unchanged.");
          }}><Shuffle width={16} height={16} aria-hidden="true" /> SHUFFLE</button>
          <button type="button" className="pixel-button pixel-button--secondary" onClick={() => {
            reset();
            setListening(null);
            setNotice("Handheld appearance reset.");
          }}><Close width={16} height={16} aria-hidden="true" /> RESET</button>
          <button type="button" className="pixel-button" onClick={onClose}>DONE</button>
        </div>
      </div>
      <p className="pocket-editor__notice" role="status" aria-live="polite">{notice}</p>
    </PixelDialog>
  );
}
