# US Data Center Atlas

An interactive, searchable map and table of every existing US data center from the PNNL IM3 Open Source Data Center Atlas (1,479 facilities).

## Quick start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Build for production

```bash
npm run build
npm start
```

## Deploy to Vercel

Push to GitHub and connect the repo to Vercel. No additional config needed — Vercel detects Next.js automatically.

## Data source

**IM3 Open Source Data Center Atlas**  
Pacific Northwest National Laboratory (PNNL), 2025  
DOI: [10.57931/2550666](https://doi.org/10.57931/2550666)  
Derived from [OpenStreetMap](https://www.openstreetmap.org) contributors.  
License: Open Database License (ODbL)

## How to update the dataset

1. Download the latest dataset from [the IM3 Atlas repo](https://github.com/IMMM-SFA/datacenter-atlas) or MSD-LIVE.
2. Convert to JSON if necessary (the repo includes GeoPackage and CSV formats).
3. Replace `public/data/data_centers.json` with the new file.
4. Verify the JSON schema matches `src/lib/types.ts` — fields: `fid, id, state, state_abb, state_id, county, county_id, operator, ref, name, sqft, lon, lat, type, layer`.
5. Run `npm run build` to verify no TypeScript errors.
6. Redeploy.

## License

**Site code:** MIT — write your own, use it freely.  
**Data:** Open Database License (ODbL) — attribution to PNNL and OpenStreetMap required. See [LICENSE-DATA.txt](DISCLAIMER.txt) for the full ODbL attribution text.

Attribution must appear on every page that displays this data. The footer on every page satisfies this requirement.
