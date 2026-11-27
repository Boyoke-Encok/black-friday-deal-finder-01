// DealSleuth filtering and sorting — one job: turn the deal list and the
// shopper's choices into the ordered list the page shows.

import { VERDICTS } from "./deals.js";

export function discountOf(deal) {
  return Math.round(((deal.was - deal.price) / deal.was) * 100);
}

export function savingOf(deal) {
  return Math.round((deal.was - deal.price) * 100) / 100;
}

export function verdictRank(deal) {
  return VERDICTS[deal.verdict].rank;
}

// options: { query, category, store, minDiscount, sort }
// sort: "best" (verdict, then discount, then saving), "discount",
// "saving", "price-low", "price-high".
export function applyFilters(allDeals, options) {
  const query = (options.query || "").trim().toLowerCase();
  const kept = allDeals.filter((deal) => {
    if (options.category && options.category !== "all" && deal.category !== options.category) return false;
    if (options.store && options.store !== "all" && deal.store !== options.store) return false;
    if (options.minDiscount && discountOf(deal) < Number(options.minDiscount)) return false;
    if (query) {
      const haystack = `${deal.title} ${deal.store} ${deal.category} ${deal.source}`.toLowerCase();
      if (!query.split(/\s+/).every((word) => haystack.includes(word))) return false;
    }
    return true;
  });

  const byBest = (a, b) =>
    verdictRank(b) - verdictRank(a) ||
    discountOf(b) - discountOf(a) ||
    savingOf(b) - savingOf(a);
  const sorts = {
    best: byBest,
    discount: (a, b) => discountOf(b) - discountOf(a) || byBest(a, b),
    saving: (a, b) => savingOf(b) - savingOf(a) || byBest(a, b),
    "price-low": (a, b) => a.price - b.price,
    "price-high": (a, b) => b.price - a.price,
  };
  return kept.sort(sorts[options.sort] || byBest);
}

export function money(amount) {
  return "$" + amount.toFixed(2).replace(/\.00$/, "");
}

export function summaryLine(shown, total) {
  if (shown === total) return `Showing all ${total} deals, best first.`;
  return `Showing ${shown} of ${total} deals.`;
}
