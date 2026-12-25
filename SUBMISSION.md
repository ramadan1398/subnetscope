# HackQuest submission draft — 2026 Bittensor Global Hackathon, Track 2

Deadline: **2027-01-19 22:59 WIB**. Prizes Track 2: 1st $1,500 / 2nd $1,000 / 5× $100 community.
Payout USDC subject to KYC/AML if winning.

## Project name
SubnetScope

## Short description
Subnet health dashboard + miner/validator incentive testing helper for Bittensor developers:
live health scores for all 144 subnets, live epoch countdown from the finalized finney head,
a Yuma-style incentive simulator (kappa consensus clipping → incentive + dividends), and a
deregistration-risk checker. Zero dependencies, one command, no API key or wallet.

## Track
Track 2 — Developer Tools & Infrastructure

## GitHub repository
TODO (Vivo): create public repo, push this folder, paste URL here.
Suggested name: `subnetscope`. License MIT already in package.json/README.

## Working prototype
`node server.js` → http://localhost:4173 (Node ≥ 18, no install).
TODO (Vivo, optional but recommended): deploy the Node app (e.g. after GitHub repo exists,
any Node host) and paste the public URL here; verify it opens logged-out.

## Demo video script (~2 min)
1. (0:00) Problem: 144 subnets, no single health view, no safe incentive sandbox.
2. (0:20) Live dashboard: search a subnet, health grade + component breakdown, live block header.
3. (0:50) Epoch countdown with a subnet tempo; deregistration risk for a bottom-ranked miner.
4. (1:15) Simulator: outlier validator weights 0.7 on a weak miner — consensus clips it,
   incentive/dividends update; change kappa and re-run.
5. (1:45) Real vs simulated honesty slide + roadmap (Taostats adapter, alerts, CLI).
TODO (Vivo): record screen + voiceover, upload public/unlisted, paste link.

## Pitch / GTM
See PITCH.md (paste summary into the form's pitch field).

## Vivo's remaining steps
1. HackQuest account + Start Register (solo) — https://www.hackquest.io/hackathons/2026-Bittensor-Global-Hackathon
2. GitHub account/repo + push (Muse prepares the folder; push is Vivo's).
3. Optional public deploy + verify logged-out.
4. Record demo video from script above.
5. Submit on HackQuest before 2027-01-19 22:59 WIB; roster locks at submit.
6. If winning: KYC/AML + USDC address for payout.
