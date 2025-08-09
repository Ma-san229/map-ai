# GSI + Mapbox Next.js App

Next.js (App Router) + Mapbox GL with 国土地理院 (GSI) raster tiles and a simple basemap switcher.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create `.env.local` from example and set your Mapbox token:

```bash
cp .env.local.example .env.local
# then edit .env.local to add your token
```

3. Run the dev server:

```bash
npm run dev
```

Open http://localhost:3000

## Notes
- Requires `NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN` for Mapbox basemap.
- GSI tiles used:
  - 標準地図: `https://cyberjapandata.gsi.go.jp/xyz/std/{z}/{x}/{y}.png`
  - 淡色地図: `https://cyberjapandata.gsi.go.jp/xyz/pale/{z}/{x}/{y}.png`
  - 写真: `https://cyberjapandata.gsi.go.jp/xyz/seamlessphoto/{z}/{x}/{y}.jpg`