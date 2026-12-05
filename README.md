# Kamrul Hasan — Interactive 3D Portfolio

Personal portfolio of **Kamrul Hasan**, Software Developer & Full-Stack (MERN) Developer.

Built with **Next.js (App Router, static export)**, **TypeScript**, **Tailwind CSS v4**, **React Three Fiber / three.js**, **Motion** and **Lenis**.

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # static site in ./out
```

## Editing content

All personal content lives in `lib/data/`:

| File | What it controls |
|---|---|
| `site.ts` | Name, intro, email, social links, resume path, About text, education |
| `skills.ts` | Keys on the 3D keyboard (name, category, description, shortcut key, icon) |
| `projects.ts` | Featured projects, links, features and tech |
| `services.ts` | "What I Do" cards |

- **Resume:** replace `public/resume/Kamrul_Hasan_CV.pdf` (keep the name, or update `site.resume`).
- **Images:** `npm run assets` regenerates the optimized portrait, project screenshots and `og-image.png`
  from `profile-pic/` and `scripts/source-shots/`.

## Project structure

```
app/                 layout (SEO metadata), page, 404, favicon, robots, sitemap
components/
  sections/          Hero, About, Skills, Projects, Services, Contact
  three/             KeyboardScene (React Three Fiber, lazy-loaded)
  ui/                Reveal, SectionHeading, brand icons
  Navbar, Footer, StarField, SmoothScroll
lib/                 data files, hooks, helpers
public/              images, resume, Netlify form definition
```

## 3D & performance notes

- The keyboard is generated in code (no model downloads). three.js is only loaded when the Skills
  section approaches the viewport, and rendering pauses when it is off-screen or the tab is hidden.
- Pixel ratio adapts automatically (`PerformanceMonitor`); small screens get a lighter render.
- If WebGL is unavailable, a CSS keycap grid is shown instead (preview it with `/?no3d`).
- `prefers-reduced-motion` disables smooth scrolling, idle animations and tilt effects.

## Deploying to Netlify

`netlify.toml` is already configured (`npm run build` → publish `out`).

1. Push this folder to a GitHub repository.
2. In Netlify: **Add new site → Import an existing project**, pick the repo and deploy.
3. **Contact form:** uses **Netlify Forms**, so no API keys or secrets are needed.
   - After the first deploy, open **Site configuration → Forms** and make sure form detection is
     enabled (the `contact` form is defined in `public/__forms.html`).
   - Under **Forms → Form notifications**, add an **Email notification** to `kamrulnaim7@gmail.com`
     so each submission is emailed to you. Submissions also appear in the Netlify dashboard.
   - The form only works on the deployed site; locally it shows a fallback message with your email.
4. If you use a different domain than `kamrulnaim.netlify.app`, update `site.url` in `lib/data/site.ts`
   so canonical and Open Graph URLs are correct.
