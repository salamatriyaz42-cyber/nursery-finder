<<<<<<< HEAD
# City Plant Nursery Finder

A Next.js App Router application for discovering plants and nurseries around Talagang and nearby towns. Plant and nursery listings are stored in SQLite, and the home page can sort nearby shops with browser geolocation.

## Run locally

```powershell
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The SQLite database is created at `data/nursery.db` and seeded with sample nurseries and plants the first time the app starts.

Google Maps is optional. To enable the interactive map, create `.env.local` in the project root and add your own Maps JavaScript API key:

```dotenv
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your-google-maps-api-key
```

Restart the development server after changing `.env.local`. Without a key, the nursery list, distance sorting, and directions continue to work; the map shows setup guidance instead.

## Location and filtering

Choose **Near me** or **Find Nearest Nurseries (Live Location)** and allow location access to sort nurseries by Haversine distance. Browser geolocation requires a secure context, such as `localhost` or HTTPS. If location is unsupported or permission is denied, use **Use Demo Location** to test distance badges, radius filters, and map pins around Talagang.

The plant filters support type, color, maximum price, nursery, and distance radius. Each nursery includes a Google Maps directions link. Nursery owners can add plants at `/owner`.

## API

- `GET /api/plants`: search and filter with `search`, `type`, `color`, `maxPrice`, `nurseryId`, and optional paired `lat`/`lng` query parameters. `radiusKm` can limit results when coordinates are supplied.
- `POST /api/plants`: add a plant to a valid nursery.
- `GET /api/nurseries`: optional `search`, paired `lat`/`lng`, and `radiusKm` parameters. Results include `distance_km` and are sorted nearest-first when coordinates are provided.

## Validation

```powershell
npm run lint
npm run build
```
=======
# nursery-finder
>>>>>>> 449da8a240f969c0618e1f7a2ab4c95fd9f2dc10
