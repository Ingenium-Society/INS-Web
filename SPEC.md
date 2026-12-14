# INS-Web specification

## Purpose

Show what INSOC students build, how the four divisions work, and what members achieve together. Membership is limited to students of the school. Public recruitment is outside the site's scope.

## Visitor journeys

| Destination | Planned experience |
| --- | --- |
| Home · `/` | An engineered door opens across the club emblem. Visitors scroll through Home, About, Divisions, Projects and Gallery in that order. |
| Division · `/divisions/[slug]/` | A shareable page with the division's introduction, signature scene, and projects. Direct links open the destination immediately. |
| Projects · `/projects/` | Browse individual builds and collaborations. Each links to one project story. |
| Project · `/projects/[slug]/` | A configurable sequence of sections tells the story and credits each participating division. |
| Gallery · `/gallery/` | Browse events by cover, name, and date. |
| Event · `/gallery/[slug]/` | A customizable album combines photos, captions, video, and links to relevant projects. |

## Homepage and navigation

The header stays visible while scrolling. On the homepage each navigation link jumps to its section, and the active link follows the section in view. About sits directly below the introduction. Divisions contains the free-rotation cube. Projects and Gallery each have a brief introduction, a preview and a link to the full page.

Keep Projects and Gallery empty until verified stories, albums and approved media are available. Use three noninteractive engineering document inserts (Design, Build and Testing) for the empty Projects folder and an archive empty state on the Projects index with a single secondary link to /#divisions. Keep the original folder opening and closing behavior. Use original landscape illustrations for the Gallery carousel when empty. Leave invented entries, dates, achievements and student photos out of the collections. The gallery index and album routes populate automatically from the events collection.

Keep all five destinations and the FX control accessible at phone widths. Allow for the sticky header when moving to an anchor. Preserve direct division links, keyboard access and browser history. Scrolling alone must not change the URL.

Each homepage chapter fills at least the space below the header. Native proximity snapping leaves room to scroll through taller content and reach the footer. On very short or strongly magnified displays the header scrolls with the page. Explicit links update the fragment. Scroll position determines the active link.

The Projects folder displays up to three stories by title. The Gallery ring previews up to five albums by event date. Both have explicit controls, keyboard and touch access, static fallbacks and direct links to their respective indexes. Album pages use a responsive media grid with captioned videos and a fullscreen photo viewer. Escape and Close return focus to the originating photo.

## Division cube and identity

When FX is on and reduced motion is off, the visible cube turns once a minute while idle. Hover, keyboard focus and direct manipulation pause the rotation. The glowing screen, sliding indicator, description and link follow the most front-facing side. Idle movement leaves the address alone and keeps live announcements silent.

The top face carries the club emblem. Each side face represents a division. Selecting a face turns the cube and reveals the corresponding description and link. Only the active screen animates. It shows an aircraft with contrails, electrical pulses, a forward pass through a neural network or a growing leaf. Keep text outside the rotating surface. The underside is a candidate for Projects. Choosing a featured build is deferred.

On division pages the same cube starts and resets to the current division. The fixed label and face pin identify the visitor’s location during inspection. The leader disappears during turns or when the face is hidden. The brand returns to the matching face on the homepage. Back returns to the previous site page, skipping section changes when browser history permits. A direct visit offers a link to the corresponding section or index instead. The homepage footer offers only Back to top, regardless of navigation history. Other footers link to Home.

Each division shares the site's navigation and has its own visual identity. Division showcases run automatically, with no parameter sliders. Aerospace & Mechanical cycles between a banking aircraft with stylised wind streamlines, a moving automotive assembly and gears/reciprocating motion. Mechatronics cycles between control circuits, electronic actuation and robotic pick-and-place. The Software & AI laptop cycles between code, API responses, simulated LLM output and infrastructure/testing. BioTech shows an evolving cross-sectional ecosystem with germination, growth, rainfall, groundwater recharge, seed dispersal and regeneration. All views are illustrative rather than real simulations. The inspection orientation is independent of playback: unrestricted arcball dragging, keyboard yaw/pitch/roll and Reset view must not restart the demonstration. Animated assembly transitions separate and reassemble components rather than morph unrelated mesh topologies. Pause playback outside the viewport or in a hidden tab. Retain representative static SVGs with FX off, reduced motion, unavailable WebGL or JavaScript disabled.

The earlier website's emblem, navy and gold palette, and division accents are visual references. The new layout and interactions follow this specification. The Anime.js homepage is a motion reference.

## Content and rendering

Use Astro, TypeScript, scoped CSS, and static HTML. The intended deployment target is Vercel. Model projects and events as separate Astro content collections, with one validated JSON file per entry. Each file has a stable slug, core metadata, and an ordered list of sections rendered by shared components. Events can reference multiple projects. A project lists all participating division IDs and appears on each corresponding division page.

## Motion, accessibility, and mobile

- Use native cross-document transitions with a steady header and distinct short destination motions: lateral engineering division entry, rising project archive, lateral project story, gallery scale reveal, album scale-and-lift, home descent and reverse return/history. Preserve browser-native navigation, using a CSS entry animation when snapshot transitions are unavailable. Explicit homepage anchor jumps retain smooth scrolling and a small destination-specific heading arrival. Do not delay navigation or replay the long homepage entrance on internal returns. As visitors scroll down, fade text and illustrations into focus in place using a 1.8-second mist reveal. Conceal incoming content below the viewport before its first visible frame. On browsers with view timelines, fade the outgoing chapter as its last third scrolls past the header. Keep initial and restored views readable. Suppress these effects and idle rotation when FX is off or reduced motion is requested.
- Use CSS 3D and SVG animations for the cube and Anime.js for the entrance. Load Three.js and GLB assets on demand for division scenes.
- Make the FX control available at the entrance. Persist an explicit choice across visits. On first visit, honor the device's reduced-motion preference.
- With FX off, start with the door open, show still previews, and skip heavy scene downloads. Switching FX off mid-scene stops the render loop.
- Support touch and keyboard selection through visible division controls. Dragging and hovering are optional. Keep descriptions and links readable on small screens.

## First milestone

The bare scaffold includes a buildable home route and project documentation. Scene assets, content entries, and the final visual design belong to later milestones.
