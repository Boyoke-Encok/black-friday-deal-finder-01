// DealSleuth page rendering — one job: draw the deal list and the deal
// detail view from the filtered deals, and wire the controls.

import { deals, VERDICTS, CATEGORIES, STORES, CHECKED_LABEL } from "./deals.js";
import { applyFilters, discountOf, savingOf, money, summaryLine } from "./filters.js";

const app = document.getElementById("app");
// Filtered views are shareable: ?q=AirPods, ?category=TVs, ?store=Amazon,
// ?min=30 and ?sort=discount all set the matching control on load.
const params = new URLSearchParams(window.location.search);
const state = {
  query: params.get("q") || "",
  category: params.get("category") || "all",
  store: params.get("store") || "all",
  minDiscount: params.get("min") || "",
  sort: params.get("sort") || "best",
};

function verdictChip(deal) {
  const info = VERDICTS[deal.verdict];
  return `<span class="verdict verdict-${deal.verdict}" title="${info.note}">${info.label}</span>`;
}

function dealCard(deal) {
  const pct = discountOf(deal);
  return `<article class="card">
    <div class="card-top"><span class="category">${deal.category}</span><span class="store">${deal.store}</span></div>
    <h3><a href="#/deal/${deal.id}">${deal.title}</a></h3>
    <p class="prices"><span class="price">${money(deal.price)}</span>
      <span class="was">${money(deal.was)}</span>
      <span class="off">−${pct}%</span></p>
    <p class="saving">Save ${money(savingOf(deal))} · ${verdictChip(deal)}</p>
    <p class="checked">Checked ${CHECKED_LABEL} · <a class="storelink" href="${deal.url}" target="_blank" rel="noopener">View at ${deal.store} ↗</a></p>
  </article>`;
}

function controls() {
  const options = (items, current) =>
    items.map((item) => `<option value="${item}"${item === current ? " selected" : ""}>${item === "all" ? "All" : item}</option>`).join("");
  return `<section class="controls" aria-label="Search and filters">
    <label class="search">Search deals
      <input id="q" type="search" placeholder="Try “AirPods”, “TV”, “Dyson”…" value="${state.query}" autocomplete="off">
    </label>
    <label>Category
      <select id="category">${options(["all", ...CATEGORIES], state.category)}</select>
    </label>
    <label>Store
      <select id="store">${options(["all", ...STORES], state.store)}</select>
    </label>
    <label>Min. discount
      <select id="minDiscount">
        <option value="">Any</option>
        ${["20", "30", "40", "50"].map((n) => `<option value="${n}"${state.minDiscount === n ? " selected" : ""}>${n}% off or more</option>`).join("")}
      </select>
    </label>
    <label>Sort by
      <select id="sort">
        <option value="best"${state.sort === "best" ? " selected" : ""}>Best deals first</option>
        <option value="discount"${state.sort === "discount" ? " selected" : ""}>Biggest % off</option>
        <option value="saving"${state.sort === "saving" ? " selected" : ""}>Biggest $ saving</option>
        <option value="price-low"${state.sort === "price-low" ? " selected" : ""}>Lowest price</option>
        <option value="price-high"${state.sort === "price-high" ? " selected" : ""}>Highest price</option>
      </select>
    </label>
  </section>`;
}

