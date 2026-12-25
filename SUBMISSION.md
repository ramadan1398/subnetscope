# HackQuest submission draft — 2026 Bittensor Global Hackathon, Track 2

Deadline: **2027-01-19 22:59 WIB**. Prizes Track 2: 1st $1,500 / 2nd $1,000 / 5× $100 community.
Payout USDC subject to KYC/AML if winning.
Status 2026-12-25: Vivo registered on HackQuest (Ramadan Junior, GitHub ramadan1398);
project draft "SubnetScope" saved at 90% completeness ("Meets Entry Standard"; logo, tech stack,
team intro and voiced demo video uploaded), NOT final-submitted. Vivo: "Tunggu, poles dulu".

## Project name
SubnetScope

## Short description
Subnet health dashboard + miner/validator incentive testing helper for Bittensor developers:
live health scores for all 144 subnets, live epoch countdown from the finalized finney head,
a Yuma-style incentive simulator (kappa consensus clipping → incentive + dividends), and a
deregistration-risk checker. Zero dependencies, one command, no API key or wallet.

## Track
Track 2 — Developer Tools & Infrastructure (select at submit stage; no track field in setup)

## GitHub repository
https://github.com/ramadan1398/subnetscope (public, main)

## Logo
`logo.png` (1024×1024) + `logo.svg` source — scope lens over subnet node graph, navy UI palette.
Upload logo.png to the HackQuest project draft.

## Working prototype / live demo
**Live demo (public, logged-out, live data): https://ramadan1398.github.io/subnetscope/**
GitHub Pages serving `docs/`; the page calls api.metagraph.sh + finney public RPC directly
from the browser (both CORS-open), so judges see live data with no server to keep alive.
No expiry — stays up through judging. Paste this URL as HackQuest Project URL.
Local: `node server.js` → http://localhost:4173 · `node cli.js list|subnet 64|alerts|epoch|export`
(Node ≥ 18, zero dependencies, 8 unit tests passing.)
Polished 2026-12-25: subnet detail breakdown on row click, alert-threshold checker (UI/API/CLI
with CI exit code), CSV/JSON export, summary stats, sort/grade filter, simulator bar charts,
empty/error states, mobile-responsive. New API: /api/subnet/<netuid>, /api/alerts,
/api/export.csv|json, /api/healthz.

## Demo video
`demo-video-voiced.mp4` — 1920×1080, 101.6 s, burned English captions + English voiceover
(236-word narration, -16.4 LUFS), no music. (`demo-video.mp4` is the earlier captions-only cut.) Segments: problem → live dashboard (real screenshot, 144 subnets, finalized block)
→ health-score breakdown (Chutes netuid 64, 99 A) → epoch countdown + deregistration risk
→ incentive simulator kappa clipping (labelled simulated) → real/derived/simulated honesty
+ roadmap + repo. Live figures captured 2026-12-25 from api.metagraph.sh + finney public RPC.
DONE: demo-video-voiced.mp4 uploaded directly to the HackQuest draft Videos field (plays 1:41).
Optional extra: also upload to YouTube for community voting shareability.

## Pitch / GTM
See PITCH.md (paste summary into the form's pitch field).

## Vivo's remaining steps
1. Add Telegram username in the final submit form.
2. Wallet address: draft page only offers Connect Wallet — do NOT need to connect; the final
   submit form has a manual Wallet Address field. Paste public payout address there
   (the Ethereum address already approved for USDC payout).
3. Paste live demo URL https://ramadan1398.github.io/subnetscope/ as Project URL.
4. Final submit on HackQuest before 2027-01-19 22:59 WIB, selecting Track 2
   (Developer Tools & Infrastructure) if/when the form asks; roster locks at submit.
5. If winning: KYC/AML + USDC address for payout.
