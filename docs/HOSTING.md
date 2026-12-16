# Hosting Content Builder Tools

This is for whoever manages the web server. The tools are **plain static files**: HTML, JavaScript and CSS. There is no server-side code, no database and no login. Everything an author types stays in their own browser; nothing is sent to your server.

## Put it on a web server

1. Unzip `content-builder-tools-site-<version>.zip`.
2. Copy the contents into a folder on your web server, for example `https://<your-server>/content-builders/`. Any folder works because every link is relative.
3. Open `https://<your-server>/content-builders/` in Chrome. You should see four tool cards.

That's all. It does not need a particular web server: IIS, nginx, Apache, an Azure or AWS static site, or a shared file host all work.

## Checklist

- **JavaScript is served as JavaScript.** `.js` files must come back with a JavaScript content type (`text/javascript` or `application/javascript`). Most servers do this by default. If a page stays blank, this is the usual cause.
- **No restrictive security headers on this folder.** The previews load the live site's stylesheets, fonts and images from `https://` addresses, and the preview frames are built in the page itself. If your server adds a Content-Security-Policy header, it must allow these, for example:

  ```
  default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https:;
  img-src 'self' data: blob: https:; font-src 'self' data: https:; connect-src 'self' https: data:;
  base-uri https:; frame-ancestors 'self'
  ```

  `data:` in `connect-src` matters: importing an exported banner re-creates its uploaded images from data embedded in the file, and without it they are silently lost. Without any CSP header the tools work as they are.
- **HTTPS is recommended** (plain HTTP also works).
- **Keep the address stable.** Browsers keep each person's saved banners per web address (including the port). If the address changes, their saved items will not appear at the new one. They can use **Export** before and **Import file** after, but it's easier not to move it.
- **The reader needs access to www.melaleuca.com** from their browser (company network or VPN), because the previews show the live site's real styling and images.

## Check that it works

1. Open the **Category banner** tool. The preview tiles should show a styled banner with images, not a blank box.
2. Open **Variable windows**. It should show a row of windows without errors.
3. If a tile is blank, check the browser's developer console (F12): a blocked request usually names the header or content type that is the problem.


## Updating the existing Nginx deployment

Use the server checkout at `$HOME/apps/bannerpreview` and keep the existing URL ending in `/content-builders/`. Run one deployment at a time. Routine updates replace only the static files; there is no npm install, Node service, PM2 restart, or Nginx reload.

### 1. Fetch, test, and build as the deploy user

Run this after the approved change is on `main`. If the checkout has changes or Git cannot fast-forward it, stop and investigate; don't reset the checkout.

```bash
(
  set -euo pipefail
  cd "$HOME/apps/bannerpreview"
  [[ "$(git branch --show-current)" == main && -z "$(git status --porcelain)" ]] ||
    { echo "Expected a clean main checkout. No changes made."; exit 1; }
  git pull --ff-only origin main
  git log -1 --oneline
  npm test
  npm run build:site
  test -f dist/site/index.html
  test -f dist/site/banner-preview/index.html
  test -f dist/site/var-window/index.html
)
```

### 2. Publish the new build and keep the previous one

Only publish `dist/site/`, not the Git checkout or the extension. The commands below stage the new files beside the live directory and move the old directory out of the route before switching. The two renames can cause a brief gap; run this during a quiet period.

```bash
(
  set -euo pipefail
  src="$HOME/apps/bannerpreview/dist/site"
  live=/usr/share/nginx/content-builders

  test -f "$src/index.html"
  test -f "$src/banner-preview/index.html"
  test -f "$src/var-window/index.html"
  [[ -z "$(find "$src" ! -type d ! -type f -print -quit)" ]] ||
    { echo "Unexpected file type in build output."; exit 1; }
  sudo test -d "$live"
  sudo test ! -L "$live"

  stage=$(sudo mktemp -d /usr/share/nginx/.content-builders-deploy.XXXXXXXX)
  printf 'Previous build will be kept at: %s/previous\n' "$stage"
  sudo install -d -m 0755 -- "$stage/next"
  sudo cp -R -- "$src/." "$stage/next/"
  sudo chmod -R u=rwX,go=rX -- "$stage/next"

  sudo mv -T -- "$live" "$stage/previous"
  if ! sudo mv -T -- "$stage/next" "$live"; then
    sudo mv -T -- "$stage/previous" "$live"
    echo "Publish failed; previous build restored."
    exit 1
  fi
  if test -x /usr/sbin/restorecon; then
    sudo /usr/sbin/restorecon -R "$live"
  fi
)
```

### 3. Verify or roll back

Open the existing HTTPS URL in your browser. Check that the bare path redirects to the trailing-slash URL, all four cards appear, and **Category banner** and **Variable windows** render styled previews. Check the browser console and network tab if images or styles fail. Keeping the URL stable preserves browser-saved banners.

If the new build fails those checks, restore the directory printed in step 2. The commands preserve the failed build for inspection.

```bash
(
  set -euo pipefail
  live=/usr/share/nginx/content-builders
  previous=/usr/share/nginx/.content-builders-deploy.REPLACE_ME/previous
  sudo test -f "$previous/index.html"
  sudo test ! -L "$previous"
  sudo test -d "$live"
  sudo test ! -L "$live"

  failed=$(sudo mktemp -d /usr/share/nginx/.content-builders-failed.XXXXXXXX)
  sudo mv -T -- "$live" "$failed/site"
  if ! sudo mv -T -- "$previous" "$live"; then
    sudo mv -T -- "$failed/site" "$live"
    exit 1
  fi
  if test -x /usr/sbin/restorecon; then
    sudo /usr/sbin/restorecon -R "$live"
  fi
)
```

### Nginx route reference (initial setup only)

The location pair belongs inside the existing HTTPS server block. Back up the shared config, run `sudo nginx -t`, and reload only when adding or changing the route. Do not change shared security headers to troubleshoot a preview problem.

```nginx
location = /content-builders {
    return 308 /content-builders/;
}

location ^~ /content-builders/ {
    root /usr/share/nginx;
    index index.html;
    autoindex off;
}
```

## Optional: the browser extension

The extension (`content-builder-tools-extension-<version>.zip`) adds the popup tools (Culture Links, SKU jump, New Stamp Audit) and an "Import banner from this tab" button, and reads the class list for the editor automatically (without it, authors supply the stylesheet once through the **Send to Builder** bookmark). It is not needed for the builders. Chrome loads it from an unpacked folder (Developer mode); for many people, ask your IT team about deploying it through Chrome's managed extensions.
