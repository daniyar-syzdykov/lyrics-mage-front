# Handoff: Lyrics Mage

> **Last updated:** April 23, 2026 — includes dark mode, theme toggle, autocomplete, sponsored detail pages, and streaming links.

## Overview
Lyrics Mage is a semantic song search service. Users can find songs by describing a feeling, selecting moods, pasting a lyric snippet, or finding songs similar to a seed song. Results show semantic match scores, matched lyric previews, and full song detail pages with highlighted matching lines.

## About the Design Files
The files in this bundle are **high-fidelity design references built in HTML/React**. They are prototypes showing intended look, layout, copy, and behavior — not production code to copy directly. Your task is to **recreate these designs in your target codebase** (React, Next.js, Vue, SwiftUI, etc.) using its established patterns, libraries, and component systems. If no codebase exists yet, React + TypeScript is recommended.

## Fidelity
**High-fidelity.** Pixel-perfect mockups with final colors, typography, spacing, interactions, and copy. Recreate as closely as possible using your codebase's existing patterns.

---

## Design Tokens

### Colors (CSS custom properties)
```css
--bg:             oklch(98.5% 0.007 285)   /* warm off-white, page background */
--surface:        #ffffff                   /* card / panel surface */
--surface-2:      oklch(96.5% 0.011 285)   /* tab bar bg, secondary surfaces */
--border:         oklch(89% 0.013 285)      /* standard border */
--border-subtle:  oklch(93.5% 0.009 285)   /* card borders, dividers */
--text:           oklch(13% 0.022 285)      /* primary text */
--text-2:         oklch(40% 0.018 285)      /* secondary text, artist names */
--text-3:         oklch(62% 0.01 285)       /* tertiary text, labels, timestamps */
--accent:         oklch(48% 0.24 295)       /* primary violet — CTAs, focus rings */
--accent-hover:   oklch(42% 0.27 295)       /* accent hover state */
--accent-soft:    oklch(95.5% 0.055 295)    /* accent tinted background */
--accent-mid:     oklch(74% 0.13 295)       /* accent subtitle text */
--gold:           oklch(68% 0.155 78)       /* "Why matched" / sponsored labels */
--gold-soft:      oklch(96.5% 0.065 85)     /* gold tinted background */
```

### Per-song accent colors
Each song has a `hue` value. Use these formulas:
- **Dot / strong color:** `oklch(54% 0.20 {hue})`
- **Soft background:** `oklch(95% 0.06 {hue})`
- **Album art gradient:** `linear-gradient(145deg, oklch(80% 0.12 {hue} / 0.4), oklch(54% 0.20 {hue} / 0.3))`

### Dark mode tokens
```css
/* Applied via [data-theme="dark"] on <html> */
--bg:            oklch(16% 0.016 285);
--surface:       oklch(20% 0.018 285);
--surface-2:     oklch(23.5% 0.016 285);
--border:        oklch(34% 0.022 285);
--border-subtle: oklch(26% 0.018 285);
--text:          oklch(95% 0.007 285);
--text-2:        oklch(74% 0.012 285);
--text-3:        oklch(55% 0.009 285);
--accent:        oklch(64% 0.22 295);
--accent-soft:   oklch(26% 0.07 295);
--gold:          oklch(74% 0.14 78);
--gold-soft:     oklch(23% 0.05 85);
--bg-glass:      oklch(16% 0.016 285 / 0.88);  /* sticky header backdrop, dark */
```
Set `data-theme="dark"` on `<html>` to activate. Persist in `localStorage` key `lm-theme`.

### Typography
| Role | Font | Size | Weight | Notes |
|---|---|---|---|---|
| Brand wordmark | Cormorant Garamond | 24px (small: 19px) | 500 | letter-spacing: -0.01em |
| Song title (detail) | Cormorant Garamond | 36px | 500 | letter-spacing: -0.01em, line-height: 1.08 |
| Empty state heading | Cormorant Garamond | 28px | 500 | |
| UI / body | DM Sans | 15–16px | 300–500 | -webkit-font-smoothing: antialiased |
| Labels / caps | DM Sans | 11px | 600 | uppercase, letter-spacing: 0.09em |
| Match line preview | DM Sans | 12px | 300 | italic, color: --text-3 |

