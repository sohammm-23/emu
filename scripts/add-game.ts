/**
 * Adds a homebrew/public-domain ROM to the shipped fixture library.
 *
 * Usage:
 *   npm run fixtures:add -- \
 *     --file ./downloads/table-tennis.nes \
 *     --id nes-table-tennis \
 *     --system nes \
 *     --name "8-Bit Table Tennis" \
 *     --author mike42 \
 *     --source https://github.com/mike42/8bit-table-tennis \
 *     --revision 7dbc27460e01f5d7fa85228ed4c637bfc9fb7b9b \
 *     --license MIT \
 *     --license-file ./downloads/LICENSE \
 *     --description "Two-player NES table tennis."
 *
 * The script refuses unknown systems, mismatched extensions, non-allowlisted
 * licenses, duplicate ids, and (when supplied) hash mismatches.
 */

import { createHash } from "node:crypto";
import { copyFile, mkdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import {
  SYSTEMS,
  extensionOf,
  isSystemId,
  systemAccepts,
  type SystemDefinition,
} from "../src/lib/systems";

type FixtureEntry = {
  id: string;
  system: string;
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
};

type Manifest = {
  version: number;
  note: string;
  fixtures: FixtureEntry[];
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

function parseArgs(argv: string[]): Record<string, string> {
  const args: Record<string, string> = {};
  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];
    if (!token.startsWith("--")) continue;
    const key = token.slice(2);
    const value = argv[index + 1];
    if (value === undefined || value.startsWith("--")) {
      args[key] = "true";
    } else {
      args[key] = value;
      index += 1;
    }
  }
  return args;
}

function required(args: Record<string, string>, key: string): string {
  const value = args[key];
  if (!value) {
    throw new Error(`Missing required --${key}.`);
  }
  return value;
}

function isLicenseAllowed(license: string): boolean {
  return ALLOWED_LICENSE_PATTERNS.some((pattern) => pattern.test(license));
}

async function sha256(filePath: string): Promise<string> {
  const bytes = await readFile(filePath);
  return createHash("sha256").update(bytes).digest("hex");
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    console.log(
      "See the comment at the top of scripts/add-game.ts for the full usage example.",
    );
    return;
  }

  const sourcePath = path.resolve(required(args, "file"));
  const id = required(args, "id");
  const systemId = required(args, "system");
  const name = required(args, "name");
  const author = required(args, "author");
  const source = required(args, "source");
  const revision = required(args, "revision");
  const license = required(args, "license");
  const description = required(args, "description");
  const provenance = args.provenance ?? `${name} from ${source} at ${revision}.`;

  if (!isSystemId(systemId)) {
    throw new Error(`Unknown system "${systemId}".`);
  }
  const system: SystemDefinition = SYSTEMS[systemId];
  if (!/^[a-z0-9][a-z0-9-]*$/.test(id)) {
    throw new Error("--id must be lowercase kebab-case.");
  }
  if (!systemAccepts(system, sourcePath)) {
    throw new Error(
      `File extension does not match ${system.name}. Expected one of: ${system.extensions
        .map((extension) => `.${extension}`)
        .join(", ")}`,
    );
  }
  if (!isLicenseAllowed(license)) {
    throw new Error(
      `License "${license}" is not in the allowlist. Add a reviewed pattern to ALLOWED_LICENSE_PATTERNS first.`,
    );
  }

  const manifest = JSON.parse(await readFile(MANIFEST_PATH, "utf8")) as Manifest;
  if (manifest.fixtures.some((fixture) => fixture.id === id)) {
    throw new Error(`Fixture id "${id}" already exists in the manifest.`);
  }

  const extension = extensionOf(sourcePath);
  const destinationDir = path.join(FIXTURES_ROOT, systemId);
  const destinationName = `${id}.${extension}`;
  const destinationPath = path.join(destinationDir, destinationName);
  const digest = await sha256(sourcePath);
  const expected = args["expect-sha256"];
  if (expected && expected.toLowerCase() !== digest) {
    throw new Error(
      `Hash mismatch. Expected ${expected}, got ${digest}. Refusing to add.`,
    );
  }

  const fileSize = (await stat(sourcePath)).size;
  const licenseName = args["license-name"] ?? "LICENSE";
  const licenseFile = args["license-file"]
    ? `/fixtures/${systemId}/${licenseName}`
    : undefined;

  if (args["dry-run"]) {
    console.log(
      JSON.stringify(
        {
          dryRun: true,
          destination: path.relative(ROOT, destinationPath),
          size: fileSize,
          sha256: digest,
          licenseFile,
        },
        null,
        2,
      ),
    );
    return;
  }

  await mkdir(destinationDir, { recursive: true });
  if (args["license-file"]) {
    await copyFile(
      path.resolve(args["license-file"]),
      path.join(destinationDir, licenseName),
    );
  }
  await copyFile(sourcePath, destinationPath);

  const entry: FixtureEntry = {
    id,
    system: systemId,
    name,
    file: `/fixtures/${systemId}/${destinationName}`,
    size: fileSize,
    sha256: digest,
    license,
    author,
    source,
    revision,
    provenance,
    description,
    ...(licenseFile ? { licenseFile } : {}),
  };

  manifest.fixtures.push(entry);
  await writeFile(MANIFEST_PATH, `${JSON.stringify(manifest, null, 2)}\n`);

  console.log(`Added ${id}`);
  console.log(`  system: ${system.name}`);
  console.log(`  file:   ${entry.file} (${fileSize} bytes)`);
  console.log(`  sha256: ${digest}`);
  if (licenseFile) console.log(`  license: ${licenseFile}`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
