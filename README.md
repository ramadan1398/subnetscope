# SubnetScope 🔭

**Bittensor subnet health dashboard + miner/validator incentive testing helper.**
Built for the 2026 Bittensor Global Hackathon, Track 2 — Developer Tools & Infrastructure.

Subnet developers today stitch together explorers, raw RPC calls and spreadsheets to answer
three questions: *Is my subnet healthy? When is the next epoch? What happens to incentive if
validators weight like this?* SubnetScope answers all three in one page, with live data.

## Run it (one command, zero dependencies)

```bash
node server.js        # http://localhost:4173
npm test              # 5 unit tests, node:test
```

Node ≥ 18. No `npm install` needed — stdlib only.

## What is real vs simulated

| Part | Status |
|---|---|
| Subnet list, participants, tempo, readiness, surfaces, curation | **Real** — live from `api.metagraph.sh` registry API (no key), 144 subnets, cached 60 s |
| Finalized block / epoch countdown | **Real** — read-only JSON-RPC to public finney endpoint (`bittensor-finney.api.onfinality.io`), `chain_getFinalizedHead` + `chain_getHeader` |
| Health score | **Derived** — transparent weighted rubric over the real fields above; every component shown |
| Incentive simulator | **Simulated** — Yuma-style teaching model (stake-weighted kappa consensus, clipped weights → incentive + dividends). Shape-faithful, **not** bit-exact vs the on-chain algorithm |
| Deregistration risk | **Heuristic** — rank/participants/immunity rules of thumb, labelled as such |
| Registry-unreachable fallback | **Simulated** — one clearly-labelled fallback record, only when the live API fails |

No wallet keys, no transactions, no accounts. Read-only everywhere.
Taostats API was evaluated but requires an API key (HTTP 410 unauthenticated on the legacy
path), so the keyless registry + public RPC are used; a `TAOSTATS_API_KEY` adapter is the
first roadmap item.

## Architecture

```
server.js        stdlib HTTP server: /api/subnets /api/chain /api/epoch /api/simulate /api/dereg-risk
lib/health.js    pure functions: healthScore, simulateIncentive, epochInfo, deregRisk
public/index.html single-page UI, no build step
test/            node:test unit tests for every pure function
```

## API

- `GET /api/subnets` — all subnets with health score + component breakdown
- `GET /api/chain` — finalized head hash + block number (live RPC)
- `GET /api/epoch?tempo=360` — blocks/seconds to next epoch at live block
- `POST /api/simulate {stakes, weights, kappa}` — consensus, incentive, dividends
- `GET /api/dereg-risk?rank=240&participants=256&immunity=0`

## Roadmap

Taostats key adapter (per-neuron metagraph), weight-copying detection, alert webhooks for
epoch/deregistration events, subnet-owner verified dashboards, CLI (`npx subnetscope sn1`).

## License
MIT
