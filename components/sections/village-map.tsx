"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Layers, ChevronDown, ChevronUp, MapPin, Building2, TreePine, Landmark, Info, Globe, MapIcon, Satellite } from "lucide-react";
import type { StyleSpecification } from "maplibre-gl";
import type { Feature } from "geojson";
import { useMap } from "@/components/ui/map";
import { cn } from "@/lib/utils";

// Dynamic import -- MapLibre requires browser APIs
const Map = dynamic(
  () => import("@/components/ui/map").then((m) => m.Map),
  { ssr: false },
);

// ── Layer visibility state ──────────────────────────────────────────────

type LayerVisibility = {
  batasDesa: boolean;
  batasDusun: boolean;
  fasilitas: boolean;
  potensi: boolean;
};

const DEFAULT_VISIBILITY: LayerVisibility = {
  batasDesa: true,
  batasDusun: true,
  fasilitas: true,
  potensi: true,
};

// ── Dusun color palette ─────────────────────────────────────────────────

const DUSUN_COLORS: Record<string, string> = {
  "Dusun 1": "#3b82f6",   // blue-500
  "Dusun 2": "#10b981",  // emerald-500
  "Dusun 3": "#f59e0b", // amber-500
};

const DUSUN_OUTLINE_COLORS: Record<string, string> = {
  "Dusun 1": "#1d4ed8",   // blue-700
  "Dusun 2": "#047857",  // emerald-700
  "Dusun 3": "#b45309", // amber-700
};

// ── Category colors for point layers ────────────────────────────────────

const CATEGORY_COLORS: Record<string, string> = {
  Pemerintahan: "#6366f1", // indigo-500
  Pendidikan: "#8b5cf6",   // violet-500
  Ibadah: "#06b6d4",       // cyan-500
  Kesehatan: "#ef4444",    // red-500
  Wisata: "#f97316",       // orange-500
  Ekonomi: "#22c55e",      // green-500
  "Sosial Budaya": "#ec4899", // pink-500
  Perumahan: "#a78bfa",    // violet-400
  Olahraga: "#fbbf24",     // amber-400
  Taman: "#4ade80",        // green-400
};

// ── Basemap options ────────────────────────────────────────────────────

type BasemapId = "streets" | "satellite";

type BasemapOption = {
  id: BasemapId;
  label: string;
  icon: React.ReactNode;
  style: string | StyleSpecification;
};

const BASEMAP_OPTIONS: BasemapOption[] = [
  {
    id: "streets",
    label: "Peta Jalan",
    icon: <MapIcon className="w-4 h-4" />,
    style: "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json",
  },
  {
    id: "satellite",
    label: "Satelit",
    icon: <Globe className="w-4 h-4" />,
    style: {
      version: 8,
      sources: {
        "esri-satellite": {
          type: "raster",
          tiles: [
            "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
          ],
          tileSize: 256,
          attribution: "Esri, Maxar, Earthstar Geographics",
        },
      },
      layers: [
        {
          id: "esri-satellite-layer",
          type: "raster",
          source: "esri-satellite",
          minzoom: 0,
          maxzoom: 19,
        },
      ],
    },
  },
];

// ── GeoJSON source IDs ──────────────────────────────────────────────────

const SOURCE_DESA = "batas-desa";
const SOURCE_DUSUN = "batas-dusun";
const SOURCE_FASILITAS = "fasilitas";
const SOURCE_POTENSI = "potensi";

const LAYER_DESA_FILL = "batas-desa-fill";
const LAYER_DESA_LINE = "batas-desa-line";
const LAYER_DUSUN_FILL = "batas-dusun-fill";
const LAYER_DUSUN_LINE = "batas-dusun-line";
const LAYER_FASILITAS = "fasilitas-circle";
const LAYER_POTENSI = "potensi-circle";

// ── MapContent (renders inside <Map>) ───────────────────────────────────

