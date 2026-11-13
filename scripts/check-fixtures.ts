/**
 * Verifies that the shipped fixture library is complete and consistent.
 *
 * This is the CI guard for "manifest covers every shipped ROM; zero
 * copyrighted bytes in the repo": every ROM-like file under public/fixtures
 * must be referenced by an entry with a reviewed license and a matching hash.
 */

import { createHash } from "node:crypto";
import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import {
  SYSTEMS,
  extensionOf,
  isSystemId,
  systemAccepts,
} from "../src/lib/systems";

type FixtureEntry = {
  id?: string;
  system?: string;
  name?: string;
  file?: string;
  size?: number;
  sha256?: string;
  license?: string;
  author?: string;
  source?: string;
  revision?: string;
  provenance?: string;
  description?: string;
  licenseFile?: string;
  extraLicenseFiles?: string[];
  screenshot?: string;
  screenshotWidth?: number;
  screenshotHeight?: number;
};

type Manifest = {
  version?: number;
  note?: string;
  fixtures?: FixtureEntry[];
};

const ROOT = process.cwd();
const FIXTURES_ROOT = path.join(ROOT, "public", "fixtures");
const MANIFEST_PATH = path.join(FIXTURES_ROOT, "manifest.json");

const ALLOWED_LICENSE_PATTERNS = [
  /^MIT\b/i,
  /^Unlicense\b/i,
  /^CC0\b/i,
  /^Public Domain\b/i,
  /^Apache-2\.0\b/i,
  /^BSD-[23]-Clause\b/i,
  /^ISC\b/i,
  /^GPL-[23]\.0\b/i,
  /^LGPL-[23]\.0\b/i,
  /^MIT \+ CC0 assets\b/i,
];

const IGNORED_FILES = new Set(["manifest.json"]);

function isLicenseAllowed(license: string): boolean {
  return ALLOWED_LICENSE_PATTERNS.some((pattern) => pattern.test(license));
}

function sha256(bytes: Buffer): string {
  return createHash("sha256").update(bytes).digest("hex");
}

async function walk(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(full)));
    else files.push(full);
  }
  return files;
}

function fixtureUrlToPath(url: string): string {
  if (!url.startsWith("/fixtures/")) {
    throw new Error(`File must start with /fixtures/, got ${url}`);
  }
  return path.join(ROOT, "public", url);
}

