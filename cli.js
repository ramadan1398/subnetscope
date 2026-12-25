#!/usr/bin/env node
// SubnetScope CLI — same pure core as the web UI, for terminals and CI.
//   node cli.js list [--min-health 80]     node cli.js subnet 64
//   node cli.js alerts [--min-health 50]   node cli.js epoch 360
//   node cli.js export csv|json
// Exit code 1 when `alerts` finds breaches, so it can gate a CI job.
const { healthScore, epochInfo, alertCheck, toCsv, gradeSummary } = require('./lib/health');
const REGISTRY = 'https://api.metagraph.sh/api/v1/subnets?limit=200';
const RPC = 'https://bittensor-finney.api.onfinality.io/public';
const arg = (name, dflt) => { const i = process.argv.indexOf('--' + name);
  return i > -1 ? Number(process.argv[i + 1]) : dflt; };

async function subnets() {
  const r = await fetch(REGISTRY); if (!r.ok) throw new Error('registry HTTP ' + r.status);
  const d = await r.json();
  return (d.data.subnets || []).map(s => ({ ...s, health: healthScore(s) }));
}
async function block() {
  const post = async (method, params) => (await (await fetch(RPC, { method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }) })).json()).result;
  const head = await post('chain_getFinalizedHead', []);
  return parseInt((await post('chain_getHeader', [head])).number, 16);
}

(async () => {
  const [cmd, param] = process.argv.slice(2);
  if (cmd === 'epoch') { const b = await block();
    const e = epochInfo(b, Number(param) || 360);
    return console.log(`block ${b} · ${e.blocksUntilNext} blocks (~${Math.round(e.secondsUntilNext / 60)} min) to next epoch (tempo ${e.tempo})`); }
  const list = await subnets();
  if (cmd === 'list') {
    const min = arg('min-health', 0);
    console.log(`${list.length} subnets · average health ${gradeSummary(list).averageHealth}`);
    for (const s of list.filter(s => s.health.total >= min).sort((a, b) => b.health.total - a.health.total).slice(0, 30))
      console.log(`sn${String(s.netuid).padEnd(4)} ${String(s.health.total).padStart(3)} ${s.health.grade}  ${s.name || ''}`);
  } else if (cmd === 'subnet') {
    const s = list.find(x => x.netuid === Number(param));
    if (!s) { console.error(`netuid ${param} not found`); process.exit(2); }
    console.log(`sn${s.netuid} ${s.name || ''} — health ${s.health.total} ${s.health.grade}, ${s.participant_count} neurons, tempo ${s.tempo}, readiness ${s.integration_readiness}, status ${s.status}`);
    for (const p of s.health.parts) console.log(`  ${p.name.padEnd(24)} ${String(p.score).padStart(3)}/100 × ${p.weight}%  ${p.detail}`);
    if (s.docs_url) console.log('  docs:', s.docs_url);
    if (s.source_repo) console.log('  repo:', s.source_repo);
  } else if (cmd === 'alerts') {
    const alerts = alertCheck(list, { minHealth: arg('min-health', 50),
      minReadiness: arg('min-readiness', 0), maxGaps: arg('max-gaps', 99) });
    for (const a of alerts) console.log(`ALERT sn${a.netuid} ${a.name}: ${a.reasons.join('; ')}`);
    console.log(`${alerts.length} subnet(s) breaching thresholds`);
    process.exit(alerts.length ? 1 : 0);
  } else if (cmd === 'export') {
    process.stdout.write(param === 'json' ? JSON.stringify(list, null, 2) + '\n' : toCsv(list));
  } else {
    console.log('Usage: node cli.js list|subnet <netuid>|alerts|epoch [tempo]|export csv|json [--min-health N]');
  }
})().catch(e => { console.error('error:', e.message); process.exit(2); });