function MapContent({
  visibility,
  onFeatureClick,
}: {
  visibility: LayerVisibility;
  onFeatureClick: (feature: Feature, lngLat: [number, number]) => void;
}) {
  const { map, isLoaded } = useMap();

  // Add sources and layers on load
  useEffect(() => {
    if (!map || !isLoaded || !map.isStyleLoaded()) return;

    try {
    // -- Batas Desa source + layers --
    if (!map.getSource(SOURCE_DESA)) {
      map.addSource(SOURCE_DESA, {
        type: "geojson",
        data: "/geo/batas-desa.geojson",
      });
    }
    if (!map.getLayer(LAYER_DESA_FILL)) {
      map.addLayer({
        id: LAYER_DESA_FILL,
        type: "fill",
        source: SOURCE_DESA,
        paint: {
          "fill-color": "#3b82f6",
          "fill-opacity": 0.12,
        },
      });
    }
    if (!map.getLayer(LAYER_DESA_LINE)) {
      map.addLayer({
        id: LAYER_DESA_LINE,
        type: "line",
        source: SOURCE_DESA,
        paint: {
          "line-color": "#1d4ed8",
          "line-width": 2.5,
          "line-dasharray": [4, 2],
        },
      });
    }

    // -- Batas Dusun source + layers --
    if (!map.getSource(SOURCE_DUSUN)) {
      map.addSource(SOURCE_DUSUN, {
        type: "geojson",
        data: "/geo/batas-dusun.geojson",
      });
    }
    if (!map.getLayer(LAYER_DUSUN_FILL)) {
      map.addLayer({
        id: LAYER_DUSUN_FILL,
        type: "fill",
        source: SOURCE_DUSUN,
        paint: {
          "fill-color": [
            "match",
            ["get", "name"],
            "Dusun 1", DUSUN_COLORS["Dusun 1"],
            "Dusun 2", DUSUN_COLORS["Dusun 2"],
            "Dusun 3", DUSUN_COLORS["Dusun 3"],
            "#94a3b8", // fallback slate-400
          ] as maplibregl.ExpressionSpecification,
          "fill-opacity": 0.25,
        },
      });
    }
    if (!map.getLayer(LAYER_DUSUN_LINE)) {
      map.addLayer({
        id: LAYER_DUSUN_LINE,
        type: "line",
        source: SOURCE_DUSUN,
        paint: {
          "line-color": [
            "match",
            ["get", "name"],
            "Dusun 1", DUSUN_OUTLINE_COLORS["Dusun 1"],
            "Dusun 2", DUSUN_OUTLINE_COLORS["Dusun 2"],
            "Dusun 3", DUSUN_OUTLINE_COLORS["Dusun 3"],
            "#64748b", // fallback slate-500
          ] as maplibregl.ExpressionSpecification,
          "line-width": 2,
        },
      });
    }

    // -- Fasilitas source + layer --
    if (!map.getSource(SOURCE_FASILITAS)) {
      map.addSource(SOURCE_FASILITAS, {
        type: "geojson",
        data: "/geo/fasilitas.geojson",
      });
    }
    if (!map.getLayer(LAYER_FASILITAS)) {
      map.addLayer({
        id: LAYER_FASILITAS,
        type: "circle",
        source: SOURCE_FASILITAS,
        paint: {
          "circle-color": [
            "match",
            ["get", "category"],
            "Pemerintahan", CATEGORY_COLORS.Pemerintahan,
            "Pendidikan", CATEGORY_COLORS.Pendidikan,
            "Ibadah", CATEGORY_COLORS.Ibadah,
            "Kesehatan", CATEGORY_COLORS.Kesehatan,
            "Perumahan", CATEGORY_COLORS.Perumahan,
            "Olahraga", CATEGORY_COLORS.Olahraga,
            "Taman", CATEGORY_COLORS.Taman,
            "#6366f1", // fallback
          ] as maplibregl.ExpressionSpecification,
          "circle-radius": 8,
          "circle-stroke-width": 2,
          "circle-stroke-color": "#ffffff",
          "circle-opacity": 0.9,
        },
      });
    }

    // -- Potensi source + layer --
    if (!map.getSource(SOURCE_POTENSI)) {
      map.addSource(SOURCE_POTENSI, {
        type: "geojson",
        data: "/geo/potensi.geojson",
      });
    }
    if (!map.getLayer(LAYER_POTENSI)) {
      map.addLayer({
        id: LAYER_POTENSI,
        type: "circle",
        source: SOURCE_POTENSI,
        paint: {
          "circle-color": [
            "match",
            ["get", "category"],
            "Wisata", CATEGORY_COLORS.Wisata,
            "Ekonomi", CATEGORY_COLORS.Ekonomi,
            "Sosial Budaya", CATEGORY_COLORS["Sosial Budaya"],
            "#f97316", // fallback
          ] as maplibregl.ExpressionSpecification,
          "circle-radius": 8,
          "circle-stroke-width": 2,
          "circle-stroke-color": "#ffffff",
          "circle-opacity": 0.9,
        },
      });
    }
    } catch {
      // Style may have changed mid-operation; layers will be re-added on next render
    }
  }, [map, isLoaded]);

  // Toggle layer visibility
  useEffect(() => {
    if (!map || !isLoaded) return;

    const layers: [string, boolean][] = [
      [LAYER_DESA_FILL, visibility.batasDesa],
      [LAYER_DESA_LINE, visibility.batasDesa],
      [LAYER_DUSUN_FILL, visibility.batasDusun],
      [LAYER_DUSUN_LINE, visibility.batasDusun],
      [LAYER_FASILITAS, visibility.fasilitas],
      [LAYER_POTENSI, visibility.potensi],
    ];

    for (const [id, visible] of layers) {
      if (map.getLayer(id)) {
        map.setLayoutProperty(id, "visibility", visible ? "visible" : "none");
      }
    }
  }, [map, isLoaded, visibility]);

  // Click handler for popups
  useEffect(() => {
    if (!map || !isLoaded) return;

    const clickableLayers = [LAYER_DUSUN_FILL, LAYER_FASILITAS, LAYER_POTENSI, LAYER_DESA_FILL];

    const handleClick = (e: maplibregl.MapMouseEvent) => {
      const features = map.queryRenderedFeatures(e.point, {
        layers: clickableLayers,
      });
      if (!features.length) return;
      const feature = features[0];
      const lngLat: [number, number] = [e.lngLat.lng, e.lngLat.lat];
      onFeatureClick(feature, lngLat);
    };

    // Change cursor on hover
    const handleMouseEnter = () => {
      map.getCanvas().style.cursor = "pointer";
    };
    const handleMouseLeave = () => {
      map.getCanvas().style.cursor = "";
    }

    map.on("click", handleClick);
    for (const layerId of clickableLayers) {
      map.on("mouseenter", layerId, handleMouseEnter);
      map.on("mouseleave", layerId, handleMouseLeave);
    }

    return () => {
      map.off("click", handleClick);
      for (const layerId of clickableLayers) {
        map.off("mouseenter", layerId, handleMouseEnter);
        map.off("mouseleave", layerId, handleMouseLeave);
      }
    };
  }, [map, isLoaded, onFeatureClick]);

  return null;
}

