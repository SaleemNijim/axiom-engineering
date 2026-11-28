#!/usr/bin/env node
// Claude Code PreToolUse guard. Blocks selected high-risk destructive shell patterns.
// This is a defense-in-depth guard, not a complete shell parser or the only safety boundary.
const fs = require('node:fs');

let input = '';
try {
  input = fs.readFileSync(0, 'utf8');
} catch (error) {
  process.stderr.write(`Axiom guard could not read hook input: ${error.message}\n`);
  process.exit(2);
}

let payload;
try {
  payload = JSON.parse(input);
} catch (error) {
  process.stderr.write(`Axiom guard received invalid hook JSON: ${error.message}\n`);
  process.exit(2);
}

if (!payload || typeof payload !== 'object' || typeof payload.tool_name !== 'string') {
  process.stderr.write('Axiom guard received an incomplete hook payload.\n');
  process.exit(2);
}

const tool = payload.tool_name;
const rawCommand = payload.tool_input?.command;
if (!['Bash', 'PowerShell'].includes(tool)) process.exit(0);
if (typeof rawCommand !== 'string' || !rawCommand.trim()) {
  process.stderr.write('Axiom guard received a shell tool call without a command.\n');
  process.exit(2);
}

const command = rawCommand.replace(/\s+/g, ' ').trim().toLowerCase();
const hasFlag = (flags, shortFlag, longFlag) =>
  flags.some((flag) => flag === longFlag || (flag.startsWith('-') && !flag.startsWith('--') && flag.length <= 4 && flag.slice(1).includes(shortFlag)));

function containsRecursiveForce(programPattern, recursiveLong, forceLong) {
  const pattern = new RegExp(`(?:^|[;&|])\\s*(?:sudo\\s+)?${programPattern}\\b([^;&|]*)`, 'gi');
  for (const match of command.matchAll(pattern)) {
    const flags = (match[1].match(/(?:^|\s)(--?[a-z][a-z-]*)/gi) || []).map((flag) => flag.trim());
    const recursive = hasFlag(flags, 'r', recursiveLong);
    const force = hasFlag(flags, 'f', forceLong);
    if (recursive && force) return true;
  }
  return false;
}

const dangerous = [
  containsRecursiveForce('rm', '--recursive', '--force'),
  containsRecursiveForce('remove-item', '-recurse', '-force'),
  /(?:^|[;&|])\s*(?:rmdir|rd|del)\b[^;&|]*(?:\s\/s\b|\s\/q\b)/i.test(command),
  /(?:^|[;&|])\s*git\s+clean\b[^;&|]*-[a-z]*f[a-z]*/i.test(command),
  /(?:^|[;&|])\s*git\s+reset\b[^;&|]*--hard\b/i.test(command),
  /(?:^|[;&|])\s*supabase\s+db\s+reset\b/i.test(command),
  /(?:^|[;&|])\s*terraform\s+destroy\b/i.test(command),
];

if (dangerous.some(Boolean)) {
  process.stdout.write(JSON.stringify({
    hookSpecificOutput: {
      hookEventName: 'PreToolUse',
      permissionDecision: 'deny',
      permissionDecisionReason: 'Axiom safety guard blocked a selected destructive command pattern. Use a non-destructive alternative or obtain an owner-approved recovery procedure.',
    },
  }));
}
