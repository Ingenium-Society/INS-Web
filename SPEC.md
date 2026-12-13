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

Keep Projects and Gallery empty until verified stories, albums and approved media are available. Use illustrative inserts for the Projects folder and original landscape illustrations for the Gallery carousel when empty. Leave invented entries, dates, achievements and student photos out of the collections. The gallery index and album routes populate automatically from the events collection.

Keep all five destinations and the FX control accessible at phone widths. Allow for the sticky header when moving to an anchor. Preserve direct division links, keyboard access and browser history. Scrolling alone must not change the URL.

Each homepage chapter fills at least the space below the header. Native proximity snapping leaves room to scroll through taller content and reach the footer. On very short or strongly magnified displays the header scrolls with the page. Explicit links update the fragment. Scroll position determines the active link.

The Projects folder displays up to three stories by title. The Gallery ring previews up to five albums by event date. Both have explicit controls, keyboard and touch access, static fallbacks and direct links to their respective indexes. Album pages use a responsive media grid with captioned videos and a fullscreen photo viewer. Escape and Close return focus to the originating photo.

## Division cube and identity

The top face carries the club emblem. Each side face represents a division. Selecting a face turns the cube, plays a short preview, and reveals a description and a link to the division page. Keep text outside the rotating surface. The underside is a candidate for Projects. Choosing a featured build is deferred.

On division pages the same cube starts and resets to the current division. The fixed label and face pin identify the visitor’s location during inspection. The leader disappears during turns or when the face is hidden. Both the brand and All divisions return to the matching face on the homepage. The explicit Home link still leads to the top.

Each division shares the site's navigation and has its own visual identity. The scene ideas under consideration are an aircraft for Aerospace & Mechanical Engineering, electronics for Mechatronics Engineering, a layered data visualization for Software & AI Engineering, and a globe or ecosystem for BioTech & Environmental Engineering.

The earlier website's emblem, navy and gold palette, and division accents are visual references. The new layout and interactions follow this specification. The Anime.js homepage is a motion reference.

## Content and rendering

Use Astro, TypeScript, scoped CSS, and static HTML. The intended deployment target is Vercel. Model projects and events as separate Astro content collections, with one validated JSON file per entry. Each file has a stable slug, core metadata, and an ordered list of sections rendered by shared components. Events can reference multiple projects. A project lists all participating division IDs and appears on each corresponding division page.

## Motion, accessibility, and mobile

- Use CSS 3D for the cube and Anime.js for door and preview sequences. Load Three.js and GLB assets on demand for division scenes.
- Make the FX control available at the entrance. Persist an explicit choice across visits. On first visit, honor the device's reduced-motion preference.
- With FX off, start with the door open, show still previews, and skip heavy scene downloads. Switching FX off mid-scene stops the render loop.
- Support touch and keyboard selection through visible division controls. Dragging and hovering are optional. Keep descriptions and links readable on small screens.

## First milestone

The bare scaffold includes a buildable home route and project documentation. Scene assets, content entries, and the final visual design belong to later milestones.
