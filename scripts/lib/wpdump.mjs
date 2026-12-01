// Streaming reader for a phpMyAdmin / mysqldump SQL file: yields each table's rows as { column: value } objects.
// Handles multi-row INSERTs (one tuple per line), quoted strings with MySQL escapes, NULL and numbers.
// Never loads the whole file; a 100+ MB dump is read in one pass per table.
import { createReadStream } from "node:fs";
import { createInterface } from "node:readline";

const UNESCAPE = { n: "\n", r: "\r", t: "\t", "0": "\0", Z: "\x1a", b: "\b" };

/** Parses one SQL tuple "(1,'a\'b',NULL)" into an array of JS values. */
export function parseTuple(text) {
  let s = text.trim();
  if (s.endsWith(",") || s.endsWith(";")) s = s.slice(0, -1);
  s = s.slice(1, -1); // outer parentheses
  const out = [];
  let i = 0;
  while (i <= s.length) {
    while (s[i] === " ") i++;
    if (s[i] === "'") {
      let v = "";
      i++;
      while (i < s.length) {
        const c = s[i];
        if (c === "\\") {
          const n = s[i + 1];
          v += n in UNESCAPE ? UNESCAPE[n] : n;
          i += 2;
        } else if (c === "'") {
          if (s[i + 1] === "'") { v += "'"; i += 2; } else { i++; break; }
        } else { v += c; i++; }
      }
      out.push(v);
    } else {
      let j = i;
      while (j < s.length && s[j] !== ",") j++;
      const raw = s.slice(i, j).trim();
      out.push(raw === "NULL" ? null : raw === "" ? "" : Number.isNaN(Number(raw)) ? raw : raw);
      i = j;
    }
    while (s[i] === " ") i++;
    if (s[i] === ",") i++;
    else break;
  }
  return out;
}

export class WpDump {
  constructor(file) {
    this.file = file;
    this.columns = null;
  }

  /** Column names for every table, from the CREATE TABLE statements (one pass). */
  async schema() {
    if (this.columns) return this.columns;
    const cols = {};
    let cur = null;
    for await (const line of createInterface({ input: createReadStream(this.file, "utf8"), crlfDelay: Infinity })) {
      const m = line.match(/^CREATE TABLE `([^`]+)`/);
      if (m) { cur = m[1]; cols[cur] = []; continue; }
      if (cur) {
        const c = line.match(/^\s*`([^`]+)`/);
        if (c) cols[cur].push(c[1]);
        else if (line.startsWith(")")) cur = null;
      }
    }
    return (this.columns = cols);
  }

  /** Async generator of row objects for one table. Values are strings (or null); callers convert what they need. */
  async *rows(table) {
    const cols = (await this.schema())[table];
    if (!cols) throw new Error(`Table ${table} not found in dump`);
    let inInsert = false;
    for await (const line of createInterface({ input: createReadStream(this.file, "utf8"), crlfDelay: Infinity })) {
      if (!inInsert) {
        if (line.startsWith(`INSERT INTO \`${table}\``)) {
          inInsert = true;
          // single-line form: INSERT INTO `t` (...) VALUES (..),(..);
          const v = line.indexOf("VALUES");
          const rest = line.slice(v + 6).trim();
          if (rest.startsWith("(")) {
            for (const tuple of splitTuples(rest)) yield toRow(cols, tuple);
            if (line.trimEnd().endsWith(";")) inInsert = false;
          }
        }
        continue;
      }
      if (line.startsWith("(")) yield toRow(cols, parseTuple(line));
      if (line.trimEnd().endsWith(";")) inInsert = false;
    }
  }

  /** Reads a whole (small) table into an array. */
  async all(table) {
    const out = [];
    for await (const r of this.rows(table)) out.push(r);
    return out;
  }
}

const toRow = (cols, values) => Object.fromEntries(cols.map((c, i) => [c, values[i] ?? null]));

// Splits "(a),(b),(c);" into tuples without breaking on commas or parentheses inside quoted strings.
function splitTuples(text) {
  const tuples = [];
  let depth = 0, start = -1, q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === "\\") i++;
      else if (c === "'") { if (text[i + 1] === "'") i++; else q = false; }
    } else if (c === "'") q = true;
    else if (c === "(") { if (depth++ === 0) start = i; }
    else if (c === ")") { if (--depth === 0) tuples.push(parseTuple(text.slice(start, i + 1))); }
  }
  return tuples;
}

/** Minimal reader for the PHP-serialized capability arrays WordPress stores, e.g. a:1:{s:8:"customer";b:1;} */
export const phpRoles = (serialized) => [...String(serialized ?? "").matchAll(/s:\d+:"([^"]+)";b:1/g)].map((m) => m[1]);
