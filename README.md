# Overstats

Overstats adds a small row below the action buttons on X timeline, profile and search posts. Hover a count for the exact number.

**12.4K** views　 **83** bookmarks　 **6** quotes　 **2.1%** like rate

Like rate divides likes by views, including repeat views. It is not X's engagement rate. Missing counts are omitted, zero counts are shown, and native inline views take precedence. Reposts show the original post's numbers.

## Install in Dia or Chrome

1. Open `dia://extensions/` or `chrome://extensions/` in the profile you use for X.
2. Enable **Developer mode**, select **Load unpacked**, and choose the `extension` directory in this checkout. Keep that directory in place.
3. Reload x.com. After updating the checkout, click **Reload** on the extension card and refresh X.

## Data and limits

Only runs on https://x.com. A page script observes X's GraphQL responses via fetch and XMLHttpRequest. It keeps up to 3,000 sets of numeric counts keyed by post ID in tab memory. No external requests, storage, API key or account setup. The script matches posts by timestamp link, so it skips cards without that link. Counts reflect the last response seen for a post. Changes to X's markup or response format can break the display.

## Tests

Run `docker compose run --rm test` for the parser and rate tests. For the isolated browser test use `pnpm install --frozen-lockfile` and `pnpm test:browser` with CHROMIUM set to a Chrome for Testing executable. This loads the actual extension against simulated X responses with no account required.
