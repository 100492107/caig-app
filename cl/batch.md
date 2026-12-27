# Making a batch from the Studio button

Joe asks for videos from the Studio's **Make more videos** card: how many, and an optional topic. The request lands in one of two places:

- **In Claude:** the Studio artifact's database, collection `batches` (artifact slug `991f1db5-fe47-4071-b8b9-2a048772c214`). Each doc is `{ n, topic, at, status }`, with status `queued`, `making`, `done` or `failed`, plus an optional `note`.
- **Outside Claude:** an issue labelled `batch` on `100492107/caraandlila-studio`. Its body says `How many: N` and `Topic: ...`. The label `making` means it's in progress. Closed means done; closed with `failed` means it got stuck.

Pressing the button is Joe's go-ahead to write, voice and render that many videos. It is **not** a go-ahead to post: Joe still checks every video and posts it himself.

## Remakes

A request with `kind: "remake"` (or an issue whose body has a `Remake:` line) is one short remake, not a normal batch. Skip steps 3 to 6 below and follow **"When Joe asks for one"** in `cl/remake.md`; claim it, ship it and close it the same way as any other.

## Each run

1. **Find work.** List `batches` docs with status `queued`, and open issues labelled `batch` without `making`. If there are none, stop.
2. **Claim it.** Set the doc to `making` (or add the `making` label to the issue) before starting, so two runs never make the same batch.
3. **Pick the topics.**
   - With a topic: make N different videos about it.
   - Without one: the five pillars in `cl/stories.md` get even shares (about 1 in 5 each). For each video, count the pillars in `cl/app/studio/posts.json` plus the videos already picked for this batch, take the pillars that are furthest behind, and pick one of them **at random** (for example `shuf -n1`). Never the same pillar twice in a row.
   - It must be a true story that fits `cl/stories.md`. If Joe's topic is advice or a money basic, find the true story behind it and say so in the note.
   - Skip anything already in `cl/tea/`.
4. **Write each video** as `cl/tea/<id>.json`, built like the existing ones. It needs a `post` block with pillar, why, formula and funnel, and the rules in `cl/stories.md` and `cl/tea.md` apply (a story, never advice; only what courts, regulators, company records or serious news show about real people): the claim in the first frame, proof by 0:10, 60–75 seconds, one next step, plain words, no "tea" catchphrases.
5. **Check every fact** on a primary source today, and log it in `cl/facts/<id>.md` with links. If a fact can't be checked, change the script or drop the topic. Never invent anything.
   - Investing videos follow the fair, clear and not misleading standard: no buy or sell advice, no promised returns.
   - Pay figures come only from BLS or ONS.
6. **Make it:** `npm run voices -- <id>` (records only new or changed lines), then `npm run tea -- <id>` (both in `cl/video`). Follow "Pace and edit" in `tea.md`: normal fast voice, the claim as the hook, something changing every 1–2 seconds. Watch the frames for problems. Never retry a paid ElevenLabs call that failed; mark the batch `failed` with a note instead.
7. **Ship to the Studio:**
   - Run `npm run post-studio`. It decides what fits in each copy: every poster, the full video of the newest 10, every preview, then older full videos. Nothing is deleted; whatever doesn't fit in a copy is left out of that copy only.
   - Run `node scripts/studio-sync.mjs`. Send each batch it prints to the Studio artifact with `publish_files` in patch mode (`shared_live: "public"`, `artifact_title: "Cara & Lila Studio"`), chaining `base_version`, with `remove` on the last call. Then run `node scripts/studio-sync.mjs --done`.
   - If `uploadGroups` isn't empty, those files didn't fit in the artifact's own files. Upload each group with `upload_asset` (same `shared_live` and `artifact_title`). For each file, run `node scripts/studio-sync.mjs --asset <as> <url>` and send the op it prints with `db_write`. The Studio then plays those files from Claude's asset store (1 GiB more).
   - Run `npm run studio-export` to update the GitHub copy.
8. **Refresh the New Life money card.** Read the Studio's `posted`, `stats` and `counts` collections with `db_list` and save each result's lines as `{id, data}` JSON lines in `cl/out/db-posted.jsonl`, `cl/out/db-stats.jsonl` and `cl/out/db-counts.jsonl`. Then run `npm run money-summary` in `cl/video`. It writes totals only (money, sign-ups, followers, views, videos posted today, videos ready) to `cara-lila.json` in the New Life repo and pushes it if anything changed. The Today screen in New Life shows them.
9. **Close it.** Set the doc to `done` with a note like "3 added", or comment on the issue with the video titles and close it.
10. **Commit and push to main** (Joe, 13 Dec: main is always the live, working version). Work on `main`, commit the new `cl/tea`, `cl/facts` and Studio files, and push.

If anything blocks the batch (no credits, a render error, a fact that can't be checked), mark it `failed` with a one-line note that says what Joe needs to do.
