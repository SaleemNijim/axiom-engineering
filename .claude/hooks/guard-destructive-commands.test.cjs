const { spawnSync } = require('node:child_process');
const path = require('node:path');
const hook = path.join(__dirname, 'guard-destructive-commands.cjs');

const cases = [
  [{ tool_name: 'Bash', tool_input: { command: 'git status --short' } }, false],
  [{ tool_name: 'Bash', tool_input: { command: 'pnpm test' } }, false],
  [{ tool_name: 'Bash', tool_input: { command: 'rm -rf project' } }, true],
  [{ tool_name: 'Bash', tool_input: { command: 'rm -r -f project' } }, true],
  [{ tool_name: 'Bash', tool_input: { command: 'git reset --hard HEAD' } }, true],
  [{ tool_name: 'Bash', tool_input: { command: 'git clean -fdx' } }, true],
  [{ tool_name: 'PowerShell', tool_input: { command: 'Remove-Item C:\\temp -Recurse -Force' } }, true],
  [{ tool_name: 'PowerShell', tool_input: { command: 'Remove-Item C:\\temp -Force -Recurse' } }, true],
  [{ tool_name: 'PowerShell', tool_input: { command: 'Remove-Item .\\temp -Force' } }, false],
  [{ tool_name: 'Bash', tool_input: { command: 'terraform destroy -auto-approve' } }, true],
  [{ tool_name: 'Bash', tool_input: { command: 'supabase db reset' } }, true],
  [{ tool_name: 'Bash', tool_input: { command: 'rm file.txt' } }, false],
];

for (const [input, shouldBlock] of cases) {
  const result = spawnSync(process.execPath, [hook], { input: JSON.stringify(input), encoding: 'utf8' });
  if (result.status !== 0) throw new Error(`Unexpected exit for ${input.tool_input.command}: ${result.status}`);
  const output = result.stdout ? JSON.parse(result.stdout) : null;
  const blocked = output?.hookSpecificOutput?.permissionDecision === 'deny';
  if (blocked !== shouldBlock) throw new Error(`Expected blocked=${shouldBlock} for ${input.tool_input.command}, got ${blocked}`);
}

const malformed = spawnSync(process.execPath, [hook], { input: '{not-json', encoding: 'utf8' });
if (malformed.status !== 2) throw new Error(`Malformed payload must fail closed; got exit ${malformed.status}`);

console.log(`PASS: ${cases.length} command cases + malformed-payload fail-closed case`);
