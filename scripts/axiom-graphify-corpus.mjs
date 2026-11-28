#!/usr/bin/env node
/** Build a small, allowlisted Graphify pilot corpus. Never scans the full repo. */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DEST = path.join(ROOT, '.axiom', 'graphify', 'pilot-corpus');
const SOURCES = [
  'DOCS_ROOT/README.md',
  'DOCS_ROOT/_meta/OWNER-DECISIONS.md',
  'DOCS_ROOT/00-CORE/ADR-INDEX.md',
  'DOCS_ROOT/01-OPERATIONS/Day-0-Bootstrap-Runbook.md',
  'DOCS_ROOT/03-PRODUCT/IMPLEMENTATION/README.md',
];

function die(message) { console.error(`AXIOM_GRAPHIFY_CORPUS_ERROR: ${message}`); process.exit(1); }
function sha256(buffer) { return crypto.createHash('sha256').update(buffer).digest('hex'); }

const refresh = process.argv.includes('--refresh');
const dryRun = process.argv.includes('--dry-run');
if (fs.existsSync(DEST) && !refresh) die(`Pilot corpus already exists. Review it, or pass --refresh to replace only ${path.relative(ROOT, DEST)}.`);

const files = [];
for (const rel of SOURCES) {
  const source = path.join(ROOT, rel);
  if (!fs.existsSync(source)) die(`Missing allowlisted source: ${rel}`);
  const bytes = fs.readFileSync(source);
  files.push({ rel, bytes });
}

// Extract the exact first card. This is the only implementation prompt in the pilot.
const promptOutRel = 'PROMPTS/M0-P1.md';
const promptTempRel = path.join('.axiom', 'graphify', 'M0-P1.tmp.md');
const extraction = spawnSync(process.execPath, [path.join(ROOT, 'scripts', 'axiom-card.mjs'), 'extract', 'M0-P1', '--out', promptTempRel], {
  cwd: ROOT, encoding: 'utf8', windowsHide: true,
});
if (extraction.status !== 0) die(`M0-P1 extraction failed: ${(extraction.stderr || extraction.stdout || '').trim()}`);
const promptTemp = path.join(ROOT, promptTempRel);
const promptBytes = fs.readFileSync(promptTemp);

if (dryRun) {
  console.log(`DRY RUN: ${files.length + 1} allowlisted files, ${(files.reduce((n, f) => n + f.bytes.length, 0) + promptBytes.length).toLocaleString('en-US')} bytes.`);
  for (const item of files) console.log(`  ${item.rel} (${item.bytes.length} bytes)`);
  console.log(`  ${promptOutRel} (${promptBytes.length} bytes; extracted M0-P1)`);
  fs.rmSync(promptTemp, { force: true });
  process.exit(0);
}

if (fs.existsSync(DEST)) fs.rmSync(DEST, { recursive: true, force: true });
fs.mkdirSync(DEST, { recursive: true });
const manifest = {
  schemaVersion: 1,
  corpus: 'Axiom Graphify Pilot',
  purpose: 'Validate documentation relationship extraction for M0-P1 only; not the full project graph.',
  generatedAt: new Date().toISOString(),
  sources: [],
};
for (const item of files) {
  const out = path.join(DEST, item.rel.replaceAll('/', path.sep));
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, item.bytes);
  manifest.sources.push({ source: item.rel, corpusPath: item.rel, sha256: sha256(item.bytes), bytes: item.bytes.length });
}
const promptOut = path.join(DEST, promptOutRel);
fs.mkdirSync(path.dirname(promptOut), { recursive: true });
fs.writeFileSync(promptOut, promptBytes);
manifest.sources.push({ source: 'EXTRACTED_CARD:M0-P1', corpusPath: promptOutRel, sha256: sha256(promptBytes), bytes: promptBytes.length });
fs.writeFileSync(path.join(DEST, 'CORPUS-MANIFEST.json'), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
fs.rmSync(promptTemp, { force: true });
console.log(`PASS: created ${path.relative(ROOT, DEST)} from ${manifest.sources.length} allowlisted files.`);
console.log('No archive, backup, PDF/DOCX/PPTX, secret, database dump or academic material was copied.');
console.log('Next: run /graphify .axiom/graphify/pilot-corpus --obsidian --obsidian-dir <external-vault-path> from the workspace root.');
