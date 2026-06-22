<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# AGENTS.md

## Project Overview

This is a **static public website** for Desa Avolua, Kecamatan Parigi Utara, Kabupaten Parigi Moutong, Sulawesi Tengah, Indonesia.

The site presents village profile information, demographic statistics with interactive infographics, and an interactive GIS map — all rendered client-side with no backend, no database, and no API calls at runtime.

**Key constraints:**
- Frontend-only. No server, no API, no database.
- All statistical data is hardcoded in local TypeScript files under `src/data/`.
- All spatial data is stored as GeoJSON files under `public/geo/`.
- The map module uses `mapcn` (MapLibre GL-based React components).
- Deployed as a Next.js static export.

---

## Stack

- **Framework**: Next.js (static export mode via `output: 'export'` in `next.config.ts`)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Charts**: Chart.js with `react-chartjs-2`
- **Map**: `mapcn` + MapLibre GL JS
- **Icons**: Lucide React
- **Deployment**: Vercel / Netlify / GitHub Pages (static hosting, no server required)

---

## Commands

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Type check
npm run typecheck

# Lint
npm run lint

# Build and export static site
npm run build

# Preview static output locally
npx serve out
```

> The static output is generated in the `out/` directory after `npm run build`.

---

## Project Structure

```
src/
  app/
    page.tsx              ← Single-page layout, imports all sections
    layout.tsx
    globals.css
  components/
    layout/
      navbar.tsx          ← Sticky nav with smooth scroll links
      footer.tsx
    sections/
      hero.tsx            ← Hero + quick stats (count-up animation)
      profile.tsx         ← Village history, vision-mission, gov structure
      statistics.tsx      ← Demographics section, imports all charts
      village-map.tsx     ← GIS section wrapper
      potentials.tsx      ← Village potential cards
      gallery.tsx         ← Photo grid with lightbox
      contact.tsx         ← Contact info + map pin
    charts/
      gender-chart.tsx
      hamlet-chart.tsx
      age-pyramid.tsx
      trend-chart.tsx
      education-chart.tsx
      occupation-chart.tsx
      religion-chart.tsx
    map/
      map-shell.tsx             ← mapcn <Map> wrapper with controls
      boundary-layer.tsx        ← Village boundary polygon layer
      hamlet-layer.tsx          ← Hamlet boundary polygon layer
      facilities-layer.tsx      ← Facility point layer
      potentials-layer.tsx      ← POI/potential layer
      map-layer-control.tsx     ← Toggle panel for layers
      map-legend.tsx            ← Dynamic legend component
  data/
    profile.ts            ← Village identity and administrative data
    statistics.ts         ← All demographic statistics (edit here to update data)
    potentials.ts         ← Village potential content
    facilities.ts         ← Facility list (name, type, coordinates)
    navigation.ts         ← Navbar links config
public/
  geo/
    batas-desa.geojson    ← Village boundary polygon
    batas-dusun.geojson   ← Hamlet boundary polygons (with name/color properties)
    fasilitas.geojson     ← Facility point features
    potensi.geojson       ← POI/potential point features
  images/
    hero/
    gallery/
