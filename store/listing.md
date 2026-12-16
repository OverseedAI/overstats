# Overstats on the Chrome Web Store

- **Listing** [Overstats by Overseed AI](https://chromewebstore.google.com/detail/overstats/pkopoafkkenneeejffgjobhbjmakjjik)
- **Language** English (United States)
- **Category** Social Networking
- **Summary** See views, bookmarks, quotes and like rate while scrolling X.
- **Homepage** https://overstats.overseed.ai/
- **Support** https://overstats.overseed.ai/#support

## Description

See how many views a post has without opening it. Overstats adds a small row below the buttons on X, so you can compare posts as you scroll through your timeline, a profile or search results.

• See views, bookmarks and quotes together.
• Hover over a shortened count to see the exact number.
• Check like rate to see how many likes a post earns per 100 views. Hover over the percentage to see the calculation.

Install Overstats and refresh any open x.com tabs. There’s no setup, separate login or API key.

Overstats uses the figures X sends to your browser. If X leaves a number out, Overstats skips it. If X already shows views, Overstats avoids repeating them. Counts reflect the last data X sent for that post.

Overstats works only on x.com. It reads post IDs and counts locally, keeps them in tab memory and makes no network requests of its own. Refreshing or closing the tab clears the cache.

Overstats is an independent extension by Overseed AI. It is not affiliated with X.

## Privacy fields

**Single purpose** Display post statistics inline on X so people can read them without opening individual posts.

**Site access justification** The content script runs only on https://x.com/*. It needs to start before the feed loads to read the GraphQL responses X already delivers to the page, match post IDs to visible posts and insert statistics beneath the action buttons. It runs in the page’s main world to observe fetch and XMLHttpRequest. It requests no additional Chrome APIs or sites.

**Remote code** No. All executable code ships in the extension. Responses from X are parsed as data.

**Data handling** Website content is processed locally. The extension reads post links, IDs and counts to calculate and display statistics. It keeps at most 3,000 entries in page memory. It does not transmit data, profile users, save browsing history, sell data or use data for advertising or credit decisions. Disclose local website content processing and check the current dashboard wording before certifying.

**Privacy policy** https://overstats.overseed.ai/privacy

## Reviewer instructions

Use an existing X account. Open https://x.com/home after installation, or refresh the tab if already open. Scroll to posts with timestamps. Check the stats below the reply and like buttons. Hover over a count to see the exact number. Try a public profile or search result. Individual figures depend on what X returns. No separate Overstats credentials are needed.
