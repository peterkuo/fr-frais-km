# Frais km vs 10% (`fr-frais-km`)

Offline-first French income tax comparator that weighs the official **Barème Kilométrique** (by vehicle fiscal horsepower CV + 20% electric vehicle bonus) against the automatic **10% flat deduction** (*abattement forfaitaire de 10 %*) to help employees choose the larger deduction.

- **Target Region**: France (`FR`, Category A region-specific tax tool)
- **Live Site** (pending publication): `https://peterkuo.github.io/fr-frais-km/`
- **Directory**: [TaiOne Web Apps](https://peterkuo.github.io/webApps/)

## Features

- **Instant comparison**: Compares *frais réels* (car mileage scale across `≤ 3 CV` to `≥ 7 CV`, 3 distance brackets, +20% 100% electric bonus, plus optional other deductible expenses) against the automatic 10% salary deduction (2025 income / 2026 declaration bounds: €509 min floor, €14,555 max cap).
- **Daily commute or annual total**: Enter one-way distance and workdays/year (with optional 40 km commute cap rule notice) or direct annual kilometers.
- **Optional marginal bracket (TMI)**: Estimate the resulting income tax savings (`11%`, `30%`, `41%`, `45%`).
- **100% local & zero upload**: All calculations run in your browser; inputs stay in `localStorage` on your device and are never included in shared links or analytics.
- **UI Languages**: French (`fr`) and English (`en`), with automatic fallback to English for other browser locales.

## Disclaimer

This tool provides local estimates for informational purposes only and does not constitute official legal or tax advice. Always verify your final tax return figures on [impots.gouv.fr](https://www.impots.gouv.fr/).

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/fr-frais-km/`. It excludes URL parameters, fragments, user input and actions. Local previews, offline launches and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release on load. Installed home-screen apps update manually via **? → Check for updates and install**. Press `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a standalone fixed `offline.html` copy.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
