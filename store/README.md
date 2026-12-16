# Chrome Web Store updates

[Overstats is available in the Chrome Web Store](https://chromewebstore.google.com/detail/overstats/pkopoafkkenneeejffgjobhbjmakjjik). Use the existing Overseed AI listing for updates.

## Test and package

Run these commands at the project root with Node 24, pnpm 10 and zip/unzip. Set `CHROMIUM` to a Chrome for Testing executable if Playwright’s bundled browser is unavailable.

```sh
pnpm install --frozen-lockfile
docker compose run --rm test
pnpm test:browser
pnpm store:package
```

The package command builds a new ZIP from the manifest and its declared assets, checks its contents and runs the browser test on an extracted copy. It writes to `dist/`. To regenerate icons, store images and the website’s share preview with sample data, run `pnpm store:artwork` before packaging. Review the PNGs and commit any changes. The icons are checked in so Chrome can load the extension during capture.

## Submit an extension update

1. Increase the version in `extension/manifest.json` before packaging the update.
2. Open the existing Overstats item in the [developer dashboard](https://chrome.google.com/webstore/devconsole/). Check that the item ID is `pkopoafkkenneeejffgjobhbjmakjjik` and upload only the versioned ZIP.
3. Compare the [listing](listing.md) with the new build. Update the description, site links, privacy disclosures and reviewer instructions as needed. The screenshots are `dark.png` and `light.png`, and the promotional tiles are `small.png` and `marquee.png`.
4. Review publisher contact details, distribution and certifications before submitting. Choose deferred publishing if you want to release manually after approval.

## Update the website

The Cloudflare Worker serves [site/](../site/) from the main branch. Run `node test/site.js` locally and `TEST_LIVE=1 node test/site.js` after deployment. Check the [homepage](https://overstats.overseed.ai/), [support section](https://overstats.overseed.ai/#support), [privacy policy](https://overstats.overseed.ai/privacy) and installation links while signed out.

Google documents [packaging](https://developer.chrome.com/docs/webstore/prepare), [store images](https://developer.chrome.com/docs/webstore/images) and [privacy disclosures](https://developer.chrome.com/docs/webstore/program-policies/user-data-faq).
