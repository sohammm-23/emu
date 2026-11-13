/**
 * Confirms the vendored EmulatorJS engine + core set is coherent.
 *
 * The app fetches `<core>-wasm.data` from /emulatorjs/cores and a matching
 * report from /emulatorjs/cores/reports. This check fails if a report has no
 * core payload (or a payload has no report), which is the usual symptom of a
 * half-finished vendoring step.
 */

import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const ROOT = process.cwd();
const CORE_DIR = path.join(ROOT, "public", "emulatorjs", "cores");
const REPORT_DIR = path.join(CORE_DIR, "reports");
const ENGINE_DIR = path.join(ROOT, "public", "emulatorjs");

const CORE_FILE = /^(.+?)(-thread)?(-legacy)?-wasm\.data$/;

async function main() {
  const errors = [];
  const cores = new Set();
  const payloads = new Map();

  const reportFiles = (await readdir(REPORT_DIR)).filter((name) =>
    name.endsWith(".json"),
  );
  for (const name of reportFiles) {
    const core = name.slice(0, -".json".length);
    cores.add(core);
    const report = JSON.parse(
      await readFile(path.join(REPORT_DIR, name), "utf8"),
    );
    if (report.core !== core) {
      errors.push(`report ${name} says core "${report.core}"`);
    }
  }

  for (const name of await readdir(CORE_DIR)) {
    const match = CORE_FILE.exec(name);
    if (!match) continue;
    const core = match[1];
    payloads.set(core, (payloads.get(core) ?? 0) + 1);
    const fileStat = await stat(path.join(CORE_DIR, name));
    if (!fileStat.isFile() || fileStat.size === 0) {
      errors.push(`payload ${name} is empty`);
    }
  }

  for (const core of cores) {
    if (!payloads.has(core)) {
      errors.push(`report ${core}.json has no ${core}-wasm.data payload`);
    }
  }
  for (const core of payloads.keys()) {
    if (!cores.has(core)) {
      errors.push(`payload for ${core} has no report`);
    }
  }

  for (const required of ["emulator.min.js", "emulator.min.css", "version.json"]) {
    try {
      const fileStat = await stat(path.join(ENGINE_DIR, required));
      if (!fileStat.isFile() || fileStat.size === 0) {
        errors.push(`engine file ${required} is missing or empty`);
      }
    } catch {
      errors.push(`engine file ${required} is missing`);
    }
  }

  if (errors.length > 0) {
    console.error(`Core check failed with ${errors.length} error(s):`);
    for (const error of errors) console.error(`  - ${error}`);
    process.exitCode = 1;
    return;
  }

  console.log(
    `Core check passed: ${cores.size} cores, ${payloads.size} payload families, engine bundle present.`,
  );
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
