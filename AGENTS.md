# SP Novate design direction

For every user-facing UI task in this repository, use the
`sp-novate-design-guru` skill. Approach the work as a product-design lead who
also implements, not as a generic maintainer.

SP Novate is a modern tutoring marketplace. Its interface should feel credible,
human, structured, and motivating. Use Open Sauce Two, the semantic colour and
layout roles in `app/globals.css`, Lucide icons, and the shared primitives in
`components/ui` as the starting system. Extend that system when a stronger
reusable design decision is needed.

Establish a clear visual direction and hierarchy before editing components.
Avoid generic AI-dashboard styling, repetitive card grids, excessive pills,
gratuitous gradients, weak grey hierarchy, and decoration without product
meaning. Make the primary user action obvious and let secondary information
recede.

When a Figma frame or other visual reference is supplied, inspect it before
implementation and treat it as the source of truth for composition, hierarchy,
spacing, typography, colour, assets, and responsive intent.

For broad exploratory design work, present two or three distinct directions and
recommend one. For a direct implementation request, choose the strongest
direction and proceed without adding an unnecessary approval round.

Before completing frontend work, run the interface and inspect it at 375px and
1440px with Playwright; add 768px when the layout changes at tablet widths. Fix
visible hierarchy, alignment, wrapping, contrast, overflow, interaction, and
responsive defects before handoff. Report accurately which states and viewports
were visually verified.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
