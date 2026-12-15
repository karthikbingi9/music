# DeepCut — Hear what you missed

An independent music discovery prototype with a Liquid Glass control layer and an opaque, accessible data canvas. The default experience contains **three entirely fictional artists, nine fictional albums and 72 simulated tracks**. No account or API key is required.

## Quickstart

Requires Node.js 22+ and npm.

```bash
npm install
npm run dev
```

Open http://localhost:3000. Select a demo artist, click a plotted track, filter the catalog, and open Card Studio. Cards export as 2× PNG; clipboard copying requires a supported secure browser. Optional artwork is loaded locally, not uploaded. The decorative receipt barcode is not a real barcode.

```bash
npm test
npm run typecheck
npm run lint
npm run build
npm start
```

## Architecture

```mermaid
flowchart TD
  A[Next.js App Router UI] --> D[Demo adapter]
  A --> S[Spotify PKCE catalog only]
  A --> M[MusicKit catalog only]
  A --> L[Server Last.fm route]
  L --> MB[Optional MusicBrainz ratings]
  D --> E[Deterministic scoring engine]
  L --> E
  E --> Q[Scatter matrix and track inspector]
  D --> C[Card Studio and local PNG export]
```

The Liquid Glass primitives live in src/components/liquid-glass. Floating controls use pointer-reactive sheen, blurred background, specular rims, concentric radii and a border displacement effect. Content surfaces are solid. The view switcher uses spring animation; reduced motion follows system settings and reduced transparency is a user toggle.

## Scoring and data integrity

Scores are relative to eligible tracks in the current catalog, not worldwide percentiles. The popularity score uses log2-normalized listener and play counts relative to the artist sample median (65:35 weighting), with optional single status. Acclaim is a **cult-resonance proxy**, not actual critical consensus: replay intensity is the baseline; observed community ratings and known sequencing may contribute, and simulated save rates exist only in demo data. Missing inputs are omitted and weights renormalized. Tracks lacking valid listeners or plays are not scored. The disparity is A minus P. A hidden gem requires disparity >=22, acclaim >=50 and popularity <60. Quadrants split at 50. The three demo catalogs use entirely invented names, tracks and metrics, not representations of real artists.

## Optional providers

Copy .env.example to .env.local. Never commit credentials. All integrations are disabled by default; read provider policies and obtain necessary permission before enabling. **Spotify and Apple Music data are intentionally not scored, joined with third-party data or included in exported cards.** Catalog browsing remains separate. Provider eligibility, permissions, regional availability and endpoint changes can affect functionality.

### Spotify

Create an app at https://developer.spotify.com/dashboard and configure the exact redirect URI, e.g. http://127.0.0.1:3000/auth/spotify/callback (use that same origin for the app; Spotify requires HTTPS except loopback). Set NEXT_PUBLIC_SPOTIFY_CLIENT_ID and NEXT_PUBLIC_ENABLE_SPOTIFY=true. The OAuth PKCE flow validates random state, uses a SHA-256 challenge, and stores short-lived access tokens in sessionStorage. No client secret is needed. Reconnect when the token expires. Search artists, browse album tracklists, saved tracks and top artists where permitted. Deluxe/clean filtering is heuristic. Never enable without confirming the application is permitted; development mode has account/access limits and policy restrictions on cross-service integration and derived metrics.
https://developer.spotify.com/policy

### Apple Music

Obtain a MusicKit developer token using your Apple developer account and set APPLE_DEVELOPER_TOKEN and NEXT_PUBLIC_ENABLE_APPLE=true. The developer token is delivered to the browser as intended by MusicKit (never provide the private signing key). Connect through the authorization sheet. Catalog search uses the MusicKit storefront, album tracklist pagination and authorized library songs. Library songs are not a verified favorites list. See https://developer.apple.com/documentation/applemusicapi and review applicable terms.

### Last.fm / MusicBrainz

Get a Last.fm API key and confirm permission for your intended use (commercial or research use may require approval). Set LASTFM_API_KEY and ENABLE_LASTFM=true. Search by artist name. The server requests up to eight top albums and 200 top tracks, and enriches up to eight missing track-stat records. Optionally set MUSICBRAINZ_CONTACT to a valid contact URL or email to enrich up to five identified recordings with community ratings. MusicBrainz requests are serialized at roughly one per second per process. Counts and ratings are independent; no Spotify or Apple content is sent to these providers. Last.fm results are a bounded sample, not a verified full studio discography. Missing metrics remain unknown. Last.fm cards are disabled pending appropriate data export permission. For public deployment, add shared upstream rate limiting, access controls and quota monitoring.
https://www.last.fm/api
https://musicbrainz.org/doc/MusicBrainz_API

## Verification and deployment

CI runs test, typecheck, lint and production build. The first workflow run bootstraps a lockfile if none is committed; after installing locally, commit package-lock.json to make subsequent npm ci installs reproducible. Deploy on a Node.js 22+ Next.js host. Configure secrets in the hosting environment, enforce HTTPS, and review provider terms, rate limits and privacy requirements. Live credentials and browser-based integration/export tests are required before claiming production readiness. This is not affiliated with Apple, Spotify or Last.fm.