function renderList() {
  const shown = applyFilters(deals, state);
  const best = [...deals].sort((a, b) => savingOf(b) - savingOf(a))[0];
  app.innerHTML = `<section class="hero">
      <p class="eyebrow">Black Friday 2026 · Friday 27 November</p>
      <h1>Real deals, checked today.</h1>
      <p class="lede">Every price below was read from the store or a deals source that names
      the store — never guessed. Each deal carries its check time, its source,
      and an honest verdict on whether it is really a bargain.</p>
      <p class="stats"><strong>${deals.length} deals</strong> · <strong>${STORES.length} stores</strong> ·
      <strong>${CATEGORIES.length} categories</strong> · biggest single saving
      <strong>${money(savingOf(best))}</strong> on the ${best.title}.</p>
    </section>
    ${controls()}
    <p class="count" id="count">${summaryLine(shown.length, deals.length)}</p>
    ${shown.length ? `<div class="grid">${shown.map(dealCard).join("")}</div>`
      : `<p class="empty">No deals match those filters. Try clearing the search or lowering the minimum discount.</p>`}
    <section class="method">
      <h2>How every price was checked</h2>
      <p>All ${deals.length} prices were read on <strong>${CHECKED_LABEL}</strong> from the
      store's own Black Friday release or deals page, or from a deals tracker
      (9to5Toys, Tom's Guide, Best Buy and Costco releases, Nintendo) that names
      the store and the date it reported the price. Each card links to the product
      at its store so you can verify the price before you buy — prices move all
      day on Black Friday. “Was” is the store's list price as the source stated
      it; where a store published only its saving, the list price shown is the
      sale price plus that saving, and the deal's evidence says so.</p>
    </section>`;

  document.getElementById("q").addEventListener("input", (event) => {
    state.query = event.target.value;
    refreshListOnly();
  });
  for (const id of ["category", "store", "minDiscount", "sort"]) {
    document.getElementById(id).addEventListener("change", (event) => {
      state[id] = event.target.value;
      renderList();
    });
  }
}

function refreshListOnly() {
  const shown = applyFilters(deals, state);
  const count = document.getElementById("count");
  if (count) count.textContent = summaryLine(shown.length, deals.length);
  const grid = document.querySelector(".grid");
  const empty = document.querySelector(".empty");
  if (shown.length) {
    if (empty) empty.remove();
    if (grid) grid.innerHTML = shown.map(dealCard).join("");
  } else if (grid) {
    grid.outerHTML = `<p class="empty">No deals match those filters. Try clearing the search or lowering the minimum discount.</p>`;
  }
}

function renderDetail(id) {
  const deal = deals.find((d) => d.id === id);
  if (!deal) {
    app.innerHTML = `<p class="empty">That deal is not on this board. <a href="#/">Back to all deals</a>.</p>`;
    return;
  }
  const pct = discountOf(deal);
  const info = VERDICTS[deal.verdict];
  const sameProduct = deals.filter((d) => d.title === deal.title && d.id !== deal.id);
  app.innerHTML = `<article class="detail">
    <p><a href="#/">← All deals</a></p>
    <p class="card-top"><span class="category">${deal.category}</span><span class="store">${deal.store}</span></p>
    <h1>${deal.title}</h1>
    <p class="prices big"><span class="price">${money(deal.price)}</span>
      <span class="was">${money(deal.was)}</span>
      <span class="off">−${pct}% · save ${money(savingOf(deal))}</span></p>
    <p>${verdictChip(deal)} ${info.note}</p>
    <h2>Why this verdict</h2>
    <p>${deal.evidence}</p>
    <h2>Checked</h2>
    <p>Price read <strong>${CHECKED_LABEL}</strong> (07:00 UTC). Source: ${deal.source}.</p>
    ${sameProduct.length ? `<h2>Same product elsewhere</h2>
      <p>Also listed here: ${sameProduct.map((d) => `${d.store} at ${money(d.price)} (${discountOf(d)}% off)`).join("; ")}.
      Compare before you buy — the cheapest listing wins.</p>` : ""}
    <p><a class="cta" href="${deal.url}" target="_blank" rel="noopener">View this deal at ${deal.store} ↗</a></p>
    <p class="fineprint">Prices change during Black Friday — confirm the price at checkout.
    DealSleuth is an independent finder and is not affiliated with any store named here.</p>
  </article>`;
}

function route() {
  const match = window.location.hash.match(/^#\/deal\/([\w-]+)$/);
  if (match) renderDetail(match[1]);
  else renderList();
}

window.addEventListener("hashchange", route);
route();
