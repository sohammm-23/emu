import type { SystemId } from "./systems";

export type Fixture = {
  id: string;
  system: SystemId;
  name: string;
  file: string;
  size: number;
  sha256: string;
  license: string;
  author: string;
  source: string;
  revision: string;
  provenance: string;
  description: string;
  licenseFile?: string;
  extraLicenseFiles?: string[];
  screenshot?: string;
  screenshotWidth?: number;
  screenshotHeight?: number;
};

type Manifest = {
  version: number;
  note?: string;
  fixtures: Fixture[];
};

let manifestPromise: Promise<Manifest> | null = null;

export function loadFixtureManifest(): Promise<Manifest> {
  if (!manifestPromise) {
    manifestPromise = fetch("/fixtures/manifest.json", {
      cache: process.env.NODE_ENV === "development" ? "no-store" : "force-cache",
    })
      .then((response) => {
        if (!response.ok) throw new Error("Could not load the fixture manifest.");
        return response.json() as Promise<Manifest>;
      })
      .catch((error: unknown) => {
        manifestPromise = null;
        throw error;
      });
  }
  return manifestPromise;
}

export async function loadFixtures(): Promise<Fixture[]> {
  const manifest = await loadFixtureManifest();
  return manifest.fixtures;
}

export async function getFixture(id: string): Promise<Fixture | undefined> {
  const fixtures = await loadFixtures();
  return fixtures.find((fixture) => fixture.id === id);
}

export async function loadFixtureBlob(fixture: Fixture): Promise<Blob> {
  const response = await fetch(fixture.file, {
    cache: process.env.NODE_ENV === "development" ? "no-store" : "force-cache",
  });
  if (!response.ok) throw new Error(`Could not load fixture ${fixture.name}.`);
  return response.blob();
}
