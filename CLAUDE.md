# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev        # next dev (Turbopack is the default in Next 16), http://localhost:3000
npm run build      # next build (Turbopack); also type-checks
npm run start      # serve the production build
npm run lint       # eslint . (flat config, eslint-config-next core-web-vitals + typescript); must stay at zero errors
npm run typecheck  # tsc --noEmit (run after a build, or delete .next first: stale .next/types break it)
```

There is no test suite. Verify changes with `lint`, `typecheck` and `build`; the build's route table should show only static routes (`○` / `●`, no `ƒ`).

`.kilo/worktrees/wheat-output/` is a duplicate copy of the whole repo made by another tool. It is not part of the app. It is excluded from `tsconfig.json` and the ESLint config, so ignore it when searching too.

## What this is

Jayesh Padhiar's personal portfolio (Next.js 16 App Router, React 19, Tailwind 4, TypeScript). Path alias: `@/*` → `src/*`.

It is a fully static, content-only site: no database, no auth, no API routes, no middleware, no env vars, and visitors' browsers fetch nothing from the site's own server. It used to have a MongoDB-backed admin CMS (`/admin`, `/write`, `/auth`, `/api/v1/*`); that was removed on purpose, so don't reintroduce a backend without asking.

The only third-party requests left at runtime are the GitHub contribution graph (`ContributionCalendar`, its own renderer over `github-contributions-api.jogruber.de`, past twelve months, in the home "GitHub" chapter) and hotlinked post images, which are kept on purpose.

## Architecture

### Content lives in `src/static/`
To change what the site shows, edit these files and redeploy:
- `home.json`: one object per home chapter (`hero`, `shippin`, `github`, `writing`, `books`, `experience`, `offClock`, `contact`), plus `skills` and `projects`. The site is positioned around shippin.io. The hero is the person (the name as the `<h1>`, then what he does); "Software deserves an exit." heads the shippin chapter, with the Jio engineering role as one line in its own "Experience" chapter. **Keep Jio and GitHub separate**: the GitHub graph is the owner's personal work, Jio is the job. `hero.socialLinks` (X, LinkedIn, Email, GitHub, in that order) feeds the contact chapter and the JSON-LD. `books.quotes` are verbatim lines from reviews in `books.csv`; keep them real. `projects` is `{ visible, items }`, shown inside the GitHub chapter and **hidden while `visible` is false**. The `skills` data and the `Skills` component are kept but **not rendered**. The phone number is not on the site (it is in `latex/content.tex`, i.e. the resume PDFs).
- `shippin.json`: the `/shippin.io` page (`headline`, `sections` with `paragraphs` or `items`). Item text is rendered as HTML. `/building` is left free on purpose, for a possible list of several projects later.
- `now.json`: the `/now` page and the home Now chapter right after the hero (both rendered by `NowEntries`; on wide screens the home one scrolls inside its chapter): dated `entries` (`month`, `items` of `label` and `text`), **newest first**; add a new entry at the top rather than editing old ones. The first entry's month is the big date on the stage. `text` and `attribution` are rendered as HTML, so only put trusted text there.
- `books.csv`: a Goodreads library export, **always read from `src/static/books.csv`**. To update the shelf, replace this file and redeploy. `src/lib/books.ts` (`getBooks()`, guarded with `server-only` because it uses `fs`) parses it with `papaparse` at build time. Client components must only `import type { Book }` from it. Rules in the parser:
  - Only rows whose `Exclusive Shelf` is `read` or `currently-reading` are kept (`to-read` is ignored).
  - `Bookshelves` becomes `type[]` (shelf names). A book with no shelves goes under "uncategorized".
  - The list is sorted newest `Date Read` first.
  - `/books` shows `currently-reading` books on the stage and groups only finished books by shelf. The home Books chapter names the current book(s).
  - Columns used: Title, Author, Exclusive Shelf, Bookshelves, My Rating, Average Rating, Number of Pages, Original Publication Year (or Year Published), Date Read, My Review. The review is rendered as HTML, so only commit your own export.
- `posts.json`: external blog/article links only (dev.to, Substack, LinkedIn). Each entry has `title`, `link`, `description`, `tags` (comma-separated string), `image`, `type` (`blog` or `article`) and `createdAt`, newest first. There are no locally hosted posts, so fill in `description` and `image` by hand; nothing fetches link metadata.

Types for this data are derived from the JSON in `src/lib/content.ts` (`typeof home.hero` etc.) plus an explicit `Post` type; `src/lib/posts.ts` wraps `posts.json` (`postsOfType`, `POST_LABELS` ("Blogs", "Articles"; blogs are life and other things, including book reviews; articles are technical), `POST_TYPES`) and holds the per-page copy: `POST_SOURCES` (the "For more writing, find me on ..." footer: only Blogs has one, linking to Substack), `POST_INTROS` (the heading of each list) and `POST_DESCRIPTIONS` (metadata).

### Routes
All routes are statically prerendered:
- `/` (home), `/shippin.io`, `/books`, `/now`, `/posts` (all posts), `/posts/[type]` (`blog` or `article` via `generateStaticParams`, `dynamicParams = false`, so anything else is a 404), `/sitemap.xml`, `/robots.txt`, plus `src/app/not-found.tsx`.
- `/resume` is a static page (`src/app/resume/page.tsx`): a dotted world map (on the stage) beside a list of five regions (India; US & Canada; UK & Ireland, also Australia/Singapore; Germany/Austria/Switzerland; Gulf). Each links to its own PDF in `public/files/Jayesh_Padhiar_Resume_<Region>.pdf` (new tab). The regions are listed in `src/lib/resumes.ts`; hovering or focusing a list row or the map dots lights that region via CSS `:has()` (rules at the end of `globals.css`, one selector per region id: add one when adding a region). The map is decorative (`aria-hidden`); the list is the real navigation. The dots are static data in `src/static/world-dots.json`, generated once by `node scripts/generate-map-dots.mjs` (Natural Earth 110m, public domain; the region-to-country table is at the top of that script); no runtime fetch or map library. `/posts?type=blog|article` redirects to `/posts/blog|article` (the redirect keeps the query string, which is harmless).
- The resumes are LaTeX in `latex/`, one shared content file and one template per region (see `latex/README.md`). Edit `latex/content.tex` (the only place content lives) or a `latex/templates/<region>.tex`, then run `npm run resume` (all regions) or `npm run resume -- us|uk|india|dach|gulf` (`scripts/build-resume.mjs`: latexmk/pdfLaTeX into a temp dir, checks, then copies the PDF into `public/files/`). It checks page caps, embedded fonts and Unicode maps, text-layer order and merged words (needs `pdftotext`/`pdfinfo` from poppler), required terms, and refuses to publish a PDF containing a `\TODO{}` placeholder; a failed build leaves the old PDF alone. Needs a TeX with latexmk (TinyTeX in `~/Library/TinyTeX` or MacTeX). `npm run build` and Vercel do not compile LaTeX, so the PDFs are committed. Use pdfLaTeX, not Tectonic/XeTeX. Fields a region does not use (DOB, nationality, photo, ...) are never printed by its template; DACH and Gulf have on/off switches at the top of their template, and DOB/notice/photo are off until real values are set in `content.tex`.
- Shared components live in `src/components/` (there is no route group, and cards are not imported across route folders).

### Server vs client components
Pages and most components are server components that import the data directly. Client components are only where needed: `ThemeToggle`, `StageWatcher`, `ReviewTicker` (the home Books chapter: rotates `home.json` `books.quotes`, each a `{ book, quote }` that is shown only while the quote is word for word in that book's review in `books.csv`), `BookShelf` and `BookCard` (native `<dialog>`; on wide screens hovering or focusing a row shows that review over the stage, and it stays so it can be scrolled), `ContributionCalendar`. Keep `"use client"` as far down the tree as possible.

### The split stage
Every page is built from `Chapter` (`src/components/stage/Chapter.tsx`): `art`, an optional big `title`, and the text as children. On screens 60rem and up the art is fixed on the left 46% and only the chapter marked `data-active` shows it; `StageWatcher` (in the root layout) marks the chapter crossing mid-screen. Below 60rem the art is stacked above its text. The same DOM serves both.
- **One stage colour everywhere:** walnut with cream ink (`--tone`, `--tone-ink` in `globals.css`), the same in both themes. The owner asked for a single brown; don't give sections their own colours. The shippin.io stage is its wordmark alone, in white (`ShippinLogo`); the owner did not want its social cover image there.
- A whole inner page is one `<Chapter page>`. The first chapter of a multi-chapter page needs `first`, so the server HTML has a stage.
- One motion on scroll (the art crossfade), off under reduced motion; the home Books quotes also rotate. No cards, eyebrow labels, entrance animations or hover lifts.
- Type is Onest at 400 and 500 only; nothing is bold.

### Layout and theming
- The document scrolls normally. The header is sticky on narrow screens and fixed on wide ones (`--header-h`), with the name over the stage and the nav over the text side.
- Theme: **dark is the default**; light is white. An inline script in `<head>` (`layout.tsx`) sets `data-theme` on `<html>` from `localStorage` before first paint (anything other than a saved `"light"` is dark, regardless of the OS setting). `ThemeToggle` flips the attribute and persists it; both icons are rendered and CSS picks one. The theme changes the text side only.
- Colors are design tokens in `globals.css`, exposed to Tailwind through `@theme inline`: `background`, `foreground`, `muted`, `subtle`, `surface`, `border`, `border-strong`, `focus`, `star`. Inside stage art use the inherited ink (`--tone-ink`), not these. **Never fade `foreground` with opacity**; text tokens are >= 4.5:1 in both themes.
- Tailwind v4 gotcha: unlayered CSS beats utilities. Keep element/component rules in `@layer base` / `@layer components`. The theme-icon rules are deliberately unlayered because Font Awesome's own CSS is unlayered.
- `next/image` uses local files only (`profile-gallery.jpg` (the 3:4 hero crop, tight on the figure) and `profile-share.jpg` (square, for social cards), both cut from the owner's original `profile-live.jpg`, and `shippin-logo.png`: the wordmark cut out of shippin.io's 512px site icon), so `next.config.ts` has no `remotePatterns`. Post images are plain `<img>` tags (hotlinked, lazy, `referrerPolicy="no-referrer"`) with a documented lint exception: a thumbnail on narrow screens; on wide ones the stage shows the newest cover (`PostCover`) and a hovered or focused row's replaces it. `PostRows` is shared by the home Writing chapter (latest 3 blogs and 2 articles, `SNIPPETS` in `page.tsx`) and `/posts*` (everything).

### Metadata and headers
- `layout.tsx` sets `metadataBase` (`src/lib/site.ts`), a title template, and site-level Open Graph/Twitter tags. Pages set their own `title`, `description` and `alternates.canonical`; they intentionally do not set `openGraph` (child `openGraph` replaces the parent's wholesale, and the images would be lost). The home page adds Person JSON-LD (`PersonJsonLd`).
- `next.config.ts` sets security headers on every route (nosniff, referrer policy, permissions policy, and a CSP limited to `frame-ancestors`/`base-uri`/`form-action`). A `script-src` CSP is deliberately not used: it needs per-request nonces, which would make every page dynamic. `object-src` is left out so the browser PDF viewer works for the resume. `poweredByHeader` is off. If a build warns that Next ignored a `package-lock.json` in a parent directory, that is a stray lockfile outside the repo and is harmless.

### Accessibility conventions
One `<h1>` per page (home: the name; chapters are `<h2>`). The stage title is decorative (`aria-hidden`); the chapter's heading is in its text. Art comes after the text in the DOM so its links are reachable once the chapter is on screen. `BookCard` opens a native modal `<dialog>` (Escape, focus trap, click-outside close) over a full-row button. Icon-only buttons need an `aria-label`; decorative icons get `aria-hidden`. Review, now and shippin HTML is rendered with `dangerouslySetInnerHTML`, which is fine for trusted repo content; never feed it user-supplied data.
