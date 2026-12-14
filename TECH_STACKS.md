# INS-Web tech stack

## Current scaffold

| Technology | Role |
| --- | --- |
| Node.js and pnpm 12.21.0 | Node.js 22.23.4 or newer runs the build. Use `pnpm install --frozen-lockfile` to install the versions recorded in the lockfile. |
| Astro 7.5.1 | Builds the homepage, four division pages, projects index, individual stories, gallery index and event albums into static HTML in `dist/`. |
| Astro content collections and JSON | Validate project and event files, generate one page per slug and reuse project metadata on division pages. Shared sections render text, images and captioned videos. See [CONTENT_MODEL.md](CONTENT_MODEL.md). |
| Playwright and ultrahtml | Check Firefox journeys and inspect internal links, fragments and assets in the static build. |
| Three.js 0.187.0 and GLB | Division pages import the WebGL 2 viewer within 160px of the viewport when FX is on. Only the current base model loads. Procedural geometry and frame-timed choreography add automatic demonstrations. A quaternion arcball supports unrestricted inspection; the render loop pauses offscreen and in hidden tabs. |
| Inline SVG and scoped CSS | Each division has a representative static illustration for FX-off, reduced-motion, no-WebGL and no-JavaScript visits. |
| Anime.js 5.0.1 | The entrance loads the timeline module on demand when FX is enabled. |
| CSS 3D | The hero emblem uses extruded shapes. Six HTML faces form the separate division cube. DOMMatrix handles free rotation, and the Web Animations API smooths face selection and flicks. CSS animates the active SVG and moves the indicator between division labels. |
| TypeScript | The project extends Astro’s strict configuration. |

See [package.json](package.json) for scripts and the Astro version, [tsconfig.json](tsconfig.json) for compiler settings, and [README.md](README.md) for local development commands.

## Design references

The downward scroll reveal in `src/scripts/reveal.ts` adapts the [React Bits Fade Content](https://reactbits.dev/animations/fade-content) Mist demo. Native Web Animations combine a 1.8-second opacity and blur fade with expanding soft gradient masks. The site uses no React or GSAP runtime for this effect.

The project’s [shadcn skill](.agents/skills/shadcn/SKILL.md) and [MCP configuration](.codex/config.toml) provide access to component references. The homepage adapts the Navigation Menu, Empty and Item examples using native links, Astro components and scoped CSS. Keep the club’s colors, typography, accessible focus styles and FX settings when adapting future examples.

The [React Bits Folder](https://reactbits.dev/components/folder) and [Circular Carousel](https://reactbits.dev/components/circular-carousel) demos informed the hinged cover, fanned inserts, perspective and drag-to-select behavior. We reviewed David Haz’s [TypeScript components](https://github.com/DavidHDev/react-bits/tree/c58b18c20c0ef0e22a22b01fec3ae2ff59f5d5e3/src/ts-default/Components) and [MIT + Commons Clause terms](https://github.com/DavidHDev/react-bits/blob/c58b18c20c0ef0e22a22b01fec3ae2ff59f5d5e3/LICENSE.md). INSOC uses original Astro, scoped CSS, SVG and TypeScript implementations. No third-party component code, example images or React runtime ships with these interactions.

The shadcn Carousel and Dialog examples informed the control grouping and accessible labels. A native modal dialog supplies focus containment and Escape. The carousel and lightbox share a horizontal pointer handler with native vertical panning and pinch zoom. The homepage uses document-level CSS Scroll Snap with the measured sticky header offset. The static HTML contains all story, photo and album links.

## Planned implementation

| Technology | Where it fits |
| --- | --- |
| Astro components and scoped CSS | Share page layouts, typography, navigation, and media sections. Give each division its own styling and scene. |
| Vercel | Planned host for the static output of `pnpm build`. |

## FX preference

The shared layout resolves `data-fx` on the root element before first paint and dispatches `fxchange` on the document when the setting changes. The entrance and cube listen for this event to stop motion. Re-enabling FX leaves the current page open.

Read the saved FX setting before starting a scene. For a first visit, derive the initial setting from `prefers-reduced-motion`. With FX off, show the open entrance and still previews, and keep links and division controls usable. When a visitor switches FX off mid-scene, stop active timelines and rendering loops. Persist their choice for subsequent pages and visits.
