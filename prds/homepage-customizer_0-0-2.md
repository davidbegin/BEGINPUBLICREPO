# Homepage Customizer v0.0.2

## Vision

Recreate the nostalgia of MySpace by letting users customize the look and feel of their profile pages through a prompt-based interface with AI-powered moderation.

## Architecture

- **Separate Module Federation microfrontend** (like `the_number`), independently deployable
- **Cloudflare Workers AI** for moderation and style generation (e.g. `@cf/meta/llama-3-8b-instruct`)
- **Structured properties only** — users pick from a defined set of fonts, colors, borders, animations, etc. No free-form CSS.

## UI / UX

### Slide-Up Panel

The customizer lives in a **bottom slide-up panel**, similar to TanStack Router devtools:
- A small persistent tab/handle at the bottom of the screen (only visible on the user's own profile)
- Clicking the tab slides the panel up, overlaying the bottom portion of the page
- Panel can be dismissed by clicking the handle again, clicking outside, or pressing Escape
- The page behind remains visible above the panel so users can see changes in real time

### Panel Contents

- **Prompt input** — a text field where users describe the style they want (e.g. "galaxy background with neon green text and Comic Sans")
- **Preset themes** — 5-10 MySpace-inspired starter themes the user can pick as a base before customizing:
  - Galaxy, Emo, Scene, Retro, Neon, Grunge, Pastel, Goth, Cyber, Y2K (examples)
- **Live preview** — changes are previewed on the actual profile behind the panel before committing
- **Apply button** — commits the change (subject to cooldown)
- **Cooldown timer** — shows remaining time until the next change is allowed

### Customizable Properties (Structured)

Users can influence these through their prompt. The LLM maps natural language to values within these bounds:

| Property | Constraints |
|---|---|
| Background color | Any valid hex color |
| Background gradient | LLM-generated, validated |
| Text color | Any valid hex color |
| Font family | Allowlist: Inter, Comic Sans MS, Courier New, Georgia, Impact, Papyrus, Times New Roman, etc. |
| Font size | 12px – 24px |
| Border style | none, solid, dotted, dashed, double, ridge, groove |
| Border color | Any valid hex color |
| Padding | 0 – 48px |
| Border radius | 0 – 32px |
| Animation | Preset list: none, sparkle, rainbow, pulse, marquee |

No `url()`, `expression()`, `javascript:`, `position: fixed/absolute`, or any property that could escape the profile container.

## Moderation & Safety

Two layers of protection:

1. **LLM moderation (Workers AI)** — the user's prompt is sent to the LLM, which acts as both interpreter and content filter. It outputs a **structured JSON object** of allowed property values — never raw CSS. Offensive or inappropriate prompts are rejected with a friendly message.
2. **Server-side schema validation** — the LLM output is validated against a strict Zod schema before storage. Only whitelisted properties with clamped ranges are accepted. The structured object is stored, and CSS is rendered from it at display time.

## Rate Limiting

- **1 customization change per 15 minutes** per user
- Enforced in DurableUser (same pattern as the existing post cooldown)
- The panel shows a countdown timer when the cooldown is active
- Preset selection also counts as a change

## Data Model

Theme data is stored as a structured JSON object per user in DurableUser (KV + SQLite). Example schema:

```typescript
const profileTheme = z.object({
  backgroundColor: z.string().regex(/^#[0-9a-f]{6}$/i).optional(),
  backgroundGradient: z.string().optional(),
  textColor: z.string().regex(/^#[0-9a-f]{6}$/i).optional(),
  fontFamily: z.enum(['Inter', 'Comic Sans MS', 'Courier New', 'Georgia', 'Impact', 'Papyrus', 'Times New Roman']).optional(),
  fontSize: z.number().min(12).max(24).optional(),
  borderStyle: z.enum(['none', 'solid', 'dotted', 'dashed', 'double', 'ridge', 'groove']).optional(),
  borderColor: z.string().regex(/^#[0-9a-f]{6}$/i).optional(),
  padding: z.number().min(0).max(48).optional(),
  borderRadius: z.number().min(0).max(32).optional(),
  animation: z.enum(['none', 'sparkle', 'rainbow', 'pulse', 'marquee']).optional(),
})
```

## API Endpoints

| Method | Path | Purpose |
|---|---|---|
| `POST` | `/api/profile/theme` | Submit a prompt, receive moderated theme JSON back |
| `GET` | `/api/profile/theme` | Get the current user's theme |
| `GET` | `/api/profiles/:handle/theme` | Get any user's public theme (for rendering their profile) |

## Where Themes Are Applied

- `/user/:handle` — public profile page (visible to everyone)
- `/profile` — the user's own profile view
- Theme is applied as scoped CSS custom properties on the profile container element

## Preset Themes

Ship with 5-10 built-in presets as starting points. Users can select a preset and then refine it via prompt. Presets are hardcoded in the microfrontend — no API call needed to load them.

## Related MFEs

- **[Suno Music Player](./suno-player_0-0-1.md)** — a separate MFE that lets users add a Suno playlist to their profile, completing the MySpace vibe. The customizer panel includes a "Profile Music" section where users can paste their Suno playlist URL.

## Out of Scope (v0.0.2)

- Custom background images or uploaded media
- Community theme sharing / forking
- Customizing other users' views of the feed
- Drag-and-drop layout changes
