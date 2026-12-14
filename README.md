# CUMID CoverLab

An interactive product customizer built with React components using Preact compatibility mode, TypeScript, CSS 3D transforms and Canvas. This is a standalone concept. The character artwork was generated for this prototype. The logo, copy, ₹499 price and product specifications are illustrative.

## Run locally

Use Node.js 22.12+ or 24 LTS and npm. In the folder containing package.json, run

```sh
npm ci
npm run dev
```

Open the address printed by Vite. To type-check and produce the hosted static site, run

```sh
npm run build
npm run preview
```

Publish the whole `dist` directory. Relative asset URLs support the GitHub Pages project path. The build separates cacheable fonts, styles and WebP artwork, and loads the bag and saved drawer on demand.

For a self-contained file, run `npm run build:offline` and open `dist-offline/index.html` directly.

## Explore the preview

- Drag horizontally to turn the book, or use the arrow keys when the preview has focus. Home or a double click restores the current view. On a phone, vertical swipes scroll the editor. Expand the preview to rotate on both axes.
- Choose a cover color and illustration. Clear the name for an unlettered cover, or select a font and type up to 16 characters. The bundled fonts cover Latin text. Other scripts depend on available system fonts.
- Select a paper type or choose Inside. Use the page arrows to browse 80 spreads. Escape closes the expanded view or a dialog.
- The heart beside Add to bag saves the current combination. The header heart opens saved designs. Click a saved thumbnail to bring it back into the editor.
- The bag merges identical configurations. Change quantities, remove an item or download a text summary. No orders or payments are processed.

The preview keeps saved designs and bag contents in browser local storage when available. Storage is specific to a browser and origin. Local-file storage behavior can vary. The current unsaved edit resets on reload. There is no server or analytics.

## Source guide

| File | Responsibility |
| --- | --- |
| `src/data.ts` | Presets, colors, price, names and paper choices |
| `src/Viewer.tsx` and `src/viewer.css` | Perspective, layered book, cover hinge, page turns, drag and keyboard input |
| `src/Cover.tsx` and `src/cover.css` | Cover material, artwork from the 2 × 2 sprite sheet and fitted lettering |
| `src/pages.ts` | Procedural paper texture, line and dot patterns, gutter shading and pagination |
| `src/main.tsx` | Product UI, customization state, dialogs and persistence |
| `src/Collection.tsx` | Saved and bag drawers, quantities and text export |

## Verification

Tested the production file in Chrome with desktop and emulated mobile viewports between 320 and 1920 pixels wide. Checks included touch and keyboard rotation, reduced motion, opening and closing the expanded view, spread navigation, personalizing a cover, saving, reloading, changing bag quantities and exporting a summary. For production, confirm catalog data, brand assets and fulfillment terms with CUMID, integrate the store's cart and test on target physical devices.

Third-party notices for the bundled libraries and fonts are in THIRD-PARTY-NOTICES.txt.
