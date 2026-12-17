# Resume (LaTeX)

One content file, five regional templates. The PDFs in `public/files/` are what `/resume` links to.

| File | Role |
|---|---|
| `content.tex` | **The only place content lives**: contact, summary, jobs and bullets (each bullet has an importance 1-3), projects, skills, education, region-only facts (nationality, DOB, visa wording, languages, photo path) |
| `base.tex` | Shared ATS-safe setup: real text only, no icon fonts, no page headers, date formatting, spelling macros |
| `templates/us.tex` | US / Canada: 1 page, experience first, no summary |
| `templates/uk.tex` | UK / Ireland (also Australia, Singapore): profile first, "References available on request" |
| `templates/india.tex` | India: 1 page, summary first, education last |
| `templates/dach.tex` | Germany / Austria / Switzerland: personal data, date-left rows, CEFR languages, closing place and date |
| `templates/gulf.tex` | Gulf: personal details block, 1 page |

A template decides look, section order, which importance levels to show (`\MaxImportance`), date style, page cap and spelling. A field a region does not use is never printed (there is no per-region content). DACH and Gulf have `\ShowDOB...`-style on/off switches at the top; DOB and notice period stay off until real values are set in `content.tex`. The DACH photo is automatic: put a headshot at `latex/photo.jpg`.

## Updating

1. Edit `content.tex` (or a template).
2. Build:

   ```bash
   npm run resume            # all regions
   npm run resume -- india   # one region: us, uk, india, dach, gulf
   ```

   Each build compiles with `latexmk` (pdfLaTeX) in a temp folder, then checks: page cap, embedded fonts with Unicode maps, text-layer order (name, email, first employer), no merged words (layout vs raw extraction), required terms, and no `\TODO{...}` left. Only if all pass is the PDF copied into `public/files/`; otherwise the old PDF is untouched and the temp folder is kept for inspection.
3. Commit the `.tex` changes and the PDFs together. `npm run build` and Vercel do not compile LaTeX.

Unknown facts go in as `\TODO{...}`: they print in red and block publishing, so a placeholder can never ship.

## Adding a region

Add `templates/<id>.tex` and an entry in the `REGIONS` table in `scripts/build-resume.mjs`, then add the region to `src/lib/resumes.ts`, `scripts/generate-map-dots.mjs` (then run it), and the selector lists at the end of `src/app/globals.css`.

## Setup

Needs `latexmk` and poppler (`pdftotext`, `pdffonts`, `pdfinfo`; `brew install poppler`). The script finds MacTeX (`/Library/TeX/texbin`) or TinyTeX (`~/Library/TinyTeX`) itself. Use pdfLaTeX, not Tectonic/XeTeX.

TinyTeX (about 280 MB, no password):

```bash
curl -fsSL https://tinytex.yihui.org/install-bin-unix.sh -o /tmp/install-tinytex.sh
mkdir -p /tmp/tinytex-dl && sh /tmp/install-tinytex.sh /tmp/tinytex-dl --no-path
~/Library/TinyTeX/bin/universal-darwin/tlmgr install etoolbox xcolor enumitem titlesec fancyhdr lmodern
```

Remove it later with `rm -rf ~/Library/TinyTeX`.
