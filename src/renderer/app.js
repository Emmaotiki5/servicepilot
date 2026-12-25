'use strict';
const api = window.servicePilot;
const state = { items: [], filter: 'all' };
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
function toast(msg, type = 'info') { const el = document.createElement('div'); el.className = `toast ${type}`; el.textContent = msg; $('toastStack').appendChild(el); setTimeout(() => el.remove(), 3500); }

async function load() {
  try {
    state.items = await api.list();
    $('stTotal').textContent = state.items.length;
    $('stRun').textContent = state.items.filter((x) => x.status === 'Running').length;
    $('stStop').textContent = state.items.filter((x) => x.status === 'Stopped').length;
    $('stAuto').textContent = state.items.filter((x) => x.startType === 'Automatic').length;
    render();
  } catch (e) { toast(e.message, 'err'); }
}

function render() {
  const q = $('searchInput').value.trim().toLowerCase();
  const rows = state.items.filter((s) => {
    if (state.filter === 'Running' && s.status !== 'Running') return false;
    if (state.filter === 'Stopped' && s.status !== 'Stopped') return false;
    if (state.filter === 'Automatic' && s.startType !== 'Automatic') return false;
    if (q) return s.name.toLowerCase().includes(q) || s.displayName.toLowerCase().includes(q);
    return true;
  });
  $('tbody').innerHTML = rows.map((s) => `
    <tr>
      <td><strong>${esc(s.displayName)}</strong></td>
      <td class="mono">${esc(s.name)}</td>
      <td><span class="badge ${s.status === 'Running' ? 'b-run' : 'b-stop'}">${esc(s.status)}</span></td>
      <td><span class="badge ${s.startType === 'Automatic' ? 'b-auto' : ''}">${esc(s.startType)}</span></td>
      <td class="right"><div class="actions">
        ${s.status !== 'Running' ? `<button class="btn btn-ok btn-xs" data-act="start" data-n="${esc(s.name)}">Start</button>` : `<button class="btn btn-danger btn-xs" data-act="stop" data-n="${esc(s.name)}">Stop</button><button class="btn btn-ghost btn-xs" data-act="restart" data-n="${esc(s.name)}">Restart</button>`}
      </div></td>
    </tr>`).join('') || '<tr><td colspan="5" class="empty">No matching services.</td></tr>';

  $('tbody').querySelectorAll('[data-act]').forEach((b) => b.addEventListener('click', async () => {
    try { await api.control(b.dataset.n, b.dataset.act); toast(`${b.dataset.act}: ${b.dataset.n}`, 'ok'); load(); } catch (e) { toast(e.message, 'err'); }
  }));
}

document.addEventListener('DOMContentLoaded', () => {
  $('refreshBtn').addEventListener('click', load);
  $('searchInput').addEventListener('input', render);
  $('filterPills').querySelectorAll('.pill').forEach((p) => p.addEventListener('click', () => {
    $('filterPills').querySelectorAll('.pill').forEach((x) => x.classList.remove('active'));
    p.classList.add('active'); state.filter = p.dataset.f; render();
  }));
  load();
});
