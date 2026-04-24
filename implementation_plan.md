# Websockets & Tags Implementation Plan

This plan details how we will integrate WebSockets for real-time autocomplete and job tracking, and implement the newly requested Tags features across the frontend.

## Proposed Changes

### WebSockets Integration
Instead of creating one-off WebSocket connections inside components, I will create a reusable utility or hook (`src/useWebSocket.ts` or similar) to manage the connection to `ws://localhost:8000/ws`.

#### Autocomplete (`src/pages/Search.tsx`)
- **[MODIFY]** `SongAutocomplete`: Remove the `listSongs` API call. Replace it by sending `{ type: "autocomplete", query: seedSong }` over the WebSocket.
- Render the `results` received from `{ type: "autocomplete" }`. Since the new payload gives only `{ title, artist }` instead of the full `Song` object, I'll update the dropdown mapping to work with this format.

#### Job Updates (`src/pages/Admin.tsx`)
- **[MODIFY]** `Admin`: Remove the `setInterval` HTTP polling for `loadJobs` and `getJob`.
- On mount, connect to the WebSocket and send `{ type: "jobs_watch" }`.
- Listen for `{ type: "jobs_update" }` frames and update the `jobs` state directly with real-time data.
- When the component unmounts, send `{ type: "jobs_unwatch" }`.

### Tags Management
The API contract introduces new `GET /admin/tags`, `POST /admin/songs/:id/tags`, and `DELETE /admin/songs/:id/tags/:tag`.

#### Tags Overview (`src/pages/Admin.tsx`)
- **[MODIFY]** `Admin`: Add a "Tags" tab to the Admin dashboard.
- Display the result of `GET /admin/tags` showing a list of tags and their `count` (number of songs with the tag).

#### Song Tags Management (`src/pages/Songs.tsx` - Library)
- **[MODIFY]** `Songs`: Update the song cards in the library to display their existing tags.
- Add an interactive element (e.g., a small "Add Tag" button or input field) to each song row in the Library. This will allow triggering `POST /admin/songs/:id/tags` to tag a song, and `DELETE` to untag.

### `src/api.ts` & `src/types.ts`
- **[MODIFY]** Update `types.ts` to add `TagWithCount` and update `Song` with `tags: string[]`.
- **[MODIFY]** Add standard HTTP API wrappers for the Tags endpoints in `api.ts`.

## Open Questions

> [!IMPORTANT]
> - For managing a song's tags (`POST` / `DELETE`), is doing this inline on the **Library (`Songs.tsx`)** page the correct approach? Or would you prefer a separate tag-management dialog?
> - For WebSockets, do you want a single shared global WebSocket connection for the whole app (in a Context), or is it fine to open independent `WebSocket` connections when the `Search` and `Admin` pages mount?

## Verification Plan
1. Test Autocomplete: Type in the search box on the home page and verify WebSocket frames are exchanged and results appear.
2. Test Job Polling: Go to Admin, trigger an ingest, and watch the progress bar animate smoothly based on WS updates without HTTP polling.
3. Test Tags: In Admin, verify the Tags tab loads tags. In Library, test adding and removing a manual tag on a specific song.
