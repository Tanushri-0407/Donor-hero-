# Donor Hero

Find blood donation centers near you, see them on a map, and request a donation slot.

**Live demo:** https://donor-hero.vercel.app

> A college project prototype. It works end to end for finding centers and saving slot requests, but it has no backend yet. See [What's a prototype](#whats-a-prototype) below.

<!--
Add screenshots: upload two images to the repo root, then delete this comment line and the closing one.

![Find a Center](screenshot-map.png)
![Donors page](screenshot-donors.png)
-->

## What works today

- **Find centers near you.** Uses your location, or search any city in India.
- **Map view** with distance in km, phone numbers, and one-tap Google Maps directions.
- **Slot requests.** Pick a center and a date from the map popup or the Book Slot page. Requests are saved on your device.
- **Donors page** showing your saved requests, with contact details hidden until you tap "Show contact".
- **Blood compatibility chart** (who can give to and receive from whom).

## What's a prototype

- **No database or server.** Slot requests and donor details are stored in your own browser (`localStorage`). Nobody else can see them, and the center is **not** notified, so call to confirm your slot.
- **The Donors page is not a shared directory.** It only shows requests saved on the same device. Sample donors on that page are fake demo data.
- **Center data is partly unverified.** 9 centers across Karnataka are hand-listed. More are pulled live from OpenStreetMap and are marked "unverified". Community map data can be incomplete or out of date.

## Planned

- Eligibility timer: enter your last donation date to see when you can donate again.
- A real database and donor accounts, with consent before any contact details are shared.
- Urgent alerts to nearby donors when a center runs low.

## Tech stack

- React 19 + TypeScript + Vite
- React Router (HashRouter)
- Leaflet for maps, OpenStreetMap tiles
- Nominatim and Overpass (OpenStreetMap) for city search and nearby centers
- Tailwind CSS (via CDN) and lucide-react icons
- Deployed on Vercel

## Run locally

You need [Node.js](https://nodejs.org) installed.

```bash
git clone https://github.com/Tanushri-0407/Donor-hero-.git
cd Donor-hero-
npm install
npx vite
```

Then open http://localhost:3000.

## Project structure

```
pages/        Home, FindCenter (map), BookSlot, Donors, MedicalTech
components/   Header, Footer
services/     mockData.ts (hand-listed centers), storage.ts (localStorage helpers)
types.ts      Shared TypeScript types
```

## Disclaimer

Donor Hero is not medical advice. Always call a center to confirm availability and your eligibility before you travel.