async function main(): Promise<void> {
  const errors: string[] = [];
  const warnings: string[] = [];
  const manifest = JSON.parse(await readFile(MANIFEST_PATH, "utf8")) as Manifest;

  if (manifest.version !== 2) {
    errors.push(`manifest.version must be 2, got ${String(manifest.version)}`);
  }
  if (!Array.isArray(manifest.fixtures) || manifest.fixtures.length === 0) {
    errors.push("manifest.fixtures must be a non-empty array");
    throw new Error(errors.join("\n"));
  }

  const ids = new Set<string>();
  const fileUrls = new Set<string>();
  const referencedPaths = new Set<string>();

  for (const [index, fixture] of manifest.fixtures.entries()) {
    const label = fixture.id ?? `fixtures[${index}]`;
    const required: Array<keyof FixtureEntry> = [
      "id",
      "system",
      "name",
      "file",
      "size",
      "sha256",
      "license",
      "author",
      "source",
      "revision",
      "provenance",
      "description",
    ];
    for (const key of required) {
      if (!fixture[key]) errors.push(`${label}: missing ${key}`);
    }
    if (!fixture.id) continue;
    if (ids.has(fixture.id)) errors.push(`${label}: duplicate id`);
    ids.add(fixture.id);

    if (!fixture.system || !isSystemId(fixture.system)) {
      errors.push(`${label}: unknown system ${String(fixture.system)}`);
      continue;
    }
    const system = SYSTEMS[fixture.system];
    if (!fixture.file) continue;
    if (fileUrls.has(fixture.file)) errors.push(`${label}: duplicate file ${fixture.file}`);
    fileUrls.add(fixture.file);

    const filePath = fixtureUrlToPath(fixture.file);
    referencedPaths.add(filePath);

    try {
      const fileStat = await stat(filePath);
      if (!fileStat.isFile()) errors.push(`${label}: ${fixture.file} is not a file`);
      if (fileStat.size !== fixture.size) {
        errors.push(
          `${label}: size mismatch (manifest ${fixture.size}, disk ${fileStat.size})`,
        );
      }
      if (!systemAccepts(system, filePath)) {
        errors.push(
          `${label}: extension .${extensionOf(filePath)} is not valid for ${system.name}`,
        );
      }
      const bytes = await readFile(filePath);
      const digest = sha256(bytes);
      if (fixture.sha256 !== digest) {
        errors.push(
          `${label}: sha256 mismatch (manifest ${fixture.sha256}, disk ${digest})`,
        );
      }
    } catch (error) {
      errors.push(
        `${label}: cannot read ${fixture.file}: ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
    }

    if (fixture.license && !isLicenseAllowed(fixture.license)) {
      errors.push(`${label}: license "${fixture.license}" is not allowlisted`);
    }
    if (fixture.sha256 && !/^[a-f0-9]{64}$/i.test(fixture.sha256)) {
      errors.push(`${label}: sha256 is not 64 hex characters`);
    }
    if (fixture.source && !/^https?:\/\//.test(fixture.source)) {
      errors.push(`${label}: source must be an http(s) URL`);
    }

    for (const licenseUrl of [
      fixture.licenseFile,
      ...(fixture.extraLicenseFiles ?? []),
    ]) {
      if (!licenseUrl) continue;
      const licensePath = fixtureUrlToPath(licenseUrl);
      referencedPaths.add(licensePath);
      try {
        const licenseStat = await stat(licensePath);
        if (!licenseStat.isFile()) errors.push(`${label}: ${licenseUrl} is not a file`);
      } catch {
        errors.push(`${label}: license file ${licenseUrl} does not exist`);
      }
    }

    if (fixture.screenshot) {
      const screenshotPath = fixtureUrlToPath(fixture.screenshot);
      referencedPaths.add(screenshotPath);
      try {
        const screenshotStat = await stat(screenshotPath);
        if (!screenshotStat.isFile()) {
          errors.push(`${label}: screenshot ${fixture.screenshot} is not a file`);
        }
        if (!fixture.screenshotWidth || !fixture.screenshotHeight) {
          errors.push(`${label}: screenshot dimensions are missing`);
        }
      } catch {
        errors.push(`${label}: screenshot ${fixture.screenshot} does not exist`);
      }
    }
  }

  const allFiles = await walk(FIXTURES_ROOT);
  for (const file of allFiles) {
    const relative = path.relative(FIXTURES_ROOT, file);
    if (IGNORED_FILES.has(relative)) continue;
    if (referencedPaths.has(file)) continue;
    // Shared license files are allowed to be referenced by at least one entry;
    // anything unreferenced is either a ROM (forbidden) or stray documentation.
    const base = path.basename(file).toLowerCase();
    const isDocumentation =
      base.startsWith("license") ||
      base.endsWith(".md") ||
      base.endsWith(".txt") ||
      base.endsWith(".png") ||
      base.endsWith(".jpg") ||
      base.endsWith(".webp");
    if (isDocumentation) {
      warnings.push(`unreferenced documentation: ${relative}`);
    } else {
      errors.push(`unreferenced ROM-like file: ${relative}`);
    }
  }

  for (const warning of warnings) console.warn(`warning: ${warning}`);
  if (errors.length > 0) {
    console.error(`Fixture check failed with ${errors.length} error(s):`);
    for (const error of errors) console.error(`  - ${error}`);
    process.exitCode = 1;
    return;
  }

  console.log(
    `Fixture check passed: ${manifest.fixtures.length} entries, ${allFiles.length} files under public/fixtures.`,
  );
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
