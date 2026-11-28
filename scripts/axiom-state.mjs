#!/usr/bin/env node
/** Validate and append evidence-based execution events; never stores chat transcripts. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const EXEC = path.join(ROOT, 'DOCS_ROOT', '03-PRODUCT', 'IMPLEMENTATION', 'EXECUTION');
const STATE_PATH = path.join(EXEC, 'EXECUTION-STATE.json');
const EVENTS_PATH = path.join(EXEC, 'EXECUTION-EVENTS.jsonl');
const MANIFEST_PATH = path.join(ROOT, 'DOCS_ROOT', '03-PRODUCT', 'IMPLEMENTATION', 'CARD-MANIFEST.json');
const CARD_STATUSES = new Set(['READY_FOR_OWNER_AUTHORIZATION', 'IN_PROGRESS', 'BLOCKED', 'READY_FOR_QA', 'AWAITING_OWNER_APPROVAL', 'DONE']);
const EVENT_TYPES = new Set(['CHECKPOINT', 'CARD_STARTED', 'CARD_BLOCKED', 'CARD_READY_FOR_QA', 'CARD_AWAITING_OWNER_APPROVAL', 'CARD_COMPLETED', 'OWNER_AUTHORIZED']);
const OVERALL_STATES = new Set(['NOT_STARTED', 'IN_PROGRESS', 'BLOCKED', 'READY_FOR_QA', 'AWAITING_OWNER_APPROVAL', 'AWAITING_OWNER_AUTHORIZATION']);

function die(message) { console.error(`AXIOM_STATE_ERROR: ${message}`); process.exit(1); }
function readJson(file) { try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { die(`Cannot read ${path.relative(ROOT, file)}: ${e.message}`); } }
function safeRepoFile(rel, mustExist = true) {
  if (typeof rel !== 'string' || !rel.trim()) die('Evidence references must be non-empty workspace-relative paths.');
  const full = path.resolve(ROOT, rel);
  const relative = path.relative(ROOT, full);
  if (relative.startsWith('..') || path.isAbsolute(relative)) die(`Path escapes workspace: ${rel}`);
  if (mustExist && !fs.existsSync(full)) die(`Evidence file does not exist: ${rel}`);
  return full;
}
function loadEvents() {
  if (!fs.existsSync(EVENTS_PATH)) return [];
  return fs.readFileSync(EVENTS_PATH, 'utf8').split(/\r?\n/).filter(Boolean).map((line, i) => {
    try { return JSON.parse(line); } catch { die(`Invalid JSON at event-log line ${i + 1}.`); }
  });
}
function stateMarkdown(state) {
  return `# Axiom Execution State\n\n**Overall state:** ${state.state}  \n**Current card:** ${state.currentCard ?? 'None'}  \n**Card status:** ${state.currentCardStatus}  \n**Last completed card:** ${state.lastCompletedCard ?? 'None'}  \n**Last commit:** ${state.lastCommitSha ?? 'None'}  \n**Next authorized card:** ${state.nextAuthorizedCard ?? 'None'}  \n**Updated:** ${state.updatedAt}\n\n## Authorization boundary\n\n${state.ownerAuthorization}\n\n## Open blockers\n\n${state.openBlockers.length ? state.openBlockers.map((b) => `- ${b}`).join('\n') : '- None recorded.'}\n\n## Restore instructions\n\nRead this file and \`EXECUTION-STATE.json\`; validate the card manifest; extract only the current card with \`node scripts/axiom-card.mjs extract <CARD_ID> --out .axiom/current-card.md\`. Evidence and event history are stored alongside this file. Chat history and Graphify output are not required.\n`;
}

const [command, ...args] = process.argv.slice(2);
if (!command || command === '--help' || command === '-h') {
  console.log('Axiom execution-state utility\n\n  node scripts/axiom-state.mjs validate\n  node scripts/axiom-state.mjs record --event-file .axiom/event.json\n\nRecord appends one sanitized event and updates the state snapshot. See EXECUTION/README.md.');
  process.exit(0);
}
if (command === 'validate') {
  const state = readJson(STATE_PATH);
  const manifest = readJson(MANIFEST_PATH);
  const events = loadEvents();
  const ids = new Set(manifest.cards.map((c) => c.id));
  if (state.schemaVersion !== 1 || state.project !== 'Axiom') die('Unsupported or invalid execution-state schema/project.');
  if (!OVERALL_STATES.has(state.state)) die(`Invalid overall state: ${state.state}`);
  if (!CARD_STATUSES.has(state.currentCardStatus)) die(`Invalid currentCardStatus: ${state.currentCardStatus}`);
  if (!Array.isArray(state.openBlockers)) die('openBlockers must be an array.');
  if (state.currentCard && !ids.has(state.currentCard)) die(`Current card missing from manifest: ${state.currentCard}`);
  if (state.lastCompletedCard && !ids.has(state.lastCompletedCard)) die(`Last completed card missing from manifest: ${state.lastCompletedCard}`);
  if (state.nextAuthorizedCard && !ids.has(state.nextAuthorizedCard)) die(`Next authorized card missing from manifest: ${state.nextAuthorizedCard}`);
  // After a card is DONE there is intentionally no current WIP card while the owner authorizes the next one.
  if (state.currentCardStatus === 'READY_FOR_OWNER_AUTHORIZATION' && state.currentCard == null && !state.lastCompletedCard) die('Initial authorization-ready state needs a currentCard.');
  const seen = new Set();
  for (const event of events) {
    if (!event.eventId || seen.has(event.eventId)) die(`Missing or duplicate eventId: ${event.eventId ?? '(none)'}`);
    seen.add(event.eventId);
    if (event.cardId && !ids.has(event.cardId)) die(`Event references unknown card: ${event.cardId}`);
  }
  console.log(`PASS: state valid; ${events.length} event(s); current card ${state.currentCard ?? 'none'} (${state.currentCardStatus}).`);
} else if (command === 'record') {
  const i = args.indexOf('--event-file');
  if (i < 0 || !args[i + 1]) die('Use --event-file <workspace-relative-json-path>.');
  const event = readJson(safeRepoFile(args[i + 1]));
  const state = readJson(STATE_PATH);
  const manifest = readJson(MANIFEST_PATH);
  const cardIds = new Set(manifest.cards.map((c) => c.id));
  const events = loadEvents();
  const previousIds = new Set(events.map((e) => e.eventId));

  for (const field of ['eventId', 'timestamp', 'type', 'summary']) if (!event[field]) die(`Event missing required field: ${field}`);
  if (previousIds.has(event.eventId)) die(`Event already recorded: ${event.eventId}`);
  if (!EVENT_TYPES.has(event.type)) die(`Unsupported event type: ${event.type}`);
  if (!CARD_STATUSES.has(event.status)) die(`Unsupported status: ${event.status}`);
  const requiredStatus = {
    CHECKPOINT: null,
    CARD_STARTED: 'IN_PROGRESS',
    CARD_BLOCKED: 'BLOCKED',
    CARD_READY_FOR_QA: 'READY_FOR_QA',
    CARD_AWAITING_OWNER_APPROVAL: 'AWAITING_OWNER_APPROVAL',
    CARD_COMPLETED: 'DONE',
    OWNER_AUTHORIZED: 'IN_PROGRESS',
  }[event.type];
  if (requiredStatus && event.status !== requiredStatus) die(`${event.type} must use status ${requiredStatus}.`);
  if (event.type === 'CHECKPOINT' && event.status === 'DONE') die('CHECKPOINT cannot mark a card DONE; use CARD_COMPLETED with evidence.');
  if (!event.cardId || !cardIds.has(event.cardId)) die(`Unknown/missing cardId: ${event.cardId}`);
  if (!Array.isArray(event.tests) || !Array.isArray(event.changedPaths) || !Array.isArray(event.blockers)) die('changedPaths, tests and blockers must be arrays.');
  for (const test of event.tests) {
    if (!test.command || !['PASS', 'FAIL', 'BLOCKED', 'NOT_RUN'].includes(test.result)) die('Every test needs an exact command and a valid result.');
    if (test.result === 'PASS' && test.evidencePath) safeRepoFile(test.evidencePath);
    if (test.result === 'PASS' && !test.evidencePath) die(`PASS test is missing evidencePath: ${test.command}`);
  }
  if (event.qaReportPath) safeRepoFile(event.qaReportPath);
  if (event.ownerApprovalPath) safeRepoFile(event.ownerApprovalPath);
  for (const p of event.changedPaths) safeRepoFile(p, false);
  if (event.commitSha && !/^[0-9a-f]{7,40}$/i.test(event.commitSha)) die('commitSha must be a Git SHA or null.');

  if (event.type === 'OWNER_AUTHORIZED') {
    if (!event.ownerApprovalPath) die('OWNER_AUTHORIZED requires a written ownerApprovalPath.');
    if (state.currentCard && event.cardId !== state.currentCard) die(`Owner authorization must match the current pending card ${state.currentCard}.`);
    if (state.currentCard && state.currentCardStatus !== 'AWAITING_OWNER_APPROVAL' && state.currentCardStatus !== 'READY_FOR_OWNER_AUTHORIZATION') die('Cannot authorize a new card while another card is active.');
    if (!state.currentCard && state.currentCardStatus !== 'READY_FOR_OWNER_AUTHORIZATION') die('Cannot authorize a card while the execution state is not awaiting owner authorization.');
  } else if (state.currentCard !== event.cardId) {
    die(`WIP=1 violation: state current card is ${state.currentCard}, event card is ${event.cardId}.`);
  }
  if (event.status === 'DONE') {
    if (!event.commitSha) die('DONE requires a commitSha.');
    if (!event.tests.length || event.tests.some((t) => t.result !== 'PASS' || !t.evidencePath)) die('DONE requires every required test to have PASS plus an evidence file.');
    if (!event.qaReportPath) die('DONE requires an independent QA report path.');
    if (!event.ownerApprovalPath) die('DONE requires written owner approval evidence.');
    if (event.blockers.length) die('DONE cannot contain unresolved blockers.');
  }

  const next = { ...state, updatedAt: event.timestamp, currentCardStatus: event.status, openBlockers: event.blockers };
  if (event.type === 'OWNER_AUTHORIZED') {
    next.currentCard = event.cardId;
    next.state = 'IN_PROGRESS';
    next.currentCardStatus = 'IN_PROGRESS';
    next.ownerAuthorization = `Owner authorization is recorded at ${event.ownerApprovalPath}.`;
  } else if (event.status === 'DONE') {
    next.lastCompletedCard = event.cardId;
    next.lastCommitSha = event.commitSha;
    next.currentCard = null;
    next.currentCardStatus = 'READY_FOR_OWNER_AUTHORIZATION';
    next.nextAuthorizedCard = null;
    next.state = 'AWAITING_OWNER_AUTHORIZATION';
    next.ownerAuthorization = `Card ${event.cardId} completed with evidence. Owner authorization is required before the next card.`;
  } else {
    next.state = {
      BLOCKED: 'BLOCKED',
      READY_FOR_QA: 'READY_FOR_QA',
      AWAITING_OWNER_APPROVAL: 'AWAITING_OWNER_APPROVAL',
      IN_PROGRESS: 'IN_PROGRESS',
      READY_FOR_OWNER_AUTHORIZATION: 'AWAITING_OWNER_AUTHORIZATION',
    }[event.status] ?? 'IN_PROGRESS';
  }
  const normalizedEvent = { ...event, commitSha: event.commitSha ?? null, recordedAt: new Date().toISOString() };
  fs.appendFileSync(EVENTS_PATH, `${JSON.stringify(normalizedEvent)}\n`, 'utf8');
  fs.writeFileSync(STATE_PATH, `${JSON.stringify(next, null, 2)}\n`, 'utf8');
  fs.writeFileSync(path.join(EXEC, 'EXECUTION-STATE.md'), stateMarkdown(next), 'utf8');
  console.log(`PASS: recorded ${event.eventId}; ${event.cardId} -> ${next.currentCardStatus}.`);
} else {
  die(`Unknown command: ${command}`);
}
