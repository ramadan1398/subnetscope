# SubnetScope — pitch / go-to-market

**One-liner:** The health check + incentive sandbox every Bittensor subnet developer opens
before touching mainnet weights.

## Problem & need (10%)
144 live subnets, each with miners, validators, epochs and pruning. Developers answer
"is my subnet healthy, when is the epoch, what if validators weight like this?" by stitching
explorers, raw RPC and spreadsheets. New subnet teams have no single health view and no safe
place to test incentive intuition before real stake moves.

## Utility & impact (25%)
- Live health score for every subnet with a transparent component breakdown.
- Live epoch countdown from the finalized finney head.
- Incentive simulator: paste validator stakes/weights, see kappa consensus clipping,
  miner incentive and validator dividends instantly.
- Deregistration-risk heuristic for miners near the pruning zone.

## Technical quality (25%)
Zero-dependency Node stdlib, one-command start, pure-function core with unit tests,
60 s registry cache, labelled simulated fallback, read-only RPC. Real data: metagraph.sh
registry + public finney RPC; simulated parts explicitly labelled in UI, API and README.

## Originality (10%)
Explorers show state; SubnetScope scores health and lets you *test* mechanism behaviour
interactively — a developer tool, not another block explorer.

## Developer experience (15%)
`node server.js`, no install, no API key, no wallet. JSON API for every panel, so it
composes into CI checks and alert bots.

## Interoperability & ecosystem fit (15%)
Built on the ecosystem's public surfaces (registry API, subtensor JSON-RPC); roadmap adds
the Taostats key adapter for per-neuron metagraph data and webhook alerts subnet owners
already ask for.

## Go-to-market
Free open-source core (MIT) to win subnet-team adoption; hosted tier later for verified
subnet dashboards, historical health, weight-copying alerts and API keys. First users:
new subnet teams in the Bitstarter pipeline and miner operators checking deregistration risk.
Distribution: HackQuest demo, subnet Discords, Bittensor developer calls.
