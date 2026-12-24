# Christy Soni portfolio

This is a React and Vite site. Install dependencies with `npm ci`, then start the local development server with `npm run dev`. Use the URL printed by Vite.

## Production

Run `npm run build` and serve the contents of `dist` on a static web host. Use `npm run preview` to check the production build locally.

## Editing the portfolio

- `src/content.js` contains the CV details, projects, skills, and contact information.
- `src/HeroPortrait.jsx` displays one portrait. Its SVG clipping path follows the supplied photo. A different portrait will need a matching outline.
- `src/PortraitStage.jsx` contains the four other photos, in the About gallery.
- `public/Christy-Soni-CV.pdf` is the file linked by Download CV.
- `src/styles.css` contains theme colors, typography and responsive layout rules.
- `src/ScrollSculpture.jsx` draws the animated surfaces. `src/useScrollDepth.js` and `src/depth.css` control the depth of page elements.

The sun or moon button changes the theme and saves the preference in the browser. The pause button stops the scroll effects and petals. Visitors who prefer reduced motion start with animation disabled.
"# christysoni" 
