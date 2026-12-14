# Navigation motion

The motion system uses the site's existing native cross-document View Transition opt-in and a CSS entry fallback. No additional animation dependency, client router, loading overlay or intentional navigation delay is introduced. Links, scroll restoration, hashes, keyboard navigation and the sticky masthead remain browser-native.

| Destination | Content motion | Duration |
| --- | --- | --- |
| Division | Gentle sideways reveal with slight scale | 360 ms |
| Projects index | Document-like upward lift | 340 ms |
| Project story | Lateral page turn | 320 ms |
| Gallery index | Soft zoom reveal | 360 ms |
| Event album | Small scale-and-lift reveal | 340 ms |
| Home | Descending content reveal, no entrance replay on internal returns | 300 ms |
| Back/Forward | Reversed lateral motion | 280 ms |
| Other internal destinations | Gentle fade/lift | 280 ms |

Explicit home section links retain smooth native anchor scrolling. Each heading has its own short transform arrival. The existing mist reveal, cube rotation, folder mechanics, gallery controls, and introductory door remain separate. Ordinary scrolling does not trigger the anchor arrival animation. Direct first visits and reloads retain existing entrance rules. External links, downloads, modifier clicks, and new tabs are not intercepted. FX off and prefers-reduced-motion disable navigation motion, including in-progress transitions. Without JavaScript the page remains fully navigable.

The source uses the Navigation API and a short-lived, same-tab sessionStorage intent to distinguish internal visits. Browser history is still controlled by the browser. On engines without native cross-document snapshots, only the arriving page is animated.

## Local verification

Run pnpm check:site, then pnpm check:transitions (Chromium and Firefox), pnpm check:browser and the project/gallery fixture checks. Install the Playwright Chromium and Firefox browsers if missing. Check real desktop and mobile navigation, the masthead, FX cancellation and Back/Forward. Project story and album motion require populated fixture content for visual verification. Verify both kinds against actual rendered routes before release.

Branch created independently from main while the project archive PR was still open. No production deployment or merge. Source checked through GitHub; build and browser execution unavailable in the connected environment.
