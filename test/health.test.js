const { test } = require('node:test');
const assert = require('node:assert');
const { healthScore, simulateIncentive, epochInfo, deregRisk } = require('../lib/health');

test('health score bounds and grade', () => {
  const good = healthScore({ participant_count: 256, integration_readiness: 96, surface_count: 48, probed_surface_count: 14, curation_level: 'maintainer-reviewed', gap_count: 1, docs_url: 'x', source_repo: 'y' });
  assert.ok(good.total >= 80 && good.grade === 'A');
  const bad = healthScore({ participant_count: 3, integration_readiness: 5, surface_count: 0, curation_level: 'unknown', gap_count: 9 });
  assert.ok(bad.total < 35 && bad.grade === 'F');
  assert.strictEqual(good.parts.length, 6);
});

test('incentive sums to 1 and consensus clips outlier', () => {
  const r = simulateIncentive({ stakes: [500, 300, 200], weights: [[0.6, 0.3, 0.1], [0.5, 0.4, 0.1], [0.1, 0.2, 0.7]], kappa: 0.5 });
  assert.ok(Math.abs(r.incentive.reduce((a, b) => a + b, 0) - 1) < 1e-9);
  assert.ok(Math.abs(r.dividends.reduce((a, b) => a + b, 0) - 1) < 1e-9);
  assert.ok(r.incentive[0] > r.incentive[2], 'majority-backed miner beats outlier-backed miner');
  assert.ok(r.consensus[2] <= 0.2, 'outlier weight clipped by consensus');
});

test('single validator edge case', () => {
  const r = simulateIncentive({ stakes: [100], weights: [[0.25, 0.75]] });
  assert.ok(Math.abs(r.incentive[1] - 0.75) < 1e-9);
});

test('epoch info', () => {
  const e = epochInfo(1000, 360);
  assert.strictEqual(e.blocksIntoEpoch, 280);
  assert.strictEqual(e.blocksUntilNext, 80);
  assert.strictEqual(e.secondsUntilNext, 960);
});

test('dereg risk levels', () => {
  assert.strictEqual(deregRisk({ incentiveRank: 250, participants: 256 }).level, 'high');
  assert.strictEqual(deregRisk({ incentiveRank: 10, participants: 256 }).level, 'low');
  assert.strictEqual(deregRisk({ incentiveRank: 250, participants: 100 }).level, 'low');
  assert.strictEqual(deregRisk({ incentiveRank: 250, participants: 256, immunityBlocksLeft: 500 }).level, 'immune');
});

const { alertCheck, toCsv, gradeSummary } = require('../lib/health');
const sample = [
  { netuid: 64, name: 'Chutes, Inc.', participant_count: 256, tempo: 360, integration_readiness: 96, surface_count: 48, probed_surface_count: 14, curation_level: 'maintainer-reviewed', gap_count: 1, docs_url: 'x', source_repo: 'y', status: 'active' },
  { netuid: 99, name: 'Weak', participant_count: 10, tempo: 360, integration_readiness: 5, surface_count: 0, curation_level: 'unknown', gap_count: 9, status: 'active' },
  { netuid: 100, name: 'Dead', participant_count: 1, integration_readiness: 1, gap_count: 9, status: 'inactive' },
];
test('alert thresholds flag weak active subnets only', () => {
  const a = alertCheck(sample, { minHealth: 50 });
  assert.strictEqual(a.length, 1); assert.strictEqual(a[0].netuid, 99);
  assert.ok(a[0].reasons[0].includes('health'));
  assert.strictEqual(alertCheck(sample, { minHealth: 0, maxGaps: 3 }).length, 1);
});
test('csv export escapes commas and has header', () => {
  const csv = toCsv(sample);
  assert.ok(csv.startsWith('netuid,name,health,grade,'));
  assert.ok(csv.includes('"Chutes, Inc."'));
  assert.strictEqual(csv.trim().split('\n').length, 4);
});
test('grade summary counts and averages', () => {
  const g = gradeSummary(sample);
  assert.strictEqual(g.count, 3); assert.strictEqual(g.grades.A, 1);
  assert.ok(g.averageHealth > 0 && g.averageHealth < 100);
});
