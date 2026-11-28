#!/usr/bin/env node
/**
 * Axiom card index and extractor. No third-party dependencies.
 * Scans only the active implementation folders; never reads archives/backups.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const IMPL = path.join(ROOT, 'DOCS_ROOT', '03-PRODUCT', 'IMPLEMENTATION');
const SEARCH_DIRS = ['MILESTONES', 'TRACKS', 'INTEGRATION'].map((d) => path.join(IMPL, d));
const EXPECTED_CARD_COUNT = 87;
const HEADING_RE = /^###\s+([A-Z][A-Z0-9]*(?:-[A-Z0-9]+)+)\s+[—–-]\s+(.+?)\s*$/gm;

function fail(message, code = 1) {
  console.error(`AXIOM_CARD_ERROR: ${message}`);
  process.exit(code);
}

function walkMarkdown(dir) {
  if (!fs.existsSync(dir)) fail(`Missing active implementation directory: ${path.relative(ROOT, dir)}`);
  return fs.readdirSync(dir, { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name))
    .flatMap((entry) => {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) return walkMarkdown(full);
      return entry.isFile() && entry.name.toLowerCase().endsWith('.md') ? [full] : [];
    });
}

function parseCoverageRows(sourceText, cardId) {
  const lines = sourceText.split(/\r?\n/);
  let inCoverage = false;
  let headers = null;
  const rows = [];
  for (const line of lines) {
    if (/^###\s+Requirements-to-prompts coverage/i.test(line)) {
      inCoverage = true;
      headers = null;
      continue;
    }
    if (inCoverage && /^###\s+/.test(line)) break;
    if (!inCoverage || !line.trim().startsWith('|')) continue;
    const cells = line.split('|').slice(1, -1).map((v) => v.trim());
    if (!headers && cells.some((c) => /requirement/i.test(c)) && cells.some((c) => /prompt/i.test(c))) {
      headers = cells;
      continue;
    }
    if (!headers || cells.every((c) => /^:?-{3,}:?$/.test(c))) continue;
    const promptCells = cells.filter((c, i) => /prompt/i.test(headers[i] || ''));
    if (promptCells.some((c) => new RegExp(`(^|[^A-Z0-9-])${cardId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^A-Z0-9-]|$)`).test(c))) {
      const row = {};
      headers.forEach((h, i) => { if (cells[i]) row[h] = cells[i]; });
      rows.push(row);
    }
  }
  return rows;
}

function scanCards() {
  const cards = [];
  for (const dir of SEARCH_DIRS) {
    for (const file of walkMarkdown(dir)) {
      const text = fs.readFileSync(file, 'utf8');
      const matches = [...text.matchAll(HEADING_RE)];
      for (let i = 0; i < matches.length; i += 1) {
        const match = matches[i];
        const sectionStart = match.index;
        const sectionEnd = i + 1 < matches.length ? matches[i + 1].index : text.length;
        const section = text.slice(sectionStart, sectionEnd);
        const fence = section.match(/^````markdown[ \t]*\r?\n([\s\S]*?)\r?\n````[ \t]*$/m);
        if (!fence) fail(`Card ${match[1]} has no single four-backtick markdown prompt block (${path.relative(ROOT, file)}).`);
        const prompt = fence[1].trimEnd() + '\n';
        const promptIdMatches = [...prompt.matchAll(/Prompt ID:\s*\*\*([A-Z][A-Z0-9]*(?:-[A-Z0-9]+)+)\*\*/g)];
        if (promptIdMatches.length !== 1 || promptIdMatches[0][1] !== match[1]) {
          fail(`Card heading ${match[1]} does not match exactly one inner Prompt ID in ${path.relative(ROOT, file)}.`);
        }
        const serialMatch = prompt.match(/Serial step:\s*(\d+)\s+of\s+(\d+)/i);
        const line = text.slice(0, sectionStart).split(/\r?\n/).length;
        const endLine = line + section.split(/\r?\n/).length - 1;
        const words = (prompt.match(/[\p{L}\p{N}_'-]+/gu) || []).length;
        const hash = crypto.createHash('sha256').update(prompt, 'utf8').digest('hex');
        cards.push({
          id: match[1],
          title: match[2].trim(),
          source: path.relative(ROOT, file).split(path.sep).join('/'),
          startLine: line,
          endLine,
          serialStep: serialMatch ? Number(serialMatch[1]) : null,
          serialTotal: serialMatch ? Number(serialMatch[2]) : null,
          words,
          sha256: hash,
          type: /-G$/.test(match[1]) || /^(MAT|XR)-/.test(match[1]) ? 'gate' : 'implementation',
          requirementCoverage: parseCoverageRows(text, match[1]),
          prompt,
        });
      }
    }
  }
  return cards.sort((a, b) => (a.serialStep ?? 9999) - (b.serialStep ?? 9999) || a.id.localeCompare(b.id));
}