### Spacing & Radius
- **Base radius:** 14px (cards, inputs)
- **Small radius:** 8–10px (album art, inner elements)
- **Pill radius:** 100px (chips, badges)
- **Card gap (list):** 7px
- **Card gap (grid):** 12px
- **Page padding:** 24px horizontal

### Shadows
- **Card hover:** `0 4px 18px oklch(0% 0 0 / 0.06)`
- **Grid card hover:** `0 8px 28px oklch(0% 0 0 / 0.09)`
- **Search bar focus:** `0 4px 28px oklch(48% 0.24 295 / 0.14)`
- **Filter panel:** `-12px 0 48px oklch(0% 0 0 / 0.1)`
- **Dropdown:** `0 8px 24px oklch(0% 0 0 / 0.1)`

---

## Screens & Views

### 1. Home / Search Screen

**Purpose:** Entry point. User picks a search mode and enters their query.

**Layout:**
- Full-viewport centered column, `max-width: 620px`, `padding: 40px 24px`
- Subtle radial gradient background: `radial-gradient(ellipse, oklch(48% 0.24 295 / 0.06), transparent 70%)` centered at 30% from top
- Brand block centered above the card, `margin-bottom: 52px`
- Mode tab bar + input card stacked vertically

**Brand block:**
- Logo: star SVG (26×26) + "Lyrics Mage" in Cormorant Garamond 24px/500
- Tagline below: `"Find any song — by feeling, memory, or meaning."` — Cormorant Garamond 15px italic, color: `--text-3`, `margin-top: 14px`

**Mode tab bar:**
- 4 tabs: "Describe it", "By mood", "Paste lyrics", "Similar to…"
- Container: `background: --surface-2`, `border-radius: 11px`, `padding: 4px`, flex row with `gap: 3px`
- Active tab: `background: --surface`, `border-radius: 8px`, `box-shadow: 0 1px 4px oklch(0%0 0/0.08)`, `font-weight: 500`, `color: --text`
- Inactive tab: transparent bg, `color: --text-3`, `font-weight: 400`

**"Describe it" input:**
- Outer glow div: absolute inset -3px, radial gradient violet glow, `filter: blur(6px)`, visible only when focused (animated with `glow-pulse` keyframes, opacity 0→0.22)
- Input container: `background: --surface`, `border: 1.5px solid` (focused: `oklch(65% 0.18 295)`, unfocused: `--border`), `border-radius: 14px`, `box-shadow` on focus
- Search icon (18×18) left, `margin-left: 18px`
- Input: `padding: 18px 12px`, `font-size: 16px`, `font-weight: 300`
- Animated placeholder: cycles every 3.5s with opacity fade transition (300ms)
- Clear button (×) when input has value
- "Search" CTA button: `padding: 10px 22px`, `background: --accent`, white text, `border-radius: 9px`, `margin: 8px`

**"By mood" panel:**
- 10 mood chips in a flex-wrap grid
- Each chip: colored dot (7px circle) + label, `padding: 8px 15px`, pill border, color derived from mood hue
- Selected: colored border + soft background tint
- CTA button appears once ≥1 mood selected

**"Paste lyrics" panel:**
- `<textarea>` with `min-height: 148px`, `padding: 18px 20px`, `font-weight: 300`, `line-height: 1.65`
- Bottom row: hint text "⌘ + Enter to search" + "Find this song" button (disabled until text entered)

**"Similar to…" panel (autocomplete):**
- Search input with magnifier icon
- **Dropdown:** appears below input when typing, `border-radius: 0 0 10px 10px`, border continues from input
  - Each row: 34×34 mini album art + title (bold-highlighted match) + artist + arrow icon
  - Highlighted match text: `font-weight: 600`, `color: --accent`
  - Active row: `background: --accent-soft`
  - Keyboard nav: ↑↓ to navigate, Enter to select, Esc to close
