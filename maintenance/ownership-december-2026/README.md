# Ownership recovery: December 1, 2026

PR #113 merged as 44757d3a8bc92cfceddd73ed0affc699fbdd6ea9. Production deployment 46711329787 succeeded. All 21 additions match merged titles, dates, URLs, source URLs and descriptions in both the main library and individual production JSON endpoints (HTTP 200).

## Recovered assets

Four official RSS podcast audios (Over, Spout, Mori and Sanctum) were downloaded with exact enclosure byte counts and transcribed locally: 11614 seconds, 426 segments. 18 contextual terminology/spelling corrections retain original and replacement text in evidence. No numerical edits.

Five public English automatic-caption tracks were recovered for Ownership Reports 19, 20, 21 and 22 and Kirat’s longer Inner Table episode. Publisher descriptions distinguish shorter companion Reports from long-form podcast editions. Five new catalog records; the four existing podcast IDs remain unchanged.

All 69 previous transcript JSON objects remain unchanged. Total transcript assets become 78. Reader, plain-text and JSON routes, including download=1 agent downloads, use the existing shared publication gates.

## Limits and remaining gaps

All ASR segments structurally scanned; no invalid timing, severe repetition or intervals over 30 seconds without generated text. This does not prove complete speech coverage or accurate names and numbers. Publisher captions have not been fully read or checked against audio; inferred caption intervals do not prove continuous speech. Context corrections are not manual listening.

Radio 4 and 13 remain unresolved; no replacement audio found in the bounded publisher inventory. Report 23 (Koturo) is a discovered lead pending funding/retention eligibility and source review. The channel scan was limited to 60 visible video entries, not an exhaustive archive. Public report metadata/chapters were read; captions alone do not verify product launches, legal claims, accepted proceeds or governance execution. New assets are not live before review, merge and deployment.

## Validation

Passed preservation of 69 prior transcript objects, new hashes, decoded RSS-duration matching, numeric-preservation checks and shared publication eligibility. Passed npm run check (62 tests, catalog and TypeScript), production webpack build on retry, git diff --check and all nine local production reader/text/JSON download checks, with exact JSON payload comparison. The initial build stopped for a dependency advisory. npm audit --omit=dev reports moderate Next.js and high Zod advisories in existing dependencies; applicability and security upgrades are a separate follow-up, not resolved by this content update.
