# Christy Soni portfolio

This is a React and Vite site. Install dependencies with `npm ci`, then start the local development server with `npm run dev`. Use the URL printed by Vite.

## Production

Run `npm run build` and serve the contents of `dist` on a static web host. Use `npm run preview` to check the production build locally.

## Editing the portfolio

- `src/content.js` contains the CV details, projects, skills, and contact information.
- `src/styles.css` contains the theme colors, all taken from the hero photo, and the shared styles. The header and hero both use `--hero`.
- `src/desktop.css` (900px and wider) and `src/mobile.css` (narrower) give each layout its own look.
- `src/App.jsx` contains the header, phone dock, hero and contact section. `src/Sections.jsx` contains everything between.
- `src/Field.jsx` draws the WebGL points behind the page. `src/shapes.js` defines the shapes they form, and `src/motion.js` runs the scroll effects.
- `src/assets` contains the web-ready photos. The originals are in `images`. To change the hero photo, replace `portrait.webp` and `portrait-small.webp` with a cutout on a transparent background, then update the colors in `src/styles.css` and `src/Field.jsx`.
- `public/Christy-Soni-CV.pdf` is the file linked by Download CV.

Animations start paused for visitors whose device asks for reduced motion. The button in the header plays or pauses them.
