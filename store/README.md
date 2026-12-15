# Chrome Web Store release

Run these commands at the project root with Node 24, pnpm 10 and zip/unzip. Set `CHROMIUM` to a Chrome for Testing executable if Playwright’s bundled browser is unavailable.

```sh
pnpm install --frozen-lockfile
docker compose run --rm test
pnpm test:browser
pnpm store:package
```

The package command builds a new ZIP from the manifest and its declared assets, checks its contents and runs the browser test on an extracted copy. It writes to `dist/`. To regenerate icons and store images with sample data, run `pnpm store:artwork` before packaging. Review the PNGs and commit any changes. The icons are checked in so Chrome can load the extension during capture.

## Before submission

1. Check the [homepage](https://overseed.ai/overstats/), [support section](https://overseed.ai/overstats/#support) and [privacy policy](https://overseed.ai/overstats/privacy) while signed out. The public pages live in the overseed.ai repository under `public/overstats/`.
2. In the [developer dashboard](https://chrome.google.com/webstore/devconsole/), verify the publisher and check for an existing Overstats item before creating one. Upload only the versioned ZIP. For an update, increase the manifest version first.
3. Paste the [listing draft](listing.md). Use dark.png and light.png for screenshots, small.png and marquee.png for promotional tiles. The 128 px icon is in the ZIP.
4. Copy the homepage, support and privacy URLs from the listing draft into their respective fields. Review the data disclosures, reviewer instructions, publisher contact and distribution settings. Confirm the developer certifications before submitting. Use deferred publishing if you want manual release after approval.

[Chrome packaging](https://developer.chrome.com/docs/webstore/prepare) · [Images](https://developer.chrome.com/docs/webstore/images) · [Privacy](https://developer.chrome.com/docs/webstore/program-policies/user-data-faq)
