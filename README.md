# SubnetScope 🔭

![SubnetScope logo](logo.png)

**Bittensor subnet health dashboard + miner/validator incentive testing helper.**
Built for the 2026 Bittensor Global Hackathon, Track 2 — Developer Tools & Infrastructure.

### ▶ Live demo: https://ramadan1398.github.io/subnetscope/

Opens logged-out, no install. The demo page calls the same public APIs directly from the
browser, so the data is live — not a snapshot.

![SubnetScope dashboard](demo-screenshot.png)

Subnet developers today stitch together explorers, raw RPC calls and spreadsheets to answer
three questions: *Is my subnet healthy? When is the next epoch? What happens to incentive if
validators weight like this?* SubnetScope answers all three in one page, with live data.

## Features

- **Live health table** — all 144 subnets scored 0–100 (grade A–F), search, grade filter,
  sort by health/netuid/neurons/readiness, summary stats (average health, grade counts,
  finalized block).
- **Subnet detail** — click any row for the full component breakdown with bars, docs/repo links.
- **Alert thresholds** — flag active subnets breaching min-health / min-readiness / max-gaps;
  same check in the CLI with exit code 1 on breach, for CI gating.
- **Export** — CSV/JSON download from the UI, `/api/export.csv|json`, or `cli.js export`.
- **Incentive simulator** — Yuma-style kappa consensus clipping → miner incentive + validator
  dividends, with bar charts (labelled simulated).
- **Epoch countdown + deregistration risk** — from the live finalized finney head.
- **CLI** — `list`, `subnet <netuid>`, `alerts`, `epoch`, `export` for terminals and bots.
- Mobile-responsive, empty/error states, zero dependencies everywhere.

## Run it (one command, zero dependencies)

```bash
node server.js        # http://localhost:4173
node cli.js list      # or: subnet 64 · alerts --min-health 50 · epoch 360 · export csv
npm test              # 8 unit tests, node:test
npm run build-demo    # refresh docs/ (GitHub Pages live demo) from public/
```

Node ≥ 18. No `npm install` needed — stdlib only.

## What is real vs simulated

| Part | Status |
|---|---|
| Subnet list, participants, tempo, readiness, surfaces, curation | **Real** — live from `api.metagraph.sh` registry API (no key), 144 subnets, cached 60 s server-side |
| Finalized block / epoch countdown | **Real** — read-only JSON-RPC to public finney endpoint (`bittensor-finney.api.onfinality.io`), `chain_getFinalizedHead` + `chain_getHeader` |
| Health score, alerts, grade summary | **Derived** — transparent weighted rubric over the real fields above; every component shown |
| Incentive simulator | **Simulated** — Yuma-style teaching model (stake-weighted kappa consensus, clipped weights → incentive + dividends). Shape-faithful, **not** bit-exact vs the on-chain algorithm |
| Deregistration risk | **Heuristic** — rank/participants/immunity rules of thumb, labelled as such |
| Registry-unreachable fallback (server only) | **Simulated** — one clearly-labelled fallback record, only when the live API fails |

No wallet keys, no transactions, no accounts. Read-only everywhere.
Taostats API was evaluated but requires an API key, so the keyless registry + public RPC
are used; a `TAOSTATS_API_KEY` adapter is the first roadmap item.

## Architecture

```
server.js        stdlib HTTP server + JSON API (below)
cli.js           terminal/CI front-end over the same pure core
lib/health.js    pure functions: healthScore, simulateIncentive, epochInfo,
                 deregRisk, alertCheck, toCsv, gradeSummary (unit-tested)
public/index.html single-page UI, no build step; mirrors the pure core so it
                 also runs as a static page calling the public APIs directly
docs/            GitHub Pages copy of the UI = the public live demo
test/            node:test unit tests for every pure function
```

## API

- `GET /api/subnets` — all subnets with health score, breakdown and grade summary
- `GET /api/subnet/<netuid>` — one subnet with full breakdown
- `GET /api/alerts?minHealth=50&minReadiness=0&maxGaps=99` — threshold breaches
- `GET /api/export.csv` · `GET /api/export.json` — downloadable exports
- `GET /api/chain` — finalized head hash + block number (live RPC)
- `GET /api/epoch?tempo=360` — blocks/seconds to next epoch at live block
- `POST /api/simulate {stakes, weights, kappa}` — consensus, incentive, dividends
- `GET /api/dereg-risk?rank=240&participants=256&immunity=0`
- `GET /api/healthz` — liveness

## Roadmap

Taostats key adapter (per-neuron metagraph), weight-copying detection, alert webhooks for
epoch/deregistration events, subnet-owner verified dashboards, historical health charts.

## License
MIT
