// Subnet health scoring + incentive-mechanism simulation helpers.
// Pure functions, unit-tested in test/health.test.js.

function clamp(x, lo, hi) { return Math.min(hi, Math.max(lo, x)); }

// Health score 0..100 from live registry fields (metagraph.sh subnet record).
// Transparent weighted rubric, every component returned for the UI.
function healthScore(s) {
  const parts = [];
  const add = (name, score, weight, detail) =>
    parts.push({ name, score: Math.round(clamp(score, 0, 100)), weight, detail });

  add('Participants', s.participant_count >= 256 ? 100 : (s.participant_count || 0) / 2.56, 25,
    `${s.participant_count ?? '?'} neurons registered`);
  add('Integration readiness', s.integration_readiness ?? 0, 25,
    `registry readiness ${s.integration_readiness ?? '?'}/100`);
  add('Surface coverage', s.surface_count ? clamp(s.surface_count * 2, 0, 100) : 0, 15,
    `${s.surface_count ?? 0} public surfaces, ${s.probed_surface_count ?? 0} probed`);
  add('Curation', s.curation_level === 'maintainer-reviewed' ? 100
    : s.curation_level === 'community' ? 60 : 30, 15, `curation: ${s.curation_level ?? 'unknown'}`);
  const gaps = s.gap_count ?? 0;
  add('Registry gaps', 100 - gaps * 20, 10, `${gaps} known registry gap(s)`);
  add('Docs & repo', (s.docs_url ? 50 : 0) + (s.source_repo ? 50 : 0), 10,
    [s.docs_url && 'docs', s.source_repo && 'source repo'].filter(Boolean).join(' + ') || 'none listed');

  const total = parts.reduce((a, p) => a + p.score * p.weight, 0) / 100;
  return { total: Math.round(total), grade: total >= 80 ? 'A' : total >= 65 ? 'B' : total >= 50 ? 'C' : total >= 35 ? 'D' : 'F', parts };
}

// --- Incentive mechanism simulation (Yuma-consensus style, simplified) ---
// Validators submit weights w[v][m]; stake-weighted consensus per miner is the
// kappa-quantile of validator weights; weights above consensus are clipped;
// incentive = normalized clipped stake-weighted sum. This mirrors the shape of
// Bittensor's mechanism for developer testing — it is a teaching simulator,
// not a bit-exact reimplementation of the on-chain Yuma algorithm.
function simulateIncentive({ stakes, weights, kappa = 0.5 }) {
  const V = stakes.length, M = weights[0].length;
  const totalStake = stakes.reduce((a, b) => a + b, 0);
  if (!V || !M || totalStake <= 0) throw new Error('need validators, miners, positive stake');
  const consensus = [], incentiveRaw = new Array(M).fill(0);
  for (let m = 0; m < M; m++) {
    const pairs = stakes.map((s, v) => [weights[v][m], s]).sort((a, b) => a[0] - b[0]);
    let acc = 0, c = pairs[pairs.length - 1][0];
    for (const [w, s] of pairs) { acc += s / totalStake; if (acc >= kappa) { c = w; break; } }
    consensus.push(c);
    for (let v = 0; v < V; v++) incentiveRaw[m] += (stakes[v] / totalStake) * Math.min(weights[v][m], c);
  }
  const sum = incentiveRaw.reduce((a, b) => a + b, 0);
  const incentive = incentiveRaw.map(x => (sum > 0 ? x / sum : 0));
  // Validator dividends: agreement with consensus, stake-weighted.
  const dividendsRaw = stakes.map((s, v) => {
    let agree = 0;
    for (let m = 0; m < M; m++) agree += Math.min(weights[v][m], consensus[m]) * incentive[m];
    return (s / totalStake) * agree;
  });
  const dSum = dividendsRaw.reduce((a, b) => a + b, 0);
  const dividends = dividendsRaw.map(x => (dSum > 0 ? x / dSum : 0));
  return { consensus, incentive, dividends };
}

// Epoch timing: tempo blocks per epoch, 12s block time on finney.
function epochInfo(block, tempo) {
  const into = block % tempo;
  return { block, tempo, blocksIntoEpoch: into, blocksUntilNext: tempo - into,
    secondsUntilNext: (tempo - into) * 12, epoch: Math.floor(block / tempo) };
}

// Deregistration risk heuristic for a miner uid: bottom incentive + full subnet.
function deregRisk({ incentiveRank, participants, maxParticipants = 256, immunityBlocksLeft = 0 }) {
  if (immunityBlocksLeft > 0) return { level: 'immune', detail: `${immunityBlocksLeft} immunity blocks left` };
  if (participants < maxParticipants) return { level: 'low', detail: 'subnet not full, no pruning pressure' };
  const pct = incentiveRank / participants;
  if (pct > 0.9) return { level: 'high', detail: 'bottom 10% incentive on a full subnet' };
  if (pct > 0.75) return { level: 'medium', detail: 'bottom quartile incentive on a full subnet' };
  return { level: 'low', detail: 'incentive rank safely above pruning zone' };
}



// Alert threshold checker: flag subnets breaching developer-set thresholds.
// Pure function so the same check runs in UI, API, CLI and CI.
function alertCheck(subnets, { minHealth = 50, minReadiness = 0, maxGaps = 99, onlyActive = true } = {}) {
  const alerts = [];
  for (const s of subnets) {
    const h = s.health || healthScore(s);
    if (onlyActive && s.status && s.status !== 'active') continue;
    const reasons = [];
    if (h.total < minHealth) reasons.push(`health ${h.total} < ${minHealth}`);
    if ((s.integration_readiness ?? 0) < minReadiness) reasons.push(`readiness ${s.integration_readiness ?? '?'} < ${minReadiness}`);
    if ((s.gap_count ?? 0) > maxGaps) reasons.push(`${s.gap_count} registry gaps > ${maxGaps}`);
    if (reasons.length) alerts.push({ netuid: s.netuid, name: s.name || '', health: h.total, grade: h.grade, reasons });
  }
  return alerts.sort((a, b) => a.health - b.health);
}

const csvCell = v => { const t = String(v ?? ''); return /[",\n]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t; };
function toCsv(subnets) {
  const head = ['netuid','name','health','grade','participants','tempo','readiness','surfaces','probed','curation','gaps','status','docs_url','source_repo'];
  const rows = subnets.map(s => { const h = s.health || healthScore(s);
    return [s.netuid, s.name, h.total, h.grade, s.participant_count, s.tempo, s.integration_readiness,
      s.surface_count, s.probed_surface_count, s.curation_level, s.gap_count, s.status, s.docs_url, s.source_repo].map(csvCell).join(','); });
  return head.join(',') + '\n' + rows.join('\n') + '\n';
}

function gradeSummary(subnets) {
  const g = { A:0, B:0, C:0, D:0, F:0 }; let sum = 0;
  for (const s of subnets) { const h = s.health || healthScore(s); g[h.grade]++; sum += h.total; }
  return { count: subnets.length, averageHealth: subnets.length ? Math.round(sum / subnets.length) : 0, grades: g };
}

module.exports = { healthScore, simulateIncentive, epochInfo, deregRisk, clamp, alertCheck, toCsv, gradeSummary };
