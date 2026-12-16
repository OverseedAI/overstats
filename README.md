# Overstats

See views, bookmarks, quotes and like rate under posts on X. Compare posts as you scroll through your timeline, a profile or search results.

**[Add to Chrome](https://chromewebstore.google.com/detail/overstats/pkopoafkkenneeejffgjobhbjmakjjik)** from the Chrome Web Store, then refresh your open [X tabs](https://x.com/). Overstats also works in Dia. You don’t need an Overstats account or API key.

[Try the interactive example](https://overstats.overseed.ai/) to see what changes when you switch Overstats on and off.

<picture>
  <source media="(prefers-color-scheme: light)" srcset="store/light.png">
  <img alt="Three sample X posts with views, bookmarks, quotes and like rate below each post" src="store/dark.png">
</picture>

## Read the numbers

Hover over a count to see the full number. For example, 12.4K views might mean 12,417 views.

- **Views** count how often the post was seen. Repeat views count too.
- **Bookmarks** show how many times people saved the post. You won’t see who saved it.
- **Quotes** count reposts with commentary.
- **Like rate** is likes divided by views. A post with 20 likes and 1,000 views has a 2% like rate. Hover over the percentage to see both numbers.

## Questions

**Already installed from a ZIP?** Disable the unpacked copy on your browser’s Extensions page before installing from the store. Refresh X so only one copy runs.

**Why is a number missing?** Overstats skips numbers X leaves out and shows zero when X reports zero. If X already shows views, you’ll see them in their usual spot. Reposts show the original post’s stats.

**Why don’t I see any stats?** Check that Overstats is enabled and allowed on x.com, then refresh X. [Get help](https://overstats.overseed.ai/#support) if the numbers still don’t appear.

**What stays private?** Overstats reads the numbers X already sends to your tab. It makes no requests of its own and saves nothing to disk. Refreshing or closing the tab clears the cache. [Read the privacy policy](https://overstats.overseed.ai/privacy).

**How do I turn it off?** Switch off Overstats on the Extensions page and refresh X.

## Development

<details>
<summary>Load an unpacked copy from source or a ZIP</summary>

1. Clone this repository or unzip the package into a folder you’ll keep. Your browser needs the files to stay there.
2. In the profile where you use X, open `chrome://extensions` in Chrome or `dia://extensions` in Dia. Disable any other copy of Overstats.
3. Turn on **Developer mode** and click **Load unpacked**.
4. Choose the folder containing `manifest.json`. In this repository, that’s [extension/](extension/).
5. Refresh any open X tabs.

</details>

See [testing and packaging](store/README.md) to run the checks or prepare an update.