function validateCards(cards) {
  const byId = new Map();
  const serials = new Map();
  for (const card of cards) {
    if (byId.has(card.id)) fail(`Duplicate card ID ${card.id}: ${byId.get(card.id)} and ${card.source}`);
    byId.set(card.id, card.source);
    if (card.serialStep == null || card.serialTotal !== EXPECTED_CARD_COUNT) {
      fail(`Missing/invalid serial position for ${card.id} (${card.source}); expected "Serial step: N of ${EXPECTED_CARD_COUNT}".`);
    }
    if (serials.has(card.serialStep)) fail(`Duplicate serial step ${card.serialStep}: ${serials.get(card.serialStep)} and ${card.id}`);
    serials.set(card.serialStep, card.id);
  }
  if (cards.length !== EXPECTED_CARD_COUNT) fail(`Expected ${EXPECTED_CARD_COUNT} unique cards, found ${cards.length}.`);
  const missing = [];
  for (let n = 1; n <= EXPECTED_CARD_COUNT; n += 1) if (!serials.has(n)) missing.push(n);
  if (missing.length) fail(`Missing serial positions: ${missing.join(', ')}`);
  return { count: cards.length, serialRange: `1-${EXPECTED_CARD_COUNT}` };
}


function verifyManifest(cards) {
  const manifestPath = path.join(IMPL, 'CARD-MANIFEST.json');
  if (!fs.existsSync(manifestPath)) fail('CARD-MANIFEST.json is missing; run `node scripts/axiom-card.mjs manifest` first.');
  let manifest;
  try { manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')); } catch (e) { fail(`CARD-MANIFEST.json is invalid: ${e.message}`); }
  if (manifest.schemaVersion !== 1 || !Array.isArray(manifest.cards)) fail('Unsupported or invalid card manifest schema.');
  const indexed = new Map(manifest.cards.map((card) => [card.id, card]));
  if (indexed.size !== cards.length) fail(`Manifest has ${indexed.size} cards; source has ${cards.length}. Regenerate the manifest after reviewing source changes.`);
  for (const card of cards) {
    const entry = indexed.get(card.id);
    if (!entry) fail(`Manifest is missing ${card.id}. Regenerate the manifest after reviewing source changes.`);
    if (entry.sha256 !== card.sha256 || entry.source !== card.source || entry.serialStep !== card.serialStep || entry.words !== card.words) {
      fail(`Manifest is stale for ${card.id}. Review the prompt change, then regenerate with node scripts/axiom-card.mjs manifest.`);
    }
  }
  return manifest;
}

function writeManifest(cards) {
  const checked = validateCards(cards);
  const publicCards = cards.map(({ prompt, ...meta }) => meta);
  const payload = {
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    sourceOfTruth: 'Active Markdown prompt files under DOCS_ROOT/03-PRODUCT/IMPLEMENTATION',
    expectedCardCount: EXPECTED_CARD_COUNT,
    validation: checked,
    cards: publicCards,
  };
  const jsonPath = path.join(IMPL, 'CARD-MANIFEST.json');
  fs.writeFileSync(jsonPath, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  const rows = [
    '# Axiom Implementation Card Manifest',
    '',
    `Generated: ${payload.generatedAt}`,
    `Validated unique cards: ${checked.count}; serial positions: ${checked.serialRange}.`,
    '',
    '| Serial | Card | Type | Words | Requirement rows | Source |',
    '|---:|---|---|---:|---:|---|',
    ...cards.map((c) => `| ${c.serialStep} | \`${c.id}\` | ${c.type} | ${c.words} | ${c.requirementCoverage.length} | \`${c.source}:${c.startLine}\` |`),
    '',
    '> This manifest is generated by `scripts/axiom-card.mjs manifest`. Prompt Markdown remains authoritative. The manifest is an index/checksum map, not a replacement for prompt content.',
    '',
  ];
  const mdPath = path.join(IMPL, 'CARD-MANIFEST.md');
  fs.writeFileSync(mdPath, rows.join('\n'), 'utf8');
  console.log(`PASS: ${checked.count} unique cards; serial positions ${checked.serialRange}.`);
  console.log(`Wrote ${path.relative(ROOT, jsonPath)} and ${path.relative(ROOT, mdPath)}.`);
}

function safeOutputPath(value) {
  const output = path.resolve(ROOT, value);
  const rel = path.relative(ROOT, output);
  if (rel.startsWith('..') || path.isAbsolute(rel)) fail('--out must remain inside the workspace.');
  return output;
}

const [command, ...args] = process.argv.slice(2);
if (!command || ['-h', '--help', 'help'].includes(command)) {
  console.log(`Axiom card tooling (Node.js built-ins only)\n\nCommands:\n  node scripts/axiom-card.mjs validate\n  node scripts/axiom-card.mjs manifest\n  node scripts/axiom-card.mjs list\n  node scripts/axiom-card.mjs extract <CARD_ID> [--out <workspace-relative-path>]\n`);
  process.exit(0);
}

const cards = scanCards();
if (command === 'validate') {
  const result = validateCards(cards);
  verifyManifest(cards);
  console.log(`PASS: ${result.count} unique cards; serial positions ${result.serialRange}.`);
  const totalWords = cards.reduce((sum, card) => sum + card.words, 0);
  const sizes = [...cards].sort((a, b) => b.words - a.words);
  console.log(`Prompt words: ${totalWords.toLocaleString('en-US')}; smallest: ${sizes.at(-1).id} (${sizes.at(-1).words}); largest: ${sizes[0].id} (${sizes[0].words}).`);
} else if (command === 'manifest') {
  writeManifest(cards);
} else if (command === 'list') {
  validateCards(cards);
  verifyManifest(cards);
  for (const card of cards) console.log(`${String(card.serialStep).padStart(2, '0')}\t${card.id}\t${card.words}\t${card.source}`);
} else if (command === 'extract') {
  const id = args[0];
  if (!id) fail('Provide exactly one card ID, e.g. extract M0-P1.');
  validateCards(cards);
  verifyManifest(cards);
  const card = cards.find((c) => c.id === id);
  if (!card) fail(`Unknown card ID: ${id}`);
  const outIndex = args.indexOf('--out');
  if (outIndex >= 0) {
    const relative = args[outIndex + 1];
    if (!relative) fail('--out requires a workspace-relative file path.');
    const output = safeOutputPath(relative);
    fs.mkdirSync(path.dirname(output), { recursive: true });
    fs.writeFileSync(output, card.prompt, 'utf8');
    console.log(`Extracted ${card.id}: ${card.words} words, SHA-256 ${card.sha256}`);
    console.log(`Output: ${path.relative(ROOT, output)}`);
    console.log(`Source: ${card.source}:${card.startLine}-${card.endLine}`);
  } else {
    process.stdout.write(card.prompt);
  }
} else {
  fail(`Unknown command: ${command}`);
}
