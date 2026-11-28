import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CLI = path.join(ROOT, 'scripts', 'axiom-state.mjs');
const eventPath = path.join(ROOT, '.axiom', 'invalid-done-event.json');
fs.mkdirSync(path.dirname(eventPath), { recursive: true });
const event = {
  eventId: 'test-invalid-done-event',
  timestamp: new Date().toISOString(),
  type: 'CARD_COMPLETED',
  cardId: 'M0-P1',
  status: 'DONE',
  summary: 'Intentional negative test: should not allow a completion without evidence.',
  commitSha: null,
  changedPaths: [],
  tests: [],
  blockers: [],
};
fs.writeFileSync(eventPath, JSON.stringify(event, null, 2));
try {
  const result = spawnSync(process.execPath, [CLI, 'record', '--event-file', path.relative(ROOT, eventPath)], {
    cwd: ROOT, encoding: 'utf8', windowsHide: true,
  });
  assert.notEqual(result.status, 0, 'invalid DONE event must be rejected');
  assert.match(result.stderr, /DONE requires a commitSha/);
  const validate = spawnSync(process.execPath, [CLI, 'validate'], { cwd: ROOT, encoding: 'utf8', windowsHide: true });
  assert.equal(validate.status, 0, validate.stderr);

  // A completed card intentionally leaves no active WIP card while awaiting owner authorization.
  const statePath = path.join(ROOT, 'DOCS_ROOT', '03-PRODUCT', 'IMPLEMENTATION', 'EXECUTION', 'EXECUTION-STATE.json');
  const originalState = fs.readFileSync(statePath, 'utf8');
  try {
    const completed = JSON.parse(originalState);
    completed.state = 'AWAITING_OWNER_AUTHORIZATION';
    completed.currentCard = null;
    completed.currentCardStatus = 'READY_FOR_OWNER_AUTHORIZATION';
    completed.lastCompletedCard = 'M0-P1';
    completed.lastCommitSha = '0123456789abcdef01234567';
    fs.writeFileSync(statePath, `${JSON.stringify(completed, null, 2)}\n`);
    const completedStateCheck = spawnSync(process.execPath, [CLI, 'validate'], { cwd: ROOT, encoding: 'utf8', windowsHide: true });
    assert.equal(completedStateCheck.status, 0, completedStateCheck.stderr);
  } finally {
    fs.writeFileSync(statePath, originalState);
  }
} finally {
  fs.rmSync(eventPath, { force: true });
}
console.log('PASS: rejects DONE without evidence; validates a completed-card state with no active WIP card; restores the original state.');
