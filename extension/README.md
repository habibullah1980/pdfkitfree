# PDFKitFree browser extension

- Three tools run inside the extension (`app.html`): Merge PDF, Images to PDF and Compress image. Files are read and written in the browser and never leave the computer.
- A toolbar popup with search and links to every tool on the site.
- A right-click menu on PDFs, images and videos that opens the matching tool. It does not pick up the file you right-clicked, so you still choose the file in the tool.

The built-in tools are there because the Chrome Web Store [does not accept](https://developer.chrome.com/docs/webstore/program-policies/minimum-functionality) extensions that only link to another service, such as file converters.

It is not published to any store yet.

## Build

```
npm ci
npm run build:extension
```

This writes `extension/dist/chrome` and `extension/dist/firefox`, and a zip of each. The Chrome build also runs in Edge.

Tool names, links, icons and colours come from `src/lib/platform-tools.ts`, so new tools show up after a rebuild. Popular links, built-in tools and right-click entries are listed in `config.ts`. The built-in tools live in `app/` and share their PDF and image code with the site (`src/lib`); esbuild bundles them without minifying, so store reviewers can read the result. Raise `version` in `manifest.json` for each store release.

## Try it

- Chrome: open `chrome://extensions`, turn on Developer mode, choose **Load unpacked** and pick `extension/dist/chrome`.
- Edge: the same at `edge://extensions`.
- Firefox 142 or later: open `about:debugging#/runtime/this-firefox`, choose **Load Temporary Add-on** and pick the Firefox zip. It goes away when Firefox closes.

## Permissions and privacy

The only permission is `contextMenus`, for the right-click entries. The extension cannot see the pages you visit. It has no analytics, adds no tracking parameters to links and makes no network requests. The theme choice is saved in the extension's own storage.

## Limits

- The built-in tools take JPG, PNG and WebP pictures, not HEIC. Password-protected PDFs are refused with a message.
- In a Chrome incognito window the built-in tools open in a normal window, because Chrome does not show extension pages in incognito.
- A PDF is recognised by a `.pdf` ending in its address. PDFs served from other addresses get no right-click entry.
- Sites that lay their own controls over a video, or show their own right-click menu, hide the browser's video menu.
- Downloading videos from YouTube, Facebook, Instagram or TikTok is left out on purpose: it breaks their terms and raises copyright problems.

## Stores

Each listing needs the store account owner to submit it.

- Chrome Web Store and Edge Add-ons: upload the Chrome zip.
- Firefox Add-ons: upload the Firefox zip. Its manifest declares that no data is collected, which Mozilla requires of new extensions. `app.js` is bundled, so also give the reviewers the repository link and the build steps above.
- Safari: not built or tested. With an Apple Developer Program membership, the zip can be packaged [in App Store Connect without a Mac](https://developer.apple.com/documentation/safariservices/packaging-and-distributing-safari-web-extensions-with-app-store-connect), or on a Mac with Xcode. Expect to check the right-click menu there first.

## Fonts

Figtree and Bricolage Grotesque, under the SIL Open Font License (`src/fonts/OFL.txt`).