- Quick pick chips below input when empty (pill buttons, `font-size: 12px`)
- "Find similar songs →" CTA appears once a song is entered

**Example query chips (Describe mode only, when empty):**
- Row of 4 pill buttons below the card: "songs about leaving home", "feeling seen but alone", "road trip at golden hour", "letting go of an old self"

---

### 2. Results Screen

**Purpose:** Display ranked search results; allow filtering and view switching.

**Layout:**
- Sticky header (blur backdrop) with back button, logo, compact search input
- Content area: `max-width: 920px`, `padding: 22px 24px`

**Sticky header:**
- `backdrop-filter: blur(18px)`, `background: oklch(98.5% 0.007 285 / 0.88)`
- Left: back button ("← Back") + small logo
- Right: compact search input (full-width flex remainder)

**Filter / view row:**
- Genre chips (pill buttons): "Indie", "Folk", "Pop", "Rock", "Electronic", "Alt-Country"
  - Active: `border: 1.5px solid --accent`, `background: --accent-soft`, `color: --accent`
- "More filters" button → opens filter panel
- List/Grid toggle (two icon buttons)

**Results count line:** `"{n} songs matched "{query}""` — `font-size: 13px`, `color: --text-3`

**Song card (list view):**
- `padding: 13px 18px`, `border: 1px solid --border-subtle`, `border-radius: 14px`, `background: --surface`
- Hover: `border-color: --border`, `box-shadow: 0 4px 18px oklch(0%0 0/0.06)`, `translateY(-1px)`
- Left to right: rank number → 46×46 album art → song info → mood pills → match ring → duration
- Song info: title (15px/500) + "Artist · Album" (13px/color: --text-2) + italic match line (12px/--text-3)
- Mood pills: colored dot + label, `font-size: 11px`, soft background
- Match ring: conic-gradient circle, inner white circle, score number in center (9px)

**Song card (grid view):**
- `padding: 18px`, `border-radius: 16px`, min-width 230px
- Hover: `box-shadow: 0 8px 28px`, `translateY(-2px)`
- Top row: 54×54 album art (left) + match ring (right)
- Title → artist → italic match line (left-border accent) → mood pills

**Sponsored card (after position 3):**
- Gold-tinted top strip: `background: --gold-soft`, `border-bottom: 1px solid oklch(68% 0.155 78 / 0.15)`
- "✦ Sponsored" label (11px/600/uppercase/--gold) left, × dismiss button right
- Content row same layout as regular card but with "Listen now" CTA button instead of match ring
- Outer border: `1.5px solid oklch(68% 0.155 78 / 0.35)`
- Clicking opens full sponsored detail page

**Filter panel (slide-in):**
- Fixed right panel, `width: 310px`, slides in from right (`translateX(32px)` → `0`)
- Backdrop: `background: oklch(0%0 0/0.28)`, `backdrop-filter: blur(4px)`
- Sections: Mood chips, Era chips, Language chips, Match threshold range slider
- "Apply filters" primary CTA, "Clear all" text button below

---

### 3. Song Detail Screen

**Purpose:** Full song info, lyrics with highlighted match, streaming links, related songs.

**Layout:**
- Sticky header (same pattern as results)
- Content: `max-width: 740px`, `padding: 32px 24px 64px`

**Song hero:**
- 108×108 album placeholder (radius 16px) + info block flex row, `gap: 24px`, wraps on mobile
- Title: Cormorant Garamond 36px/500
- Artist: 17px/--text-2
- Meta: "Album · Year · Genre" 14px/--text-3
- Match badge: `background: --accent-soft`, `border-radius: 10px`, ring + "X% match" + "Semantic similarity"
- Mood pills inline
- **Sponsored songs:** show "✦ Sponsored" gold pill badge instead of match badge

