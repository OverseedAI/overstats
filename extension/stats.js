(() => {
  const counts = new Map();
  const compact = new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 1,
  });
  const exact = new Intl.NumberFormat("en");
  function number(value) {
    if (typeof value === "string" && /^\d+$/.test(value)) value = Number(value);
    return Number.isSafeInteger(value) && value >= 0 ? value : null;
  }
  function collect(root) {
    const pending = [root];
    let changed = false;
    while (pending.length) {
      const item = pending.pop();
      if (!item || typeof item !== "object") continue;
      for (const child of Object.values(item))
        if (child && typeof child === "object") pending.push(child);
      const legacy = item.legacy;
      const id = item.rest_id ?? legacy?.id_str;
      if (
        typeof id !== "string" ||
        !legacy ||
        !/^\d+$/.test(id) ||
        legacy.retweeted_status_result
      )
        continue;
      const views = number(item.views?.count);
      const saves = number(legacy.bookmark_count);
      const quotes = number(legacy.quote_count);
      const likes = number(legacy.favorite_count);
      if (views === null && saves === null && quotes === null) continue;
      counts.delete(id);
      counts.set(id, { views, saves, quotes, likes });
      if (counts.size > 3000) counts.delete(counts.keys().next().value);
      changed = true;
    }
    return changed;
  }
  function metrics({ views, saves, quotes, likes }, nativeViews) {
    const result = [];
    for (const [name, value] of [
      ["Views", nativeViews ? null : views],
      ["Bookmarks", saves],
      ["Quotes", quotes],
    ]) {
      if (value !== null) {
        const label = value === 1 ? name.slice(0, -1) : name;
        result.push([
          label,
          compact.format(value),
          exact.format(value) + " " + label.toLowerCase(),
        ]);
      }
    }
    if (views && likes !== null) {
      const rate = (likes * 100) / views;
      result.push([
        "Like rate",
        rate > 0 && rate < 0.01 ? "<0.01%" : Number(rate.toFixed(2)) + "%",
        exact.format(likes) + " likes ÷ " + exact.format(views) + " views",
      ]);
    }
    return result;
  }

  if (typeof window === "undefined") {
    module.exports = { collect, counts, metrics };
    return;
  }

  const article = 'article[data-testid="tweet"]';
  const dirty = new Set();
  let frame;
  function schedule(post) {
    dirty.add(post);
    frame ??= requestAnimationFrame(() => {
      frame = undefined;
      for (const current of dirty) if (current.isConnected) render(current);
      dirty.clear();
    });
  }
  function ingest(data) {
    if (collect(data)) document.querySelectorAll(article).forEach(schedule);
  }

  // Observe only X's own post responses. Never issue a request or consume the original body.
  function relevant(url) {
    return (
      typeof url === "string" &&
      /^https:\/\/(?:api\.)?x\.com\/(?:i\/api\/)?graphql\//.test(url)
    );
  }
  const fetchOriginal = window.fetch;
  window.fetch = function (...args) {
    const request = fetchOriginal.apply(this, args);
    request
      .then((response) => {
        if (response.ok && relevant(response.url))
          return response.clone().json().then(ingest);
      })
      .catch(() => {});
    return request;
  };
  const send = XMLHttpRequest.prototype.send;
  function loaded() {
    if (!relevant(this.responseURL) || this.status !== 200) return;
    if (this.responseType === "json") ingest(this.response);
    else if (!this.responseType || this.responseType === "text") {
      let data;
      try {
        data = JSON.parse(this.responseText);
      } catch {
        return;
      }
      ingest(data);
    }
  }
  XMLHttpRequest.prototype.send = function (...args) {
    this.addEventListener("load", loaded, { once: true });
    return send.apply(this, args);
  };

  function render(post) {
    const old = post.querySelector(".overstats-row");
    const link = post.querySelector('a[href*="/status/"] time')?.closest("a");
    const id = link?.pathname.match(/\/status\/(\d+)\/?$/)?.[1];
    const stats = counts.get(id);
    const group = post
      .querySelector('[data-testid="reply"]')
      ?.closest('[role="group"]');
    if (!stats || !group || group.closest(article) !== post) {
      old?.remove();
      return;
    }
    const values = metrics(
      stats,
      !!group.querySelector('a[href$="/analytics"]'),
    );
    const key = JSON.stringify([id, values]);
    if (old?.dataset.key === key && group.nextElementSibling === old) return;
    old?.remove();
    if (!values.length) return;
    const row = document.createElement("div");
    row.className = "overstats-row";
    row.dataset.key = key;
    row.style.color = getComputedStyle(link).color;
    for (const [name, value, detail] of values) {
      const cell = document.createElement("span");
      cell.title = detail;
      const figure = document.createElement("b");
      figure.textContent = value;
      cell.append(figure, " " + name.toLowerCase());
      row.append(cell);
    }
    group.after(row);
  }

  new MutationObserver((records) => {
    for (const record of records) {
      const parent = record.target.closest?.(article);
      if (parent) schedule(parent);
      for (const node of record.addedNodes) {
        if (node.nodeType !== 1) continue;
        if (node.matches(article)) schedule(node);
        node.querySelectorAll(article).forEach(schedule);
      }
    }
  }).observe(document, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ["href"],
  });
})();
