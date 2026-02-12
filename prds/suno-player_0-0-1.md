# Suno Music Player v0.0.1

## Vision

Give users a profile music player — the quintessential MySpace feature — powered by Suno playlists. When someone visits your profile, your music plays. Just like 2006.

## Architecture

- **Separate Module Federation microfrontend** — independently deployable, loaded on profile pages
- **Suno integration via shareable links** — users paste a Suno playlist or song URL, we extract metadata and render a custom player
- **No official Suno API exists** — we'll work with Suno's public share URLs (`suno.com/song/{id}`, `suno.com/playlist/{id}`) and scrape/proxy metadata as needed via a Cloudflare Worker

## Integration with Homepage Customizer

The [Homepage Customizer](./homepage-customizer_0-0-2.md) slide-up panel includes a "Profile Music" section where users paste their Suno playlist URL. The Suno Player MFE is what renders and plays that music on the profile page.

## UI / UX

### Player Widget

A compact, fixed-position music player on the user's profile page:

- **Position**: Bottom of the profile page, above the customizer handle (if on own profile)
- **Collapsed state**: A small bar showing current track name + play/pause button
- **Expanded state**: Click to expand and see the full playlist with track list, cover art, and controls
- **Controls**: Play/pause, next/previous, volume, shuffle
- **Auto-play**: Music starts playing when visiting a profile (with browser autoplay policy handling — show a "click to play" prompt if autoplay is blocked)
- **Visitor experience**: When viewing someone else's profile (`/user/:handle`), the player appears if they have music set. The visitor can pause/stop it.

### On Own Profile

- In the customizer slide-up panel, a "Profile Music" section with:
  - A text input to paste a Suno playlist or song URL
  - A "Preview" button to verify the link works
  - A "Save" button to set it as their profile music
  - A "Remove" button to clear their profile music
- Changing profile music is **not** subject to the 15-minute theme cooldown (it's a separate action)

## Suno URL Handling

### Supported URL Formats

| Format | Example |
|---|---|
| Song | `https://suno.com/song/{uuid}` |
| Playlist | `https://suno.com/playlist/{uuid}` |

### Metadata Extraction

Since Suno has no official API, we need a Cloudflare Worker that:

1. Receives a Suno URL from the user
2. Fetches the Suno page server-side (Worker fetch)
3. Extracts metadata from Open Graph tags / JSON-LD / page content:
   - Song title
   - Artist/creator name
   - Cover art URL
   - Audio stream URL (if available in page source)
   - Playlist track list (if playlist URL)
4. Caches the metadata in KV or D1 to avoid repeated fetches
5. Returns structured metadata to the frontend

**Fallback**: If audio stream URLs aren't extractable, the player becomes a "link-out" experience — showing track info with a "Listen on Suno" button that opens the song in a new tab.

### Third-Party API Option

If server-side scraping proves unreliable, evaluate third-party Suno API providers as a fallback:
- [suno-api (GitHub)](https://github.com/gcui-art/suno-api)
- [sunoapi.org](https://sunoapi.org/)

This adds cost and a third-party dependency but provides more stable access to audio streams and metadata.

## Data Model

Stored per user in DurableUser alongside theme data:

```typescript
const profileMusic = z.object({
  sunoUrl: z.string().url().regex(/^https:\/\/suno\.com\/(song|playlist)\//).optional(),
  tracks: z.array(z.object({
    id: z.string(),
    title: z.string(),
    artist: z.string().optional(),
    coverUrl: z.string().url().optional(),
    audioUrl: z.string().url().optional(),
    sunoUrl: z.string().url(),
  })).optional(),
  autoplay: z.boolean().default(true),
  lastUpdated: z.string().datetime().optional(),
})
```

## API Endpoints

| Method | Path | Purpose |
|---|---|---|
| `POST` | `/api/profile/music` | Save a Suno URL as profile music (triggers metadata extraction) |
| `GET` | `/api/profile/music` | Get current user's music config |
| `GET` | `/api/profiles/:handle/music` | Get any user's profile music (for rendering on their public profile) |
| `DELETE` | `/api/profile/music` | Remove profile music |
| `POST` | `/api/suno/resolve` | Resolve a Suno URL to metadata (used for preview before saving) |

## Moderation & Safety

- **URL validation** — only accept URLs matching `suno.com/song/*` or `suno.com/playlist/*`
- **No user-uploaded audio** — all music comes from Suno, which has its own content policies
- **No arbitrary embed** — we control the player UI, not an iframe from an external domain
- **Metadata sanitization** — song titles and artist names are escaped before rendering

## Browser Autoplay Policy

Modern browsers block autoplay with sound. The player handles this by:
1. Attempting autoplay on profile load
2. If blocked, showing a visible "Play Music" button/overlay
3. Remembering the visitor's preference for the session (if they pause, don't auto-resume on navigation)

## Out of Scope (v0.0.1)

- Generating music via Suno AI from within the app
- Multiple playlists per profile
- Music on non-profile pages (feed, homepage)
- Collaborative playlists
- Song reactions / favorites from visitors
- Integration with other music platforms (Spotify, SoundCloud, etc.)
