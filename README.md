# Folio

A personal notebook and a visual introduction to Java backend development. Write on ruled, grid or blank paper. Add pen sketches and images, switch to a mind map, or flip through review cards.

## Java notes

The first page explains how a Java program starts. Contents links to fourteen chapters, a Java 25 reference and source material. The reader uses static diagrams, tables and annotated excerpts. The separate [Java companion](lab/README.md) contains runnable programs, algorithms and a tested Spring Boot service.

Choose My notebooks to write and sync personal notes. Open Java notes in the notebook sidebar to read again. Private project pages on connected devices come from the personal library. They are excluded from the web bundle and APK.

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
