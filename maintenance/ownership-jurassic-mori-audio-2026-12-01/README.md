# Jurassic and Mori targeted audio follow-up

PR #121 merged as da09771b7112b12aa5ce3c917c52431f50f314e5; deployment 46731692572 succeeded. All nine recent transcript readers and text/JSON downloads match the merge. Inner Table’s undated company reference and both project-tagged recordings are live.

## Corrections

Three Jurassic caption segments corrected. The first-two-hours contribution figure changes from 200,000 to 300,000: two unprompted local ASR passes with different beam/VAD settings agree with the publisher overview. This is a machine-supported speech correction, not manual listening or verification of funds. Two surname spellings change from John Datan to John Deaton; the spoken first name is preserved.

Five official-audio crops across Reports #20 and #22 cover 225 distinct seconds; an overlapping 14-second numerical crosscheck brings processed crop length to 239 seconds. URLs, byte counts, source hashes, recheck output and before/after captions are retained. An incomplete small.en download produced no usable output; all accepted rechecks use base.en. Original caption hashes and audioSha256:null remain caption provenance; new audio evidence is recorded separately. Public timestamps are unchanged.

The other 77 transcript objects and every other numeric string are preserved. The contextual review record reverses to the prior published-segment hash. No new catalog record, date, project status or summary is added.

## Unresolved findings

The host’s 600,000 total and guest’s 660k total are retained as different spoken statements. Ticker wording remains uncertain. Software packs repeats in ASR: official Solflare Packs existence alone cannot prove that intended brand. Mori’s Imperial Perps repeats but partner identity remains unresolved; the host name is omitted by the recheck, so Ape Bay is unchanged.

The Rally Series DEATON SEC filing names Dr.Bobby Deaton for a 1999 excavation, while the guest appears to say John Deaton. This is a factual identity question, not permission to rewrite spoken words; exact asset/custody identity was not independently established. The first name remains John. Primary reference URLs and boundaries are in evidence.json.

Radio #4/#13 still lack distinct recovered audio. Radio #33/#34 are secondary announcement leads, not verified recordings; an official X browser visit timed out and search did not establish a primary replay. These leads add no dates, catalog recordings or failed-project Radio exceptions. Coverage is not exhaustive.

Validation: all 62 tests and TypeScript passed; production webpack build passed. The local reader/catalog route, exact JSON and all three corrected text downloads passed. One numerical edit is explicitly bounded; all other numeric strings, all timestamps and 77 other transcript objects remain unchanged. Both retained recheck hashes and correction roundtrip validation passed; git diff --check passed.
