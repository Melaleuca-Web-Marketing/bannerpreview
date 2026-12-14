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
  img-src 'self' data: blob: https:; font-src 'self' data: https:; connect-src 'self' https:;
  base-uri https:; frame-ancestors 'self'
  ```

  Without any CSP header the tools work as they are.
- **HTTPS is recommended** (plain HTTP also works).
- **Keep the address stable.** Browsers keep each person's saved banners per web address (including the port). If the address changes, their saved items will not appear at the new one. They can use **Export** before and **Import file** after, but it's easier not to move it.
- **The reader needs access to www.melaleuca.com** from their browser (company network or VPN), because the previews show the live site's real styling and images.

## Check that it works

1. Open the **Category banner** tool. The preview tiles should show a styled banner with images, not a blank box.
2. Open **Variable windows**. It should show a row of windows without errors.
3. If a tile is blank, check the browser's developer console (F12): a blocked request usually names the header or content type that is the problem.

## Updating

Build a new version (`npm run package` in the project) and copy the new files over the old ones. People's saved banners are not affected, because they live in their browsers.

## Optional: the browser extension

The extension (`content-builder-tools-extension-<version>.zip`) adds the popup tools (Culture Links, SKU jump, New Stamp Audit) and an "Import banner from this tab" button, and reads the class list for the editor automatically (without it, authors supply the stylesheet once through the **Send to Builder** bookmark). It is not needed for the builders. Chrome loads it from an unpacked folder (Developer mode); for many people, ask your IT team about deploying it through Chrome's managed extensions.
