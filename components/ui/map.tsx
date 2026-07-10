"use client";

import MapLibreGL from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import {
  createContext,
  forwardRef,
  useContext,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { cn } from "@/lib/utils";

const defaultStyles = {
  dark: "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json",
  light: "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json",
};

type Theme = "light" | "dark";

function getDocumentTheme(): Theme | null {
  if (typeof document === "undefined") return null;
  if (document.documentElement.classList.contains("dark")) return "dark";
  if (document.documentElement.classList.contains("light")) return "light";
  return null;
}

function getSystemTheme(): Theme {
  if (typeof window === "undefined") return "light";

  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function useResolvedTheme(themeProp?: Theme): Theme {
  const [detectedTheme, setDetectedTheme] = useState<Theme>(
    () => getDocumentTheme() ?? getSystemTheme(),
  );

  useEffect(() => {
    if (themeProp) return;

    const observer = new MutationObserver(() => {
      const docTheme = getDocumentTheme();
      if (docTheme) setDetectedTheme(docTheme);
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleSystemChange = (event: MediaQueryListEvent) => {
      if (!getDocumentTheme()) {
        setDetectedTheme(event.matches ? "dark" : "light");
      }
    };

    mediaQuery.addEventListener("change", handleSystemChange);

    return () => {
      observer.disconnect();
      mediaQuery.removeEventListener("change", handleSystemChange);
    };
  }, [themeProp]);

  return themeProp ?? detectedTheme;
}

type MapContextValue = {
  map: MapLibreGL.Map | null;
  isLoaded: boolean;
};

const MapContext = createContext<MapContextValue | null>(null);

function useMap() {
  const context = useContext(MapContext);

  if (!context) {
    throw new Error("useMap must be used within a Map component");
  }

  return context;
}

type MapViewport = {
  center: [number, number];
  zoom: number;
  bearing: number;
  pitch: number;
};

type MapStyleOption = string | MapLibreGL.StyleSpecification;
type MapRef = MapLibreGL.Map;

type MapProps = {
  children?: ReactNode;
  className?: string;
  theme?: Theme;
  mapStyles?: {
    light: MapStyleOption;
    dark: MapStyleOption;
  };
  viewport?: Partial<MapViewport>;
  onViewportChange?: (viewport: MapViewport) => void;
  loading?: boolean;
  basemapStyle?: MapStyleOption;
} & Omit<MapLibreGL.MapOptions, "container" | "style">;

function DefaultLoader() {
  return (
    <div className="absolute inset-0 z-10 flex items-center justify-center bg-background/80 backdrop-blur-sm">
      <div className="flex items-center gap-2 rounded-md bg-card px-3 py-2 text-sm text-card-foreground shadow">
        <div className="size-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        Loading map...
      </div>
    </div>
  );
}

function getViewport(map: MapLibreGL.Map): MapViewport {
  const center = map.getCenter();

  return {
    center: [center.lng, center.lat],
    zoom: map.getZoom(),
    bearing: map.getBearing(),
    pitch: map.getPitch(),
  };
}

function resolveStyle({
  basemapStyle,
  mapStyles,
  theme,
}: {
  basemapStyle?: MapStyleOption;
  mapStyles: { light: MapStyleOption; dark: MapStyleOption };
  theme: Theme;
}) {
  return basemapStyle ?? mapStyles[theme];
}

const Map = forwardRef<MapRef, MapProps>(function Map(
  {
    children,
    className,
    theme: themeProp,
    mapStyles: customMapStyles,
    viewport,
    onViewportChange,
    loading = false,
    basemapStyle,
    center,
    zoom,
    bearing,
    pitch,
    ...options
  },
  ref,
) {
  const containerRef = useRef<HTMLDivElement>(null);
  const onViewportChangeRef = useRef(onViewportChange);
  const initialConfigRef = useRef({
    bearing,
    center,
    options,
    pitch,
    viewport,
    zoom,
  });
  const activeStyleRef = useRef<MapStyleOption | null>(null);
  const [mapInstance, setMapInstance] = useState<MapLibreGL.Map | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isStyleLoaded, setIsStyleLoaded] = useState(false);
  const resolvedTheme = useResolvedTheme(themeProp);

  const mapStyles = useMemo(
    () => customMapStyles ?? defaultStyles,
    [customMapStyles],
  );

  const currentStyle = useMemo(
    () =>
      resolveStyle({
        basemapStyle,
        mapStyles,
        theme: resolvedTheme,
      }),
    [basemapStyle, mapStyles, resolvedTheme],
  );

  useEffect(() => {
    onViewportChangeRef.current = onViewportChange;
  }, [onViewportChange]);

  useImperativeHandle(ref, () => mapInstance as MapRef, [mapInstance]);

  useEffect(() => {
    if (!containerRef.current || mapInstance) return;
    const initialConfig = initialConfigRef.current;
    activeStyleRef.current = currentStyle;

    const map = new MapLibreGL.Map({
      container: containerRef.current,
      style: currentStyle,
      center: initialConfig.viewport?.center ?? initialConfig.center ?? [0, 0],
      zoom: initialConfig.viewport?.zoom ?? initialConfig.zoom ?? 0,
      bearing: initialConfig.viewport?.bearing ?? initialConfig.bearing ?? 0,
      pitch: initialConfig.viewport?.pitch ?? initialConfig.pitch ?? 0,
      ...initialConfig.options,
    });

    const handleLoad = () => {
      setIsLoaded(true);
      setIsStyleLoaded(map.isStyleLoaded() === true);
      onViewportChangeRef.current?.(getViewport(map));
    };

    const handleStyleLoad = () => {
      setIsStyleLoaded(true);
    };

    const handleMoveEnd = () => {
      onViewportChangeRef.current?.(getViewport(map));
    };

    map.on("load", handleLoad);
    map.on("style.load", handleStyleLoad);
    map.on("moveend", handleMoveEnd);

    setMapInstance(map);

    return () => {
      map.off("load", handleLoad);
      map.off("style.load", handleStyleLoad);
      map.off("moveend", handleMoveEnd);
      map.remove();
      setMapInstance(null);
      setIsLoaded(false);
      setIsStyleLoaded(false);
    };
    // MapLibre owns its DOM container after construction; prop updates below are handled separately.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!mapInstance) return;
    if (activeStyleRef.current === currentStyle) return;

    setIsStyleLoaded(false);
    activeStyleRef.current = currentStyle;
    mapInstance.setStyle(currentStyle, { diff: true });
  }, [currentStyle, mapInstance]);

  useEffect(() => {
    if (!mapInstance || !viewport) return;

    mapInstance.jumpTo({
      center: viewport.center,
      zoom: viewport.zoom,
      bearing: viewport.bearing,
      pitch: viewport.pitch,
    });
  }, [mapInstance, viewport]);

  const contextValue = useMemo(
    () => ({
      map: mapInstance,
      isLoaded: isLoaded && isStyleLoaded,
    }),
    [isLoaded, isStyleLoaded, mapInstance],
  );

  return (
    <MapContext.Provider value={contextValue}>
      <div
        ref={containerRef}
        className={cn("relative h-full w-full", className)}
      >
        {(!isLoaded || loading) && <DefaultLoader />}
        {mapInstance && children}
      </div>
    </MapContext.Provider>
  );
});

export { Map, useMap };