// ── Popup component ─────────────────────────────────────────────────────

function FeaturePopup({
  feature,
  lngLat,
  onClose,
}: {
  feature: Feature;
  lngLat: [number, number];
  onClose: () => void;
}) {
  const props = feature.properties ?? {};
  const geometryType = feature.geometry?.type;

  const categoryColor = props.category
    ? CATEGORY_COLORS[props.category] ?? "#6366f1"
    : geometryType === "Polygon"
      ? "#3b82f6"
      : "#6366f1";

  return (
    <div
      className="absolute z-20 bottom-4 left-1/2 -translate-x-1/2 md:bottom-auto md:top-4 md:left-auto md:right-4 md:translate-x-0"
    >
      <div className="bg-card border border-border rounded-xl shadow-lg p-4 max-w-xs w-72">
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="flex items-center gap-2 min-w-0">
            {props.category && (
              <span
                className="inline-block w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: categoryColor }}
              />
            )}
            <h4 className="font-semibold text-sm truncate">
              {props.name ?? "Tanpa Nama"}
            </h4>
          </div>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground transition-colors shrink-0"
            aria-label="Tutup"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {props.category && (
          <span
            className="inline-block text-xs font-medium px-2 py-0.5 rounded-full mb-2"
            style={{
              backgroundColor: `${categoryColor}18`,
              color: categoryColor,
            }}
          >
            {props.category}
          </span>
        )}

        {(props.description || props.desc) && (
          <p className="text-xs text-muted-foreground leading-relaxed mb-2">
            {props.description ?? props.desc}
          </p>
        )}

        {props.kepala_dusun && (
          <div className="text-xs text-muted-foreground space-y-1 pt-1 border-t border-border">
            <p>Kepala Dusun: {props.kepala_dusun}</p>
            <p>Penduduk: {props.penduduk?.toLocaleString("id-ID")} jiwa</p>
            <p>Jumlah KK: {props.kk?.toLocaleString("id-ID")}</p>
          </div>
        )}

        {props.kecamatan && (
          <div className="text-xs text-muted-foreground space-y-1 pt-1 border-t border-border">
            <p>Kec. {props.kecamatan}</p>
            <p>Kab. {props.kabupaten}</p>
            <p>{props.provinsi}</p>
            {props.luas && <p>Luas: {props.luas}</p>}
          </div>
        )}

        {props.luas && !props.kecamatan && (
          <div className="text-xs text-muted-foreground space-y-1 pt-1 border-t border-border">
            <p>Luas: {props.luas} ha</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Legend ───────────────────────────────────────────────────────────────

function MapLegend({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  return (
    <div className="bg-card/95 backdrop-blur-sm border border-border rounded-xl shadow-lg overflow-hidden">
      <button
        onClick={onToggle}
        className="flex items-center justify-between w-full px-3 py-2 text-xs font-semibold text-card-foreground hover:bg-accent/50 transition-colors"
      >
        <span className="flex items-center gap-1.5">
          <Info className="w-3.5 h-3.5" />
          Legenda
        </span>
        {collapsed ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
      </button>

      {!collapsed && (
        <div className="px-3 pb-3 space-y-2.5 border-t border-border pt-2">
          {/* Dusun colors */}
          <div>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1.5">
              Dusun
            </p>
            <div className="space-y-1">
              {Object.entries(DUSUN_COLORS).map(([name, color]) => (
                <div key={name} className="flex items-center gap-2">
                  <span
                    className="w-3 h-3 rounded-sm border"
                    style={{ backgroundColor: `${color}40`, borderColor: DUSUN_OUTLINE_COLORS[name] }}
                  />
                  <span className="text-xs text-card-foreground">{name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Batas desa */}
          <div>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1.5">
              Wilayah
            </p>
            <div className="flex items-center gap-2">
              <span className="w-3 h-0.5 bg-blue-700" style={{ borderTop: "2px dashed #1d4ed8" }} />
              <span className="text-xs text-card-foreground">Batas Desa</span>
            </div>
          </div>

          {/* Fasilitas categories */}
          <div>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1.5">
              Fasilitas
            </p>
            <div className="space-y-1">
              {["Pemerintahan", "Pendidikan", "Ibadah", "Kesehatan", "Perumahan", "Olahraga", "Taman"].map((cat) => (
                <div key={cat} className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full border-2 border-white"
                    style={{ backgroundColor: CATEGORY_COLORS[cat] }}
                  />
                  <span className="text-xs text-card-foreground">{cat}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Potensi categories */}
          <div>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1.5">
              Potensi
            </p>
            <div className="space-y-1">
              {["Wisata", "Ekonomi"].map((cat) => (
                <div key={cat} className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full border-2 border-white"
                    style={{ backgroundColor: CATEGORY_COLORS[cat] }}
                  />
                  <span className="text-xs text-card-foreground">{cat}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Basemap toggle ─────────────────────────────────────────────────────

function BasemapToggle({
  activeId,
  onChange,
}: {
  activeId: BasemapId;
  onChange: (id: BasemapId) => void;
}) {
  return (
    <div className="bg-card/95 backdrop-blur-sm border border-border rounded-xl shadow-lg overflow-hidden">
      <div className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-card-foreground">
        <Satellite className="w-3.5 h-3.5" />
        Basemap
      </div>
      <div className="px-2 pb-2 flex gap-1">
        {BASEMAP_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            onClick={() => onChange(opt.id)}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors flex-1 justify-center",
              activeId === opt.id
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:bg-accent hover:text-accent-foreground",
            )}
          >
            {opt.icon}
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}

// ── Layer toggle panel ──────────────────────────────────────────────────

type ToggleItem = {
  key: keyof LayerVisibility;
  label: string;
  icon: React.ReactNode;
};

const TOGGLE_ITEMS: ToggleItem[] = [
  { key: "batasDesa", label: "Batas Desa", icon: <Landmark className="w-4 h-4" /> },
  { key: "batasDusun", label: "Batas Dusun", icon: <MapPin className="w-4 h-4" /> },
  { key: "fasilitas", label: "Fasilitas", icon: <Building2 className="w-4 h-4" /> },
  { key: "potensi", label: "Potensi", icon: <TreePine className="w-4 h-4" /> },
];

function LayerControls({
  visibility,
  onChange,
  collapsed,
  onToggleCollapse,
}: {
  visibility: LayerVisibility;
  onChange: (key: keyof LayerVisibility, value: boolean) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
}) {
  return (
    <div className="bg-card/95 backdrop-blur-sm border border-border rounded-xl shadow-lg overflow-hidden">
      <button
        onClick={onToggleCollapse}
        className="flex items-center justify-between w-full px-3 py-2 text-xs font-semibold text-card-foreground hover:bg-accent/50 transition-colors"
      >
        <span className="flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5" />
          Layer
        </span>
        {collapsed ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
      </button>

      {!collapsed && (
        <div className="px-3 pb-3 space-y-1 border-t border-border pt-2">
          {TOGGLE_ITEMS.map(({ key, label, icon }) => (
            <label
              key={key}
              className="flex items-center gap-2.5 cursor-pointer group py-1"
            >
              <div className="relative">
                <input
                  type="checkbox"
                  checked={visibility[key]}
                  onChange={(e) => onChange(key, e.target.checked)}
                  className="peer sr-only"
                />
                <div className="w-8 h-[18px] rounded-full bg-muted peer-checked:bg-primary transition-colors" />
                <div className="absolute top-0.5 left-0.5 w-[14px] h-[14px] rounded-full bg-white shadow-sm transition-transform peer-checked:translate-x-[14px]" />
              </div>
              <span className="text-muted-foreground group-hover:text-foreground transition-colors">
                {icon}
              </span>
              <span className="text-xs text-card-foreground">{label}</span>
            </label>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Main section component ──────────────────────────────────────────────

export function VillageMap() {
  const [visibility, setVisibility] = useState<LayerVisibility>(DEFAULT_VISIBILITY);
  const [basemap, setBasemap] = useState<BasemapId>("streets");
  const [popup, setPopup] = useState<{
    feature: Feature;
    lngLat: [number, number];
  } | null>(null);
  const [controlsCollapsed, setControlsCollapsed] = useState(false);
  const [legendCollapsed, setLegendCollapsed] = useState(true);

  const handleToggle = useCallback((key: keyof LayerVisibility, value: boolean) => {
    setVisibility((prev) => ({ ...prev, [key]: value }));
  }, []);

  const handleFeatureClick = useCallback(
    (feature: Feature, lngLat: [number, number]) => {
      setPopup({ feature, lngLat });
    },
    [],
  );

  const handleClosePopup = useCallback(() => {
    setPopup(null);
  }, []);

  const basemapStyle = useMemo(
    () => BASEMAP_OPTIONS.find((o) => o.id === basemap)?.style,
    [basemap],
  );

  return (
    <section id="peta" className="relative py-16 md:py-24 bg-background">
      <div className="container mx-auto px-4">
        {/* Section header */}
        <div className="text-center mb-10">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-3">
            Peta Interaktif
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Jelajahi wilayah Desa Avolua, lokasi fasilitas publik, dan potensi
            desa melalui peta interaktif.
          </p>
        </div>

        {/* Map + controls wrapper */}
        <div className="relative rounded-2xl overflow-hidden border border-border shadow-lg bg-muted">
          {/* Desktop sidebar controls (absolute, left side) */}
          <div className="hidden md:flex absolute top-3 left-3 z-10 flex-col gap-2 w-48">
            <BasemapToggle activeId={basemap} onChange={setBasemap} />
            <LayerControls
              visibility={visibility}
              onChange={handleToggle}
              collapsed={controlsCollapsed}
              onToggleCollapse={() => setControlsCollapsed((c) => !c)}
            />
            <MapLegend
              collapsed={legendCollapsed}
              onToggle={() => setLegendCollapsed((c) => !c)}
            />
          </div>

          {/* Map */}
          <div className="relative w-full h-[60vh] md:h-[70vh]">
            <Map
              center={[120.050, -0.674]}
              zoom={12}
              minZoom={10}
              maxZoom={18}
              basemapStyle={basemapStyle}
              className="w-full h-full"
            >
              <MapContent
                visibility={visibility}
                onFeatureClick={handleFeatureClick}
              />
            </Map>

            {/* Popup */}
            {popup && (
              <FeaturePopup
                feature={popup.feature}
                lngLat={popup.lngLat}
                onClose={handleClosePopup}
              />
            )}
          </div>

          {/* Mobile bottom controls (scrollable row) */}
          <div className="md:hidden border-t border-border bg-card/95 backdrop-blur-sm">
            <div className="flex items-center gap-2 px-3 py-2 overflow-x-auto scrollbar-none">
              {BASEMAP_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => setBasemap(opt.id)}
                  className={cn(
                    "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap border transition-colors shrink-0",
                    basemap === opt.id
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-muted text-muted-foreground border-border",
                  )}
                >
                  {opt.icon}
                  {opt.label}
                </button>
              ))}
              {TOGGLE_ITEMS.map(({ key, label, icon }) => (
                <button
                  key={key}
                  onClick={() => handleToggle(key, !visibility[key])}
                  className={cn(
                    "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap border transition-colors shrink-0",
                    visibility[key]
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-muted text-muted-foreground border-border",
                  )}
                >
                  {icon}
                  {label}
                </button>
              ))}
              <button
                onClick={() => setLegendCollapsed((c) => !c)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium border border-border bg-muted text-muted-foreground shrink-0"
              >
                <Info className="w-3.5 h-3.5" />
                Legenda
              </button>
            </div>

            {/* Mobile legend dropdown */}
            {!legendCollapsed && (
              <div className="px-3 pb-3">
                <MapLegend collapsed={false} onToggle={() => setLegendCollapsed(true)} />
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
