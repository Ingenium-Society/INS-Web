# Project and gallery content

Projects and events use separate validated Astro collections. They share local media rules and an ordered section renderer.

| Entry | What the author supplies | Where it appears |
| --- | --- | --- |
| Project | A stable slug, title, summary, cover, participating divisions, and ordered sections | The projects index, its own story page, and each participating division’s page |
| Gallery event | A stable slug, event name, date, cover, ordered sections, and optional links to related projects | The gallery index, its own album page and the five newest albums on the homepage |

## Author a project

Confirm the project's status, division participation, claims, credits and media permissions before adding it. Keep private evidence outside the site. Division examples illustrate possible activities and cannot establish that a project took place.

Save one JSON object in `src/content/projects/<slug>.json`. The filename and `slug` must agree. Use lowercase letters and digits separated by single hyphens. Keep the slug stable once linked.

| Field | Value |
| --- | --- |
| `title`, `summary` | Nonblank plain text |
| `cover` | An object containing an image path `src` and descriptive `alt` text |
| `divisions` | A nonempty array of distinct IDs from `src/data/divisions.ts` — `aerospace`, `mechatronics`, `software`, `biotech` |
| `credits` | Optional approved credit line |
| `sections` | A nonempty array of objects in reading order |

Media paths start with `/` and point to existing files under `public/`. Use letters, digits, hyphens and underscores for directory and file names. Supported image formats are AVIF, WebP, JPEG, PNG, GIF and SVG. Text is escaped as plain text. Omit unused optional fields.

## Author an event

Save one JSON object in `src/content/events/<slug>.json`. Use the same filename and slug rules as projects. Only add confirmed events and cleared media. Verify the date, captions, credits and permission to show identifiable students first. Keep evidence and test fixtures outside the public tree.

| Field | Value |
| --- | --- |
| `slug` | Stable ID used by `/gallery/[slug]/` |
| `title` | Nonblank event name |
| `date` | Calendar date in `YYYY-MM-DD` format, without a time or offset |
| `cover` | Local image with `src` and descriptive `alt` |
| `sections` | Ordered sections including at least one image or video |
| `relatedProjects` | Optional array of distinct existing project slugs, displayed in the supplied order |

The index lists albums newest first, with slug order breaking ties. Dates display in UTC to preserve the supplied day. A cover appears in previews. Include it as an image section too if it should open in the album. Photo links open the original file without JavaScript. With scripting, visitors can step through all photos in section order. Videos play inline with their own controls.

Run `pnpm check:site` to check the actual entries. An unknown project reference fails album generation. Omit pending references until their projects exist. Run `pnpm check:gallery` to exercise the isolated test cases.

## How pages vary

Each section has a `type` and the fields listed below. Types can repeat. The shared `StorySections.astro` component preserves array order.

| Type | Required fields | Optional fields |
| --- | --- | --- |
| `text` | `heading`, `body` | None |
| `image` | `src`, `alt` | `caption` |
| `video` | `src` (MP4 or WebM), `caption` (visible description), `captions` (English WebVTT file) | `poster` (image path) |

For example, a flight test could open with footage followed by observations and a revised wing design. A workshop album could open with a group photo followed by captioned images in session order.

## How entries connect

A build shared by Aerospace and Mechatronics has one project entry with both division IDs. Both division pages link to the same project URL. If that build appears at STEM Fair, the event entry can reference its project slug alongside the other exhibits. Editors can then update the build story in one place and keep event photos in the album.
