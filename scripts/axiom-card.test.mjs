import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CLI = path.join(ROOT, 'scripts', 'axiom-card.mjs');
const SOURCE = path.join(ROOT, 'DOCS_ROOT', '03-PRODUCT', 'IMPLEMENTATION', 'MILESTONES', 'M0-Environment-Infrastructure-Bootstrap.md');
const run = (args) => spawnSync(process.execPath, [CLI, ...args], { cwd: ROOT, encoding: 'utf8', windowsHide: true });

const validate = run(['validate']);
assert.equal(validate.status, 0, `validate failed: ${validate.stderr}`);
assert.match(validate.stdout, /87 unique cards; serial positions 1-87/);

const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'axiom-card-test-'));
const extractedPath = path.join(ROOT, '.axiom', 'test-extracted-M0-P1.md');
const originalSource = fs.readFileSync(SOURCE, 'utf8');
try {
  const outsideRelative = path.relative(ROOT, path.join(temp, 'M0-P1.md'));
  const escaped = run(['extract', 'M0-P1', '--out', outsideRelative]);
  assert.notEqual(escaped.status, 0);
  assert.match(escaped.stderr, /must remain inside the workspace/);

  const repoRelative = path.relative(ROOT, extractedPath);
  const extracted = run(['extract', 'M0-P1', '--out', repoRelative]);
  assert.equal(extracted.status, 0, extracted.stderr);
  const body = fs.readFileSync(extractedPath, 'utf8');
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'DOCS_ROOT', '03-PRODUCT', 'IMPLEMENTATION', 'CARD-MANIFEST.json'), 'utf8'));
  const cardRecord = manifest.cards.find((card) => card.id === 'M0-P1');
  const extractedHash = crypto.createHash('sha256').update(body, 'utf8').digest('hex');
  assert.equal(extractedHash, cardRecord.sha256, 'extracted prompt must byte-match the manifest SHA-256');
  assert.match(body, /Prompt ID:\s*\*\*M0-P1\*\*/);
  assert.match(body, /Serial step:\s*1\s+of\s+87/);
  assert.match(body, /Definition of Done/);
  assert.match(body, /Stop after M0-P1/);

  const unknown = run(['extract', 'M99-P99']);
  assert.notEqual(unknown.status, 0);
  assert.match(unknown.stderr, /Unknown card ID/);

  // A changed source must fail closed until its manifest is deliberately regenerated.
  const needle = 'verify the canonical owner-decision register';
  assert.ok(originalSource.includes(needle), 'expected M0-P1 source phrase missing');
  fs.writeFileSync(SOURCE, originalSource.replace(needle, `${needle} (temporary test mutation)`), 'utf8');
  const stale = run(['extract', 'M0-P1']);
  assert.notEqual(stale.status, 0);
  assert.match(stale.stderr, /Manifest is stale for M0-P1/);
} finally {
  fs.writeFileSync(SOURCE, originalSource, 'utf8');
  fs.rmSync(extractedPath, { force: true });
  fs.rmSync(temp, { recursive: true, force: true });
}
const restored = run(['validate']);
assert.equal(restored.status, 0, restored.stderr);
console.log('PASS: 87-card validation, byte-identical SHA-256 extraction, manifest freshness lock, path traversal rejection and unknown-card rejection.');