```

---

## Data Guidelines

### Updating Statistics

All demographic data lives in `src/data/statistics.ts`. Edit this file directly and rebuild to update the site.

```ts
// src/data/statistics.ts
export const statistics = {
  totalPenduduk: 1234,
  lakiLaki: 621,
  perempuan: 613,
  jumlahKK: 310,
  perDusun: [
    { nama: "Dusun I", penduduk: 420, kk: 105 },
    { nama: "Dusun II", penduduk: 389, kk: 97 },
    { nama: "Dusun III", penduduk: 425, kk: 108 },
  ],
  // ...
};
```

### Updating GeoJSON

Place or replace GeoJSON files in `public/geo/`. Each file must be valid GeoJSON. Map components load them via `fetch('/geo/<filename>.geojson')` inside `useEffect`.

Each GeoJSON feature must include `properties` with at minimum:
- `name` — display name for popup
- `type` or `category` — used for styling and legend
- `color` (for hamlet polygons) — controls fill color per hamlet

---

## Map Module Guidelines

> The map uses `mapcn`, a set of React components built on MapLibre GL JS.

### Rules for working with map components

- **Always place custom layer components as children of `<Map>`** so they can access the map instance via `useMap()`.
- **Always check `getSource()` and `getLayer()` before adding** to prevent duplicate source/layer errors on re-render.
- **Always clean up** sources, layers, and event listeners in the `useEffect` cleanup function on unmount.
- **Use GeoJSON-based layers** (not DOM markers) for rendering facility points, as it performs better at scale.
- **Never call `map.addLayer()` before `isLoaded` is true.** Always guard with the `isLoaded` flag from `useMap()`.

Pattern for a custom GeoJSON layer:

```tsx
function HamletLayer({ visible }: { visible: boolean }) {
  const { map, isLoaded } = useMap();

  useEffect(() => {
    if (!map || !isLoaded) return;

    fetch('/geo/batas-dusun.geojson')
      .then(r => r.json())
      .then(data => {
        if (!map.getSource('hamlet')) {
          map.addSource('hamlet', { type: 'geojson', data });
        }
        if (!map.getLayer('hamlet-fill')) {
          map.addLayer({
            id: 'hamlet-fill',
            type: 'fill',
            source: 'hamlet',
            paint: {
              'fill-color': ['get', 'color'],
              'fill-opacity': 0.3,
            },
          });
        }
      });

    return () => {
      if (map.getLayer('hamlet-fill')) map.removeLayer('hamlet-fill');
      if (map.getSource('hamlet')) map.removeSource('hamlet');
    };
  }, [map, isLoaded]);

  useEffect(() => {
    if (!map || !isLoaded) return;
    const visibility = visible ? 'visible' : 'none';
    if (map.getLayer('hamlet-fill')) {
      map.setLayoutProperty('hamlet-fill', 'visibility', visibility);
    }
  }, [visible, map, isLoaded]);

  return null;
}
```

---

## Code Style

- Use **named exports** only. No default exports.
- Use **TypeScript** strictly. Avoid `any`.
- Use `type` for data shapes, `interface` for component props.
- Component files: PascalCase (`HamletLayer.tsx`).
- Data/utility files: kebab-case (`statistics.ts`).
- Keep components focused. If a component exceeds ~100 lines, split it.
- Do not add inline comments that explain obvious code. Only comment non-obvious decisions.

---

## Conventions

- The site is **single-page**. All sections live in `src/app/page.tsx` as sequential section imports.
- Navigation uses **smooth scroll** to section anchors (`#profil`, `#statistik`, `#peta`, etc.).
- Charts receive data **directly as props** from the parent statistics section, which imports from `src/data/statistics.ts`.
- Map components are **client components** (`'use client'` directive required). Do not SSR map components.
- Image assets should be placed in `public/images/` and referenced with relative paths.

---

## Boundaries — What Agents Must NOT Do

- **Do not add a backend, API routes, or database.** This is a static site. All data is local.
- **Do not create a CMS or admin panel.** Data is updated by editing source files directly.
- **Do not add authentication or user sessions.**
- **Do not install new dependencies without asking.** The current stack is intentionally minimal.
- **Do not modify files in `public/geo/` directly.** GeoJSON should be sourced from BPS GeoPortal or QGIS exports and placed manually.
- **Do not use `default export` in component or data files.**
- **Do not add DOM markers to the map for large datasets.** Use GeoJSON layers instead.
- **Do not call map API methods before `isLoaded` is `true`.**

---

## GeoJSON Data Sources

GeoJSON files are not generated by this project. They must be sourced externally:

| File | Source |
|------|--------|
| `batas-desa.geojson` | BPS GeoPortal (`sig.bps.go.id`) or manual QGIS digitization |
| `batas-dusun.geojson` | Manual digitization in QGIS using satellite imagery |
| `fasilitas.geojson` | OpenStreetMap via Overpass API, or manual field survey |
| `potensi.geojson` | Manual input based on village data |

Simplify geometry before placing files in `public/geo/` to keep file sizes small and map performance smooth.

---

## Related Documentation

- [PRD — Product Requirements Document](./docs/prd-website-profil-desa-avolua.md)
- [TRD — Technical Requirements Document](./docs/trd-website-profil-desa-avolua.md)
- [mapcn Advanced Usage](https://www.mapcn.dev/docs/advanced-usage)
- [MapLibre GL JS Docs](https://maplibre.org/maplibre-gl-js/docs/)
- [Next.js Static Export](https://nextjs.org/docs/app/building-your-application/deploying/static-exports)
