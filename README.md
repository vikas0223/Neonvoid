# NEONVOID

[Open the Full Listening Edition](https://neonvoid-records.vercel.app/)

A local-first record collection and electronic music discovery prototype by Vikas Singh. The collection experience grew out of original Figma and Figma Make work with AI-assisted refinement and development.

Browse eight electronic releases as sleeves or an archive. Follow a record from search to its detail page, move it from Wantlist to Owned Crate, or save an upcoming event. Checkout is a simulation with session-only receipts. No accounts, payments, bookings or fulfilment.

## Build and test

Use Node 22.24.0 and pnpm 10.34.3. From this directory in PowerShell:

~~~powershell
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm test
pnpm run build
node tests/public.mjs
pnpm run preview --host 127.0.0.1 --strictPort
~~~

The default output is a source verification build. It includes interface artwork, fonts and credits. Recordings are absent, so playback is unavailable. Do not present this build as the complete listening experience.

For an optional browser smoke check, with Python Playwright and Chrome installed, run python tests/discover.py chrome in a second terminal while preview is on port 4173.

## Local listening verification

Use a separately authorized media root with an audio subdirectory containing exactly the required delivery encodings identified in asset-hashes.json. Set NEONVOID_MEDIA_DIR to its absolute path outside this tree. To use a PowerShell variable named mediaRoot containing that path:

~~~powershell
$env:NEONVOID_MEDIA_DIR = $mediaRoot
pnpm run build:local
node tests/public.mjs --listening
pnpm run preview:local --host 127.0.0.1
~~~

The listening build checks recording hashes before emitting files into dist-listening. Neither output directory belongs in version control. The live demo is deployed separately from this audio-free repository. See [credits](CREDITS.md) and [maintenance](MAINTENANCE.md). Local testing does not grant redistribution rights.