**"Listen on" row** (above "Why matched"):
- Label: "LISTEN ON" caps 11px/600/--text-3
- 4 service buttons: Spotify, Apple Music, YouTube, Tidal
- Each button: `padding: 9px 16px`, service icon (16×16) + name + external arrow icon
- Hover: border and text take on service brand color, bg gets tinted version of that color
- Service colors: Spotify `#1DB954`, Apple Music `#FA2D48`, YouTube `#FF0000`, Tidal `#26252B`

**"Why this matched" card:**
- `background: --gold-soft`, `border: 1px solid oklch(68% 0.155 78 / 0.22)`, `border-radius: 12px`
- Label: "✦ WHY THIS MATCHED" (sponsored: "✦ FEATURED TRACK")
- Body: 14px explanation text, `line-height: 1.65`, `color: --text-2`

**Tab bar:** "Lyrics", "About", "Similar songs"
- Active: `color: --accent`, `border-bottom: 2px solid --accent`

**Lyrics tab:**
- Section label: 11px/600/uppercase/--text-3, `margin-bottom: 10px`
- Highlighted section: `background: oklch(48% 0.24 295 / 0.04)`, `border-left: 3px solid oklch(48% 0.24 295 / 0.5)`, `border-radius: 12px`, `padding: 14px 18px`
- Matched lines: `<mark>` with `background: oklch(68% 0.155 78 / 0.28)`, `border-radius: 4px`, `padding: 1px 4px`
- Line height: 1.85, font-size: 16px
- Empty lines rendered as `height: 0.7em` spacers

**About tab:**
- Prose paragraphs, `line-height: 1.75`, `color: --text-2`
- 2-column metadata grid: Duration, Genre, Released, Album — each in a surface card

**Similar songs tab:**
- List rows: 44×44 album art + title + artist + match line + match ring
- Hover: `border-color: --border`, `translateX(5px)`

---

### 4. Empty State Screen

**Purpose:** No results found — guide user to try a different search.

**Layout:** Centered column in remaining viewport height

**Elements:**
- 72×72 circle icon (`background: --surface-2`, dashed star SVG)
- "No spell found" — Cormorant Garamond 28px/500, `margin-bottom: 16px`
- Subtext paragraph — 15px/--text-2, `max-width: 340px`
- 4 suggestion buttons (full-width, left-aligned): "✦ Describe an emotion or memory", etc.
  - Hover: `border-color: --accent`, `color: --accent`

---

## Interactions & Animations

### Page transitions
- All screens: `fadeUp` animation on mount — `opacity: 0 → 1`, `translateY(14px → 0)`, `0.45s cubic-bezier(0.22,1,0.36,1)`
- Staggered list items: each child delayed by 55ms increments

### Search bar focus
- Border color transitions to `oklch(65% 0.18 295)` over 350ms
- Box shadow: `0 4px 28px oklch(48% 0.24 295 / 0.14)`
- Radial glow div below input fades in, `glow-pulse` keyframe animation (opacity 0.18↔0.32, 2.5s ease-in-out infinite)

### Animated placeholder
- Text cycles every 3.5s: current text fades out `translateY(-6px)`, new text fades in `translateY(6px → 0)`
- Transition: `opacity 0.3s, transform 0.3s`

### Autocomplete dropdown
- Appears immediately on input focus when suggestions exist
- Input border-radius becomes `10px 10px 0 0` when dropdown open (seamless join)
- Active row highlighted on hover and keyboard navigation

### Filter panel
- Slides in from right: `slideInRight` — `translateX(32px) → 0`, `opacity: 0 → 1`, 0.35s
- Backdrop fades in: `fadeIn`, 0.3s
- Click outside closes both

### Card interactions
- List row hover: `translateY(-1px)`, shadow, border darkens — `0.18s`
- Grid card hover: `translateY(-2px)`, heavier shadow — `0.18s`
- Similar songs row hover: `translateX(5px)` — `0.18s`
- Sponsored card dismiss: instant unmount (no animation)

---

---

## API Contract Alignment

