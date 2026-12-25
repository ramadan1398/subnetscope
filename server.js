// SubnetScope — Bittensor subnet health dashboard + miner/validator testing helper.
// Node stdlib only. Real data: metagraph.sh registry API (no key) + public
// finney RPC (OnFinality). Simulated fallback is labelled in every response.
const http = require('http');
const fs = require('fs');
const path = require('path');
const { healthScore, simulateIncentive, epochInfo, deregRisk } = require('./lib/health');

const PORT = process.env.PORT || 4173;
const REGISTRY = 'https://api.metagraph.sh/api/v1/subnets?limit=200';
const RPC = 'https://bittensor-finney.api.onfinality.io/public';
let cache = { at: 0, data: null };

const FALLBACK = { simulated: true, subnets: [
  { netuid: 1, name: 'Apex (simulated fallback)', participant_count: 256, tempo: 99, integration_readiness: 96, surface_count: 48, probed_surface_count: 14, curation_level: 'maintainer-reviewed', gap_count: 1, docs_url: 'https://docs.macrocosmos.ai', source_repo: 'https://github.com/macrocosm-os/apex', status: 'active', description: 'Fallback record shown only when the live registry is unreachable.' },
]};

async function fetchJson(url, opts = {}, ms = 12000) {
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), ms);
  try { const r = await fetch(url, { ...opts, signal: ctl.signal }); if (!r.ok) throw new Error('HTTP ' + r.status); return await r.json(); }
  finally { clearTimeout(t); }
}

async function subnets() {
  if (Date.now() - cache.at < 60000 && cache.data) return cache.data;
  try {
    const d = await fetchJson(REGISTRY);
    const list = (d.data.subnets || []).map(s => ({ ...s, health: healthScore(s) }));
    cache = { at: Date.now(), data: { simulated: false, source: 'api.metagraph.sh (live registry)', generated_at: d.data.generated_at, count: list.length, subnets: list } };
  } catch (e) {
    cache = { at: Date.now(), data: { ...FALLBACK, source: 'SIMULATED fallback — live registry unreachable: ' + e.message,
      subnets: FALLBACK.subnets.map(s => ({ ...s, health: healthScore(s) })), count: 1 } };
  }
  return cache.data;
}

async function chainHead() {
  const head = await fetchJson(RPC, { method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'chain_getFinalizedHead', params: [] }) });
  const hdr = await fetchJson(RPC, { method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'chain_getHeader', params: [head.result] }) });
  return { hash: head.result, block: parseInt(hdr.result.number, 16), source: 'finney public RPC (OnFinality), read-only' };
}

const json = (res, code, obj) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(obj)); };

const server = http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x');
  try {
    if (u.pathname === '/api/subnets') return json(res, 200, await subnets());
    if (u.pathname === '/api/chain') return json(res, 200, await chainHead());
    if (u.pathname === '/api/epoch') {
      const tempo = clampInt(u.searchParams.get('tempo'), 360, 1, 100000);
      const head = await chainHead();
      return json(res, 200, { ...epochInfo(head.block, tempo), hash: head.hash });
    }
    if (u.pathname === '/api/simulate' && req.method === 'POST') {
      let body = ''; for await (const c of req) body += c;
      const { stakes, weights, kappa } = JSON.parse(body || '{}');
      return json(res, 200, { simulated: true, note: 'Yuma-style teaching simulator, not bit-exact on-chain algorithm',
        ...simulateIncentive({ stakes, weights, kappa: kappa ?? 0.5 }) });
    }
    if (u.pathname === '/api/dereg-risk') {
      return json(res, 200, deregRisk({
        incentiveRank: clampInt(u.searchParams.get('rank'), 1, 1, 100000),
        participants: clampInt(u.searchParams.get('participants'), 256, 1, 100000),
        immunityBlocksLeft: clampInt(u.searchParams.get('immunity'), 0, 0, 1000000) }));
    }
    const file = u.pathname === '/' ? 'index.html' : u.pathname.slice(1);
    const fp = path.join(__dirname, 'public', path.basename(file));
    if (fs.existsSync(fp)) {
      res.writeHead(200, { 'content-type': fp.endsWith('.js') ? 'text/javascript' : 'text/html' });
      return res.end(fs.readFileSync(fp));
    }
    json(res, 404, { error: 'not found' });
  } catch (e) { json(res, 500, { error: e.message }); }
});
function clampInt(v, dflt, lo, hi) { const n = parseInt(v, 10); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : dflt; }
if (require.main === module) server.listen(PORT, () => console.log(`SubnetScope http://localhost:${PORT}`));
module.exports = server;
