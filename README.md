# Content Builder Tools

Preview and check Melaleuca site content before it goes live: **category banners, mix-in ads, hero slides and variable windows**, shown at every viewport with the site's real CSS and images, with automatic layout checks (text running outside the banner, banner growing past its set height, white text on a light background, missing alt text…).

It comes in two forms that share the same pages:

- **A Chrome extension** (`extension/`): popup with Culture Links, the preview tools, SKU jump and the New Stamp Audit.
- **A small local server** (`server.js`): serves the same builder pages as ordinary web pages, so you can use them without installing the extension, and a browser agent (for example Claude in Chrome) can drive them.

This project is separate from the Content QA Tester; it has no dependency on it.

## Quick start

Needs Node 18 or newer. No packages to install.

```bash
npm start
```

Then open <http://localhost:3100/>:

| Tool | URL |
|---|---|
| Category banner | `http://localhost:3100/banner-preview/index.html` |
| Mix-in ad | `http://localhost:3100/banner-preview/index.html?tool=mixin` |
| Hero slide | `http://localhost:3100/banner-preview/index.html?tool=hero` |
| Variable windows | `http://localhost:3100/var-window/index.html` |
| Product detail page | `http://localhost:3100/pdp-builder/index.html` |
| Landing page (top of a category page) | `http://localhost:3100/landing-builder/index.html` |

**Another port:** set `PORT`, either in the environment (`$env:PORT = 3200; npm start` in PowerShell) or in a git-ignored `.env.local` file containing `PORT=3200`.

The server listens on this machine only (`127.0.0.1`) and serves just the page folders (`banner-preview`, `var-window`, `pdp-builder`, `landing-builder`, `shared`).

## Sharing it with content authors

Authors don't need Node, a server or the extension. Host the static site once and give them the address:

1. `npm run package` builds the zip files in `dist/`.
2. Give `content-builder-tools-site-<version>.zip` to whoever manages your web server, with [docs/HOSTING.md](docs/HOSTING.md) (which is also inside the zip). It is plain HTML/JS/CSS: copy it to a folder on any web server.
3. Give authors the address and [docs/FOR-CONTENT-AUTHORS.md](docs/FOR-CONTENT-AUTHORS.md).

`content-builder-tools-extension-<version>.zip` is the optional Chrome extension for people who also want the popup tools.

## The Chrome extension

chrome://extensions → turn on Developer mode → **Load unpacked** → pick the `extension/` folder. See [extension/README.md](extension/README.md) for every tool.

On localhost the pages keep your saved items in the browser's localStorage for that address and port (the extension has its own storage). Move items between them with **Export** / **Import file**. One thing only the extension does: **Import from tab…** (on localhost use the bookmarklet it offers).

**Class suggestions** (autocomplete, hover details, the right-click size menu such as `pl-20` → `pl-24`, and Ctrl+Alt+↑/↓) need the site's stylesheet, which a web page can't read directly (the extension can). Supply it once and it is remembered in the browser: click the **Send to Builder** bookmark on any melaleuca.com page (it sends the stylesheet along with the banners), or use **Load class list…** under the Copy box and choose a saved copy of `app.css`.

## Using it with an AI agent

Every builder page defines `window.contentBuilders`, so an agent that can run JavaScript in the page can build, check and export content without clicking through the editor:

```js
await contentBuilders.ready;
await contentBuilders.load({ copyHtml, layout, images, cta });
const r = await contentBuilders.check();        // { ok, problems[], viewports[], lint[] }
contentBuilders.getMarkup();                    // paste-ready HTML for the CMS
```

It can also import a banner that is already on the live site (`extractorSource()` + `importExtracted()`, or the bookmarklet for people). Details are in [extension/README.md](extension/README.md#builders-on-localhost-and-driving-them-from-an-ai-agent).

## Repository layout

```
server.js            local server for the builder pages (no dependencies)
site/index.html      landing page (shared by the local server and the hosted site)
scripts/             build-site.mjs, package.mjs (npm run build:site / package)
docs/                HOSTING.md (for the web server admin), FOR-CONTENT-AUTHORS.md
tests/               npm test
extension/           the Chrome extension (also the source of the pages the server serves)
  banner-preview/      category banner / mix-in ad / hero slide builder
  var-window/          variable window builder
  pdp-builder/         product detail page builder (component tree + live preview; see docs/PDP-COMPONENTS.md)
  landing-builder/     landing page builder: the same builder in "landing" mode, for the top of a category page (docs/LANDING-PAGES.md)
  shared/builders/     the builder logic (render, lint, format…), used by both builders
  new-stamp/           New Stamp Audit page
banner-editor-src/   source for the CodeMirror bundle used by the editor (npm run build:editor)
```

## Development notes

- `npm test` checks the server (what it exposes, path traversal, headers) and that the built site is complete on its own.
- `dist/` (built zips and folders) is git-ignored.
- The editor's CodeMirror bundle (`extension/banner-preview/vendor/codemirror.js`) is built from `banner-editor-src/`: `npm run build:editor`. A Chrome extension can't load code from a CDN, so it is bundled.
- This repository started from a snapshot of the `extensions/` folder of the Content QA Tester repository (branch `feat/content-testing-extension` at `62daac5`). That branch has since been deleted; its history is kept in a git bundle, `content-builder-tools-history.bundle`, next to this folder (`git clone content-builder-tools-history.bundle old-history` restores it).