### Search — `POST /search`
Request body (JSON):
```ts
{
  song?: string    // song title to search by
  lyrics?: string  // raw lyrics text to search by
  scorer?: string  // "semantic" | "semantic-rerank" | "tfidf" | "hybrid" (default: "hybrid")
  limit?: number   // 1–100 (default: 10)
}
```
The UI exposes scorer selection via a `ScorerPicker` component shown below every search mode input.

### Song data fields displayed
All fields come from `GET /songs/:id` (`Song` type):
| Field | Where shown |
|---|---|
| `title`, `artist`, `album`, `year` | Hero, cards |
| `dominant_emotion` | Detail → About tab (colored pill) |
| `valence`, `arousal` | Detail → About tab (animated bars, 0–1) |
| `lexical_diversity`, `rhyme_density`, `repetition_score` | Detail → About tab (bars) |
| `avg_line_length`, `word_count` | Detail → About tab (stat rows) |
| `language`, `explicit` | Detail → About tab (metadata grid) |
| `sources` | Detail → About tab (stat row) |
| `score` (from `SimilarSong`) | Match ring (0–100 display) |
| `sponsored` | Gold badge, "Featured track" card, no match ring |

### Scorer options
| ID | Label | Notes |
|---|---|---|
| `semantic` | Semantic | Transformer embeddings |
| `semantic-rerank` | Semantic+Rerank | Cross-encoder re-ranking pass |
| `tfidf` | TF-IDF | Fast keyword similarity |
| `hybrid` | Hybrid | Default; 0.7/0.3 blend |

---

## Admin Screen

Accessible via "Admin" link in Home and Results headers.

### Layout
- Sticky header: back button + logo + "Admin" badge + "Run ingest" CTA button
- Tab bar: Jobs · Scorers · Health
- Content area: `max-width: 960px`

### Jobs tab (`GET /admin/jobs`)
- List of `JobStatus` objects, newest first
- Each card: `job_id` (monospace) + status badge + timestamps grid + errors
- **Status badge colors:**
  - `complete` → green (`oklch(42% 0.18 145)`)
  - `in_progress` → amber (`oklch(52% 0.18 60)`)
  - `queued` → neutral (`var(--text-3)`)
  - `deferred` → orange (`oklch(52% 0.18 48)`)
  - `cancelled` → red (`oklch(52% 0.18 18)`)
- **Progress bar** shown for `in_progress` jobs (animated glow pulse)
- **Cancel button** (`POST /admin/jobs/:job_id/cancel`) shown on `queued` and `in_progress` jobs only
- **"Run ingest"** button (`POST /admin/ingest`) in header; shows loading state, adds new queued job to list, shows toast confirmation

### Scorers tab (`GET /admin/scorers`)
- Card per scorer: name (monospace bold) + "Default" badge for hybrid + description + model + dimensions

### Health tab (`GET /health`)
- Status card: green check (ok) or amber warning (error)
- Shows `{ "status": "ok" }` response inline
- Metadata grid: Base URL, Version, Uptime, Songs indexed

### Toast notifications
- Fixed bottom-center, `background: var(--text)`, `color: var(--bg)`
- `border-radius: 10px`, `padding: 10px 20px`, `font-size: 13px`
- Auto-dismisses after 3 seconds
- `fadeUp` animation on appear

---


- Fixed position: `top: 14px; right: 20px; z-index: 200` — renders at App level, visible on all screens
- 36×36px circle, `border-radius: 50%`, `border: 1.5px solid var(--border)`, `background: var(--surface)`
- Hover: `border-color: var(--accent)`, `color: var(--accent)`, `transform: scale(1.08)`
- Icons: sun SVG (light mode) / moon SVG (dark mode), 16×16
- On toggle: set `document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light')`
- Persist in `localStorage` key `lm-theme`; read on mount to restore preference

---

## Autocomplete ("Similar to…" mode)

**Component:** `SongAutocomplete`

- Input with magnifier icon + × clear button
- Dropdown appears when `value.length > 0` AND matches exist (filter by title OR artist, case-insensitive, max 7 results)
- Input border-radius: `10px 10px 0 0` when open (seamlessly joins dropdown)
- Dropdown: `border-radius: 0 0 10px 10px`, same border color as focused input, `border-top: none`
- **Each row:** 34×34 mini album art (hue-tinted gradient) + title + artist + album + arrow icon
  - Matching substring: `font-weight: 600`, `color: var(--accent)` (bold highlight)
  - Active row background: `var(--accent-soft)`
