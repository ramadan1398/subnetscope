# HackQuest submission draft — 2026 Bittensor Global Hackathon, Track 2

Deadline: **2027-01-19 22:59 WIB**. Prizes Track 2: 1st $1,500 / 2nd $1,000 / 5× $100 community.
Payout USDC subject to KYC/AML if winning.
Status 2026-12-25: Vivo registered on HackQuest (Ramadan Junior, GitHub ramadan1398);
project draft "SubnetScope" saved at 40% completeness, NOT final-submitted.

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

## Working prototype
`node server.js` → http://localhost:4173 (Node ≥ 18, no install).
Optional but recommended: deploy the Node app publicly and paste the URL into HackQuest;
verify it opens logged-out.

## Demo video
`demo-video.mp4` — 1920×1080, ~99 s, burned English captions, no voiceover (no local TTS),
no music. Segments: problem → live dashboard (real screenshot, 144 subnets, finalized block)
→ health-score breakdown (Chutes netuid 64, 99 A) → epoch countdown + deregistration risk
→ incentive simulator kappa clipping (labelled simulated) → real/derived/simulated honesty
+ roadmap + repo. Live figures captured 2026-12-25 from api.metagraph.sh + finney public RPC.
TODO (Vivo): upload demo-video.mp4 to YouTube (public/unlisted) or another public link,
paste the link into HackQuest Demo Video field.

## Pitch / GTM
See PITCH.md (paste summary into the form's pitch field).

## Vivo's remaining steps
1. Upload `logo.png` + tech stack/tags + team intro to the HackQuest draft.
2. Upload `demo-video.mp4` to YouTube/public link; paste link as Demo Video.
3. Add Telegram + wallet address (USDC payout) in the submit form.
4. Optional public deploy of the app; paste Project URL; verify logged-out.
5. Final submit on HackQuest before 2027-01-19 22:59 WIB, selecting Track 2; roster locks at submit.
6. If winning: KYC/AML + USDC address for payout.
