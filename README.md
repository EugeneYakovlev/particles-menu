# Particles Menu

A menu where each item is backed by a WebGL particle cloud: hovering a link morphs the point cloud from one image into another, instead of a plain image crossfade.

[Live](https://eugeneyakovlev.github.io/particles-menu/)

## How it works

- Each slide image is sampled pixel-by-pixel on an offscreen canvas into a cloud of GPU points (position + color per opaque pixel).
- Points are reordered by a Morton (Z-order) code of their screen position before upload, so a given point index sits in roughly the same region across every slide — this keeps prevSlide → curSlide transitions spatially coherent instead of particles crossing the whole canvas.
- On hover, the vertex shader drives the transition through a shared chaotic waypoint (current image scatters apart, then the next image assembles out of that scatter) rather than a straight linear interpolation.
- While a title is active, a domain-warped simplex noise field adds continuous, organic drift to the particles so the scene never sits fully static.
- The particle mesh also tilts slightly toward the cursor (damped parallax) for a subtle sense of depth.

## Tech stack

- [Three.js](https://threejs.org/) — WebGL particle rendering and custom GLSL shaders
- [Tailwind CSS](https://tailwindcss.com/) — styling
- [Vite](https://vitejs.dev/) — dev server and build tool
- [GSAP](https://gsap.com/) — hover/transition tweening
- [gh-pages](https://www.npmjs.com/package/gh-pages) — deployment to GitHub Pages

## Scripts

```
npm run dev      # start dev server
npm run build    # production build
npm run preview  # preview production build
npm run deploy   # deploy dist/ to GitHub Pages
```
