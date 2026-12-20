# Nguyen Manh Cuong · Portfolio

An English UI/UX portfolio built with Vite and Three.js. The opening scene links to the portfolio and two web games. The site includes a project gallery, a DFS case study and a downloadable CV.

## Local development

Use Node.js 22.12 or newer and npm.

```sh
npm ci
npm run dev
```

Open [the local website](http://127.0.0.1:5188/). The CM logo reopens the island selector.

## Build and test

Run `npm run build` to generate `dist/` for hosting at the site root. Run `npm test` after building to exercise the production preview in Chrome. The checks use a locally installed browser and write screenshots under `artifacts/`.

## Optional asset updates

The PDF and site images are already included in `public/`. The following steps are only needed when replacing those assets.

- To rebuild the CV, place the source photo at `scripts/portrait.png` and run `npm run cv`.
- To regenerate the island fallback images, run `node scripts/world-stills.mjs`.
- The original Figma export for `scripts/extract.mjs` belongs at `artifacts/portfolio-source.png`. This script overwrites the extracted media.

The source photo, original design export and test captures stay local.
