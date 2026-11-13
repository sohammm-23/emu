import { describe, expect, it } from "vitest";
import { createStoredZip, listZipEntries } from "@/lib/zip";

describe("zip helpers", () => {
  it("round-trips entry names, including UTF-8", () => {
    const encoder = new TextEncoder();
    const zip = createStoredZip([
      { name: "hello.gba", data: new Uint8Array([1, 2, 3, 4]) },
      { name: "folder/ü.txt", data: encoder.encode("bonjour") },
    ]);

    expect(listZipEntries(zip)).toEqual(["hello.gba", "folder/ü.txt"]);
  });

  it("returns null for data that is not a zip", () => {
    expect(listZipEntries(new Uint8Array([1, 2, 3]))).toBeNull();
  });
});
