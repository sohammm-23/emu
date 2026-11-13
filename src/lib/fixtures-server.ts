import { readFile } from "node:fs/promises";
import path from "node:path";
import type { Fixture } from "./fixtures";

/**
 * Build-time access to the fixture manifest. The runtime catalog fetches the
 * same JSON from /fixtures/manifest.json; static detail pages read it here so
 * `generateStaticParams` can enumerate every shipped game.
 */
async function readManifest(): Promise<Fixture[]> {
  const manifestPath = path.join(
    process.cwd(),
    "public",
    "fixtures",
    "manifest.json",
  );
  const raw = await readFile(manifestPath, "utf8");
  const parsed = JSON.parse(raw) as { fixtures?: Fixture[] };
  return parsed.fixtures ?? [];
}

export async function getBuildFixtures(): Promise<Fixture[]> {
  return readManifest();
}

export async function getBuildFixture(id: string): Promise<Fixture | undefined> {
  const fixtures = await readManifest();
  return fixtures.find((fixture) => fixture.id === id);
}
