# INS-Web

The public showcase for Ingenium Society Club at SMA Global Darussalam Academy. The homepage opens with an optional mechanical entrance and a 3D club emblem. The homepage continues through About, a freely rotating division cube, an interactive project folder and an album carousel. The public build has seven pages until approved projects and events are added.

## Local development

Use Node.js 22.23.4 or newer and pnpm 12.21.0. Run these commands from this directory.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Run `pnpm build` to generate the static site in `dist/`. Run `pnpm preview` to serve that build locally.

Run `pnpm check:site` to rebuild and verify all generated pages. Use `pnpm check:links` to check an existing build. It requires the homepage, projects index, gallery and four division routes and checks internal links, HTML fragment IDs, local assets in HTML and CSS URLs. External URLs and resources loaded dynamically by JavaScript are outside this static check.

## Project checks

Open `/projects/` through View projects or See all projects. With no entries, the four drawings link to the divisions. Each verified project gets one story at `/projects/[slug]/` and appears in the index and on every participating division's page. The homepage previews the first three stories by title. The example builds remain separate. Follow [the authoring guide](CONTENT_MODEL.md) for real entries. Astro warns when a collection has no entries. Both project and event collections are intentionally empty until approved material arrives.

Run `pnpm check:projects` for isolated builds with zero entries, a synthetic collaboration and invalid entries. This command uses a temporary directory and leaves the site's content and `dist/` untouched. `pnpm check:projects --keep` saves a separate copy of the valid test output for local inspection.

## Browser checks

Install the Firefox version used by the project’s pinned Playwright dependency once after setup. Both browser and gallery checks use it. Repeat the install when Playwright changes.

```sh
pnpm exec playwright install firefox
pnpm check:site
pnpm check:browser
pnpm check:projects
pnpm check:gallery
```

`pnpm check:browser` checks the current `dist/` with a temporary Astro preview on a free loopback port. It exercises the entrance, saved FX choice, reduced motion, cube controls, all four division journeys, responsive widths and navigation with JavaScript disabled. It fails on browser errors and failed requests. Touch and viewport sizes are simulated. Use the checks below for visual and physical device testing.

## Gallery checks

Visit `/gallery/` for the illustrated empty state. Approved [event entries](CONTENT_MODEL.md#author-an-event) automatically create album routes, dated covers and homepage previews. Video requires a local English WebVTT track.

`pnpm check:gallery` builds isolated copies with zero, one, two and five albums. It checks ordering, related projects, invalid entries, private media isolation and Firefox interactions. `pnpm check:gallery --keep` retains the populated static build at the temporary path it prints. To inspect that copy, run `python3 -m http.server 4329 --bind 127.0.0.1 --directory <temporary-path>`. Keep fixtures out of the public tree.

- Open and close the folder by click, tap, keyboard and Escape. Check each sheet with a populated build and follow its story link. With FX off, the sheets stay open.
- Drag the Gallery ring horizontally, try both arrows and tap a side frame. Swipe vertically across a picture to scroll the page. Confirm Back returns to the chosen album preview.
- Open an album. Enlarge a photo, try swipes, arrow keys and buttons, then Escape. Check trigger focus, long captions, the caption track on the video and related story links.
- Disable JavaScript and follow the project, album and full-size image links. Check native video controls.

## Homepage checks

- Check the header, introduction and emblem at phone and desktop widths. The emblem should respond to mouse movement only with FX enabled.
- Use the sticky menu to follow Home, About, Divisions, Projects and Gallery in order. Check the section headings clear the header. On phones the logo and FX control sit above the menu.
- Open See all projects and View full gallery from the homepage. Scroll in both directions, check snapping below the menu, and reach the footer. Short screens and large text can extend a section beyond the viewport.
- Follow Explore divisions. Drag the cube vertically and diagonally, inspect the top and underside, and try Reset view. Swipe beside the cube to scroll on mobile.
- Focus the cube and use arrow keys to rotate, Shift for smaller steps and Home to restore the selected face. Try a face tap and the four named links.
- Switch divisions rapidly, then disable FX during a turn. Check that the last choice, drawing, caption and link agree. With FX off, all four controls should update immediately without downloading the timeline module.
- Test a direct link such as `/#software` and confirm that both the description and the cube reflect the requested division.
- With FX on, load `/` and let the doors finish. Reload to try Skip intro, Escape, navigation and disabling FX during playback. Skipping should leave the saved FX preference unchanged.
- Direct visits to `/#divisions` and `/#about`, history navigation and FX-off visits should bypass the entrance. Verify that the Anime.js timeline chunk is absent from the network requests on a fresh FX-off load.
- In a fresh browser profile, check that reduced motion starts FX off. Toggle FX and reload to confirm the explicit choice persists.
- Disable JavaScript and verify the section links and division summaries still work.

## Division pages

Astro generates the four `/divisions/[slug]/` pages from `src/data/divisions.ts`. The examples describe possible activities. Completed builds belong in the projects collection.

- Select each face on the homepage, follow View division and use All divisions to return to the matching cube face.
- Open a division URL directly. Inspect another division without leaving the page. The location label stays fixed, the leader hides when its face is out of view and Reset restores the current division. Use the brand to return to that face, or Home to go to the top. Only the homepage has the entrance.
- Use touch and arrow keys to adjust each diagram. With FX off, diagrams still respond to direct input. With JavaScript disabled, check the static illustrations and navigation.

## Project documentation

- [Autonomous workflow](WORKFLOW.md) describes how to authorize, review and resume local implementation.
- [Delivery queue](WORK_QUEUE.md) tracks milestones, dependencies, evidence and outstanding decisions.
- [Specification](SPEC.md) covers visitor journeys, design decisions, and milestone scope.
- [Tech stack](TECH_STACKS.md) describes the scaffold and planned dependencies.
- [Content model](CONTENT_MODEL.md) explains how to author and link project stories and event albums.
- [Contributor instructions](AGENTS.md) cover working conventions and verification.