- Keyboard nav: ↑↓ moves selection, Enter selects or submits, Esc closes
- `onBlur` closes after 150ms delay (allows click to register)
- Quick pick chips shown when input is empty
- "Find similar songs →" CTA appears once a value is entered

---

## State Management

| Variable | Type | Description |
|---|---|---|
| `screen` | `'home' \| 'results' \| 'detail' \| 'empty' \| 'admin'` | Current active screen |
| `darkMode` | `boolean` | Light/dark theme; synced to `data-theme` on `<html>` |
| `searchState` | `{ query, mode, selectedMoods }` | Last search parameters |
| `selectedSong` | Song object or null | Song open in detail view |
| `view` (results) | `'list' \| 'grid'` | Results display mode |
| `filterOpen` | boolean | Filter panel visibility |
| `activeGenres` | string[] | Active genre filter chips |
| `activeMoods` | string[] | Active mood filters |
| `tab` (detail) | `'lyrics' \| 'about' \| 'similar'` | Active detail tab |
| `scorer` | string | Active scorer: `semantic` / `semantic-rerank` / `tfidf` / `hybrid` |
| `seedSong` | string | Autocomplete input value |
| `selectedMoods` | string[] | Home mood picker selection |
| `dismissed` (sponsored) | boolean | Whether sponsored card was dismissed |

**Persistence:** `screen` is saved to `localStorage` as `lm-screen` (restore to `home` if value is `results` or `detail`, since state won't be available on reload).

---

## Data Model

### Song
```typescript
interface Song {
  id: number;
  title: string;
  artist: string;
  album: string;
  year: number;
  genre: string;
  moods: string[];       // mood IDs from MOODS list
  match: number | null;  // 0–100, null for sponsored
  duration: string;      // "3:42"
  hue: number;           // 0–360, used for per-song color
  matchLine: string;     // single matched lyric snippet
  lyrics?: LyricsSection[];
  sponsored?: boolean;
}

interface LyricsSection {
  section: string;       // "Verse 1", "Chorus", etc.
  lines: string[];       // empty string = spacer line
  highlight: number[];   // line indices to highlight (gold mark)
}
```

### Mood
```typescript
interface Mood {
  id: string;
  label: string;
  hue: number;  // used to derive color via oklch
}
```

---

## Ad Integration

### Sponsored card
- Inserted at position index 3 in results (list + grid)
- Visually distinct: gold top strip with "✦ Sponsored" label + × dismiss button
- Dismissable (state: `dismissed: boolean`)
- Clickable → navigates to full detail page
- Detail page shows "✦ FEATURED TRACK" instead of "✦ WHY THIS MATCHED"
- No match ring rendered for sponsored songs

### "Listen on" streaming links
- Displayed on every song detail page above the "Why matched" card
- 4 services: Spotify, Apple Music, YouTube, Tidal
- Hover state: brand color border + tinted background + icon fill change

---

## Assets & Icons
- All icons are inline SVGs (no icon library required)
- Album art: generated placeholder using CSS gradients + SVG concentric circles — replace with real artwork
- Logo mark: 5-point star SVG (`26×26` viewport), filled + stroked in `--accent`
- Google Fonts: `Cormorant+Garamond` (weights 300,500,600 + italic) and `DM+Sans` (opsz 9..40, weights 300–600)

```html
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,500;0,600;1,300;1,500&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600&display=swap" rel="stylesheet">
```

---

## Files in This Bundle
| File | Description |
|---|---|
| `README.md` | This document — full implementation spec |
| `Lyrics Mage.html` | Complete hi-fi interactive prototype (React/Babel, single file) |

Open `Lyrics Mage.html` in a browser to explore the full interactive prototype. All screens, interactions, and states are implemented there.
