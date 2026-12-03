"use client";

import { Keyboard, Layout } from "pixelarticons/react";
import {
  POCKET_BUTTON_AREAS,
  POCKET_BUTTON_SHAPES,
  POCKET_DECALS,
  POCKET_SCREEN_FILTERS,
  POCKET_SKINS,
  type PocketButtonArea,
  type PocketButtonShape,
  type PocketCustomization,
  type PocketDecalId,
  type PocketScreenFilter,
  type PocketSkinId,
} from "@/lib/pocket";

type PocketSidePanelProps = {
  customization: PocketCustomization;
  update: (patch: Partial<PocketCustomization>) => void;
  onEditControls: () => void;
  onOpenStudio: () => void;
};

export function PocketSidePanel({
  customization,
  update,
  onEditControls,
  onOpenStudio,
}: PocketSidePanelProps) {
  return (
    <aside className="pocket-side-panel" aria-label="Console customization">
      <div className="pocket-side-panel__heading">
        <p className="section-index">CONSOLE STUDIO</p>
        <h2>Make it yours.</h2>
        <p>Shell, buttons, screen, and keys.</p>
      </div>

      <fieldset className="pocket-side-panel__group">
        <legend>Shell</legend>
        <div className="pocket-side-panel__swatches">
          {POCKET_SKINS.map((skin) => (
            <button
              key={skin.id}
              type="button"
              aria-label={`${skin.name} shell`}
              aria-pressed={customization.skin === skin.id}
              title={skin.name}
              onClick={() => update({ skin: skin.id as PocketSkinId })}
            >
              <span style={{ background: skin.id === "custom" ? customization.customColor : skin.body, borderColor: skin.edge }} />
              <small>{skin.name}</small>
            </button>
          ))}
        </div>
        {customization.skin === "custom" && (
          <label className="pocket-color-field">
            <span>Custom shell color</span>
            <input
              type="color"
              value={customization.customColor}
              onChange={(event) => update({ customColor: event.target.value })}
            />
          </label>
        )}
      </fieldset>

      <fieldset className="pocket-side-panel__group">
        <legend>Decal</legend>
        <div className="pocket-side-panel__options pocket-side-panel__options--four">
          {POCKET_DECALS.map((decal) => (
            <button
              key={decal.id}
              type="button"
              data-decal-preview={decal.id}
              aria-pressed={customization.decal === decal.id}
              onClick={() => update({ decal: decal.id as PocketDecalId })}
            >
              {decal.name}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="pocket-side-panel__group">
        <legend>Button shape</legend>
        <div className="pocket-side-panel__options">
          {POCKET_BUTTON_SHAPES.map((shape) => (
            <button
              key={shape.id}
              type="button"
              aria-pressed={customization.buttonShape === shape.id}
              onClick={() => update({ buttonShape: shape.id as PocketButtonShape })}
            >
              {shape.name}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="pocket-side-panel__group">
        <legend>Button area</legend>
        <div className="pocket-side-panel__options">
          {POCKET_BUTTON_AREAS.map((area) => (
            <button
              key={area.id}
              type="button"
              aria-pressed={customization.buttonArea === area.id}
              onClick={() => update({ buttonArea: area.id as PocketButtonArea })}
            >
              {area.name}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="pocket-side-panel__group">
        <legend>Screen</legend>
        <div className="pocket-side-panel__options">
          {POCKET_SCREEN_FILTERS.map((filter) => (
            <button
              key={filter.id}
              type="button"
              aria-pressed={customization.screenFilter === filter.id}
              onClick={() => update({ screenFilter: filter.id as PocketScreenFilter })}
            >
              {filter.name}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="pocket-side-panel__actions">
        <button type="button" className="pixel-button pixel-button--secondary" onClick={onEditControls}>
          <Keyboard width={16} height={16} aria-hidden="true" /> EDIT KEYS
        </button>
        <button type="button" className="text-link" onClick={onOpenStudio}>
          <Layout width={16} height={16} aria-hidden="true" /> Preview & shuffle
        </button>
      </div>
    </aside>
  );
}
