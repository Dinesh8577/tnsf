// Unit tests for the upload path resolver: only allowed media inside the uploads folder may ever be served. Run: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import os from "node:os";

process.env.UPLOADS_DIR = path.join(os.tmpdir(), "tnsf-uploads-unit");
const { resolveUpload, UPLOADS_DIR } = await import("../src/lib/storage.ts");

test("resolves allowed media inside the uploads folder", () => {
  const r = resolveUpload(["2024", "12", "cover.JPG"]);
  assert.equal(r.type, "image/jpeg");
  assert.equal(r.file, path.join(UPLOADS_DIR, "2024", "12", "cover.JPG"));
  assert.equal(resolveUpload(["books", "guide.pdf"]).type, "application/pdf");
});

test("decodes Tamil file names", () => {
  const r = resolveUpload(["2025", "02", encodeURIComponent("இயக்கம்.jpg")]);
  assert.ok(r.file.endsWith("இயக்கம்.jpg"));
});

test("rejects path traversal in every form", () => {
  for (const segs of [["..", "secret.png"], ["2024", "..", "..", "x.png"], [".."], ["%2e%2e", "x.png"], ["a", "..%2f..%2fx.png"], ["a\\..\\x.png"], ["a/b.png"], ["x.png\0.txt"], [""], []]) {
    assert.equal(resolveUpload(segs), null, JSON.stringify(segs));
  }
});

test("rejects executable, config and unknown file types", () => {
  for (const name of ["shell.php", "x.php.png.php", ".htaccess", "data.json", "notes.txt", "run.sh", "a.html", "noext"]) {
    assert.equal(resolveUpload(["2024", name]), null, name);
  }
});

test("rejects malformed percent-encoding", () => {
  assert.equal(resolveUpload(["%E0%A4%A.png"]), null);
});
