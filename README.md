# Workday planner

An interactive work week planner for discussing how time is split between delivery,
product work, maintenance, meetings, and other responsibilities. Includes presets for
different roles and a configurable Product Engineer default.

[Open the planner](https://oliverculleydelange.github.io/workday-planner/)

- Drag blocks to move them, or drag either end to resize in 10-minute steps.
- Cmd-drag (Ctrl-drag on Windows/Linux) to duplicate a block.
- Select blocks and press Delete or Backspace to remove them; use Undo to restore.
- Drag the shared-time boundaries in 1% steps; edit fixed work and recurring meetings.
- Leave time unallocated, save presets, and share a complete setup with a URL.
- Project hours by month, quarter, year, or a chosen date range.

## Run locally

The published app is a single HTML file with no external dependencies or backend.
Serve the repository root with any static server, for example:

```sh
python3 -m http.server 8000
```

Open http://localhost:8000/.

## Make changes

Editable sources live in `src/`:

- `template.html`: page structure and styles.
- `app.js`: planner interactions and role presets.
- `projections.js`: hours projections.
- `product-engineer-preset.json`: the saved Product Engineer default.

After editing, rebuild the root `index.html`:

```sh
python3 scripts/build.py
```

Commit the source changes and rebuilt `index.html` together. GitHub Pages publishes
the root of `main` automatically when changes are pushed. `.nojekyll` keeps the app
as a plain static site.

## Add to a website

Link to the planner, or embed it in a page:

```html
<iframe
  src="https://oliverculleydelange.github.io/workday-planner/"
  title="Workday planner"
  style="width: 100%; height: 900px; border: 0;"
  allow="clipboard-write"
  loading="lazy"
></iframe>
```

For a page dedicated to the tool, use the available viewport height for the iframe.
You can also serve `index.html` directly from your own website.

## Saved setups

The planner stores changes and named presets in the current browser's local storage.
The Share button encodes the current setup in the URL fragment. Anyone with that
link can load it. There are no accounts, analytics, or external app integrations.
Browser storage is separate for each website origin; existing ChatGPT-site setups
can be moved using a shared link's `#p=…` or `#setup=…` fragment on the new URL.

Hours projections repeat the current Monday–Friday calendar and do not deduct
holidays or leave.
