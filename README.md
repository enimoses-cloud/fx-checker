# FX Checker 

A real-time currency converter built for the Frontend Mentor hackathon, using the Frankfurter API for live exchange rates.

![FX Checker preview](./preview.png)

## Links

Live Site: https://fx-checker-6b1442.netlify.app
Repo: https://github.com/enimoses-cloud/fx-checker

## Overview

FX Checker lets you convert between currencies in real time, track historical rate trends, compare one currency against many others at once, and save the pairs you care about most — all backed by Local Storage so your data persists between visits.

### Features

- **Live scrolling market ticker** — shows real-time rates for popular pairs (USD/JPY, GBP/USD, USD/NGN, and more) at the top of the app
- **Real-time conversion** with a searchable currency-picker modal covering all currencies supported by the Frankfurter API
- **Rate history chart** (powered by Chart.js) with switchable time ranges: 1D, 1W, 1M, 3M, 1Y, 5Y
- **Compare tab** — view a base currency converted against multiple currencies at once
- **Favorites** — pin currency pairs you check often for quick access
- **Conversion Log** — every conversion you log is saved with a timestamp, so you can look back at your history
- **Custom flag mapping** — maps currency codes to country flags via flagcdn.com, with a fallback flag for any currency without a direct match
- **Fully responsive** — built mobile-first with breakpoints to keep the layout clean from phone to desktop

## Built With

- Semantic HTML5
- CSS3 (Flexbox, CSS custom properties, media queries)
- Vanilla JavaScript (ES6+)
- [Frankfurter API](https://frankfurter.dev) for exchange rates
- [Chart.js](https://www.chartjs.org/) for the rate history chart
- [flagcdn.com](https://flagcdn.com) for currency flag icons
- Local Storage for persisting Favorites and Conversion Log

## What I Learned

This project pushed me to work with a real third-party API beyond basic fetch calls — handling different response shapes, parsing rate data, and building a flag-mapping system from scratch to cover currencies that don't ship with built-in flag assets.

I also learned how much planning mobile responsiveness takes after the fact versus building mobile-first from the start. Going back through every section — header, converter boxes, stat cards, compare list, action buttons — to make sure nothing overflowed on a small screen was a great lesson in why responsive design needs to be considered early, not bolted on later.

## Continued Development

- Add unit tests for the conversion and rate-parsing logic
- Add a dark/light theme toggle
- Improve accessibility (ARIA labels on interactive elements, keyboard navigation in the currency picker modal)
- Add offline support via a service worker

## 👤 Author

- Frontend Mentor - [MosesEni]
- GitHub - [enimoses-cloud]
