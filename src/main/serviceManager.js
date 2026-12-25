'use strict';

const { spawn } = require('child_process');

function runPs(script, timeoutMs = 15000) {
  return new Promise((resolve) => {
    let stdout = '';
    let stderr = '';
    let done = false;
    const child = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', script], { windowsHide: true, shell: false });
    const timer = setTimeout(() => { if (!done) { done = true; try { child.kill(); } catch (_) {} resolve({ code: -1, stdout, stderr: 'Timed out' }); } }, timeoutMs);
    child.stdout.on('data', (c) => { stdout += c.toString('utf8'); });
    child.stderr.on('data', (c) => { stderr += c.toString('utf8'); });
    child.on('error', (err) => { if (!done) { done = true; clearTimeout(timer); resolve({ code: -1, stdout, stderr: err.message }); } });
    child.on('close', (code) => { if (!done) { done = true; clearTimeout(timer); resolve({ code: code ?? 0, stdout, stderr }); } });
  });
}

async function listServices() {
  const script = `
Get-Service | Sort-Object DisplayName | ForEach-Object {
  [PSCustomObject]@{
    name = [string]$_.Name
    displayName = [string]$_.DisplayName
    status = [string]$_.Status
    startType = [string]$_.StartType
  }
} | ConvertTo-Json -Compress -Depth 2
`;
  const res = await runPs(script);
  if (res.code !== 0 && !res.stdout.trim()) throw new Error(res.stderr.trim() || 'Failed to list services');
  const parsed = res.stdout.trim() ? JSON.parse(res.stdout.trim()) : [];
  return Array.isArray(parsed) ? parsed : [parsed];
}

async function controlService(name, action) {
  const allowed = { start: 'Start-Service', stop: 'Stop-Service', restart: 'Restart-Service' };
  const cmd = allowed[action];
  if (!cmd) throw new Error(`Unsupported action: ${action}`);
  const b64 = Buffer.from(String(name), 'utf8').toString('base64');
  const script = `
$n = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String('${b64}'))
${cmd} -Name $n -ErrorAction Stop
`;
  const res = await runPs(script, 20000);
  if (res.code !== 0) throw new Error(res.stderr.trim() || `Failed to ${action} ${name}. Try running as Administrator.`);
  return { ok: true };
}

module.exports = { listServices, controlService };
