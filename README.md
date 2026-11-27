# DealSleuth — Real Black Friday deals, checked today

[![Black Friday deal finder](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/Boyoke-Encok/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/Boyoke-Encok/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

A static Black Friday deal finder for Black Friday 2026. **28 real deals** at
Amazon, Best Buy, Walmart, Costco and Target, across TVs, laptops, Apple gear,
audio, smart home, gaming, phones and toys — each with its product, store,
store link, sale price, usual price, discount, the time its price was checked
(27 Nov 2026, 14:00 WIB), the source that reported the price, and an honest
verdict (New low / Strong price / Good price / Routine sale) with the evidence
behind it.

## Use it

Search by product, filter by category, store and minimum discount, and sort by
best deal, biggest % off, biggest $ saving, or price. Click any deal for its
full detail page, including why it earned its verdict and where the same
product is listed cheaper elsewhere.

Serve it with any static server, with `app/` at the root:

```sh
cd app && python3 -m http.server 8080
```

Then open http://localhost:8080 — it works with no network request; the only
outgoing links are the store links you click.

## How the prices were checked

Every price was read on Friday 27 Nov 2026 from the store's own Black Friday
release or deals page, or from a deals tracker (9to5Toys, Tom's Guide, 9to5Google)
that names the store and the date it reported the price. Each deal names its
source on the site. Prices move all day on Black Friday — confirm at checkout.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and writes
`dossier.json` with `buildDossier` from `vendor/makefun-frontend.ts`.

## License

MIT — see [LICENSE](LICENSE).
