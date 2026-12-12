// n8n Code node: "Build Page" (mode: run once for all items)
// Input: the venue_status row (Data table get, limit 1, Always Output Data on).
// Output: { html } for a Respond to Webhook node.

// ===== EDIT YOUR EVENT HERE =====
const EVENT = {
  pre: 'Your Org presents',
  name: 'YOUR EVENT',
  when: 'Doors from 20:00',
  timeZone: 'Europe/London',
  refreshSeconds: 60
};
const STATES = {
  OPEN:   { cls: 'open',   msg: 'If you have a ticket, we have capacity to welcome you.' },
  FULL:   { cls: 'full',   msg: "We're at capacity right now. Check back here for updates." },
  CLOSED: { cls: 'closed', msg: 'The venue is closed right now. Come back during opening hours.' }
};
const C = { brand: '#222222', accent: '#ffffff', alert: '#d93025', ink: '#1C1C1C', dark: '#0a0a0a', ok: '#1fb35a' };
// ================================

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const row = $input.first().json || {};
const raw = String(row.status || 'OPEN').toUpperCase();
const status = STATES[raw] ? raw : 'OPEN';
const state = STATES[status];

const t = row.updated_at ? new Date(row.updated_at) : new Date();
const updated = t.toLocaleString('en-GB', {
  timeZone: EVENT.timeZone, weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
});

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="refresh" content="${EVENT.refreshSeconds}">
<title>${esc(EVENT.name)}: venue status</title>
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px;
    font-family:Arial,Helvetica,sans-serif;background:linear-gradient(180deg,${C.brand} 0 50%,${C.dark} 50% 100%)}
  .card{width:100%;max-width:560px;border:4px solid ${C.accent};background:#fff;text-align:center;overflow:hidden}
  .head{background:${C.brand};padding:22px 16px 26px;
    background-image:repeating-linear-gradient(45deg,rgba(255,255,255,.06) 0 12px,transparent 12px 24px)}
  .pre{color:#fff;font-size:11px;letter-spacing:3px;font-weight:700;text-transform:uppercase}
  .name{color:${C.accent};font-size:clamp(26px,8vw,40px);font-weight:900;line-height:1.05;margin-top:6px;text-shadow:3px 3px 0 ${C.alert}}
  .when{color:#fff;font-size:12px;letter-spacing:2px;margin-top:8px;font-weight:700;text-transform:uppercase}
  .body{padding:30px 24px 26px}
  .label{font-size:13px;font-weight:900;letter-spacing:3px;color:${C.brand};text-transform:uppercase}
  .status{font-size:clamp(64px,18vw,110px);font-weight:900;line-height:1;margin:10px 0 18px;letter-spacing:-2px}
  .open .status{color:${C.dark}} .full .status{color:${C.alert}} .closed .status{color:#555}
  .dot{display:inline-block;width:.22em;height:.22em;border-radius:50%;vertical-align:middle;margin-right:.12em;transform:translateY(-.08em)}
  .open .dot{background:${C.ok};box-shadow:0 0 0 6px rgba(31,179,90,.18);animation:pulse 2s infinite}
  .full .dot{background:${C.alert}} .closed .dot{background:#999}
  @keyframes pulse{50%{box-shadow:0 0 0 12px rgba(31,179,90,0)}}
  .msg{font-size:19px;line-height:1.5;color:${C.ink};font-weight:700;max-width:420px;margin:0 auto}
  .meta{margin-top:18px;font-size:12px;color:#666}
</style>
</head>
<body>
  <div class="card ${state.cls}">
    <div class="head">
      <div class="pre">${esc(EVENT.pre)}</div>
      <div class="name">${esc(EVENT.name)}</div>
      <div class="when">${esc(EVENT.when)}</div>
    </div>
    <div class="body">
      <div class="label">Venue status</div>
      <div class="status"><span class="dot"></span>${status}</div>
      <p class="msg">${esc(state.msg)}</p>
      <p class="meta">Last updated ${esc(updated)} · this page refreshes every minute</p>
    </div>
  </div>
</body>
</html>`;

return [{ json: { html } }];
