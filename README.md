# Folio

A personal notebook and a visual introduction to Java backend development. Write on ruled, grid or blank paper. Add pen sketches and images, switch to a mind map, or flip through review cards.

## Learn Java

Open **Learn Java** in the sidebar. Each of the 28 lessons has an everyday example, a three-step animated walkthrough, a code example, a prediction exercise, a practice task and a reference. Save a lesson as a page to add your own words and drawings. The diagram on that page takes you back to the lesson.

Try lessons 1, 6, 15, 17 and 24 to change a compiled message, redirect an object reference, explore joins, assemble a Spring service or watch a rollback. The interactive models run in the browser. Run real Java and Spring Boot with the [companion project](lab/README.md).

| Lessons | Topic | Check before continuing |
| --- | --- | --- |
| 1 to 4 | Values, branches, loops and calls | Trace a small program with pencil and paper. |
| 5 to 8 | Objects, references, records, interfaces | Predict which object changes. Replace a dependency. |
| 9 to 12 | Collections, streams, absence, tests | Choose a collection and test the score rule. |
| 13 to 16 | Maven, HTTP, SQL, JDBC | Follow a request all the way to a row. |
| 17 to 20 | Spring, scope, Boot, configuration | Construct the objects yourself and explain what Boot adds. |
| 21 to 24 | MVC, validation, errors, transactions | Explain why a failed second write must undo the first. |
| 25 to 28 | Testing, ownership, JPA and diagnostics | Build a due-cards endpoint in the lab. |

Try recalling the answer before you show the options. Save a review date, then come back and retrieve it again. The 1, 3, 7, 14 and 30 day intervals are a practical default. Review again schedules ten minutes. Completed reviews and pages sync when connected. Unsubmitted drafts are local. The [IES practice guide](https://ies.ed.gov/ncee/wwc/Docs/PracticeGuide/20072004.pdf), [retrieval practice review](https://pubmed.ncbi.nlm.nih.gov/20951630/) and [spacing meta-analysis](https://pubmed.ncbi.nlm.nih.gov/16719566/) informed the lesson design.

## Run locally

Use Node 22.13 or newer, npm and Chrome.

```sh
npm ci
npm run dev
```

Run `npm run build` then `npm test` for browser checks. The local Vite app works without a sync service. IndexedDB holds local pages, including example notes. Export text or print a page to PDF from its menu. Removing site data clears local notes and credentials.

## Optional personal sync

Each deployment supports one private notebook with multiple trusted devices. A public visitor without credentials can use local notes only. To host your own instance, use a separate Cloudflare Workers Free account with D1 and Wrangler 4.

1. Copy `wrangler.example.jsonc` to `wrangler.jsonc`. Give the Worker and database unique names.
2. Run `npx wrangler d1 create folio-notes` using your chosen database name. Put the returned ID in the local config.
3. Run `npx wrangler d1 execute folio-notes --remote --file schema.sql` with the same name.
4. Run `npm run build`, then `npx wrangler deploy`. Set a random 48-character hexadecimal owner key with `npx wrangler secret put FOLIO_KEY`. Save it privately.
5. Open Sync devices on your first device and enter the owner key. Generate a single-use code there to connect the phone. The code expires after three minutes. Use Disconnect paired devices to revoke device tokens. This does not erase copies already saved on those devices.

Sync uses HTTPS and a private database. The server stores readable note content. There is no end-to-end encryption. Edits sync while the app is open. Conflicting note versions are kept as separate pages. Keep each page under 1.45 MB including images. Splitting a large page helps. The free tiers have [Worker](https://developers.cloudflare.com/workers/platform/limits/) and [database](https://developers.cloudflare.com/d1/platform/pricing/) quotas.

## Android

The APK uses an Android WebView with the React app packaged locally. Use an updated Android System WebView. An internet connection is required for pairing and sync. Source, a JDK, Android SDK platform 34 and build tools 36.0.0 are sufficient to build. Set ANDROID_HOME and FOLIO_URL to the SDK path and your HTTPS deployment respectively. Run `npm run build` then `npm run android`. The signed APK is in android/build. Back up the generated signing keystore and password privately for future updates. Set FOLIO_KEYSTORE to choose their location outside the repository.
