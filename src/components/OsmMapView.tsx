import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { getPlaceName, getProvinceLabel } from '../data/masterData';
import { isCafePlace } from '../utils/aiPlanner';
import type { LanguageCode, PlaceItem, ProvinceItem } from '../types/kroute';

export interface OsmMapViewProps {
  mode: 'detail' | 'route' | 'overview' | 'region';
  lang: LanguageCode;
  place?: PlaceItem;
  stops?: PlaceItem[];
  provinces?: ProvinceItem[];
  places?: PlaceItem[];
  selectedId?: string;
  onSelectRegion?: (id: string) => void;
  onSelectPlace?: (id: string) => void;
  className?: string;
  testId?: string;
}

const OSM_TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const OSM_ATTRIBUTION = '&copy; OpenStreetMap contributors';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getMarkerCount(props: OsmMapViewProps): number {
  if (props.mode === 'detail') return props.place ? 1 : 0;
  if (props.mode === 'route') return props.stops?.length ?? 0;
  if (props.mode === 'overview') return props.provinces?.length ?? 0;
  return props.places?.length ?? 0;
}

export function OsmMapView({
  mode,
  lang,
  place,
  stops = [],
  provinces = [],
  places = [],
  selectedId,
  onSelectRegion,
  onSelectPlace,
  className = '',
  testId,
}: OsmMapViewProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const fitSignatureRef = useRef<string>('');

  const onSelectRegionRef = useRef(onSelectRegion);
  onSelectRegionRef.current = onSelectRegion;
  const onSelectPlaceRef = useRef(onSelectPlace);
  onSelectPlaceRef.current = onSelectPlace;

  // Initialize Leaflet map instance once per mount / mode
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;

    const map = L.map(el, {
      zoomControl: false,
      scrollWheelZoom: mode !== 'detail',
      attributionControl: true,
    });

    L.control.zoom({ position: 'topright' }).addTo(map);

    L.tileLayer(OSM_TILE_URL, {
      attribution: OSM_ATTRIBUTION,
      maxZoom: 19,
      referrerPolicy: 'strict-origin-when-cross-origin',
    }).addTo(map);

    const layerGroup = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = layerGroup;
    fitSignatureRef.current = '';

    const invalidate = () => {
      map.invalidateSize({ pan: false });
    };

    const t1 = window.setTimeout(invalidate, 150);
    const t2 = window.setTimeout(invalidate, 360);

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => {
        invalidate();
      });
      observer.observe(el);
    }

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      observer?.disconnect();
      fitSignatureRef.current = '';
      layerGroupRef.current = null;
      mapRef.current = null;
      map.remove();
    };
  }, [mode]);

  // Populate markers, polylines, and bounds when data/selection/lang changes
  useEffect(() => {
    const map = mapRef.current;
    const layerGroup = layerGroupRef.current;
    if (!map || !layerGroup) return;

    layerGroup.clearLayers();

    if (mode === 'detail' && place) {
      const title = escapeHtml(getPlaceName(place, lang));
      const icon = L.divIcon({
        className: 'osm-div-icon',
        html: `<div class="osm-pin-marker is-selected" title="${title}"><span class="osm-pin-dot"></span></div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      });

      const marker = L.marker([place.lat, place.lng], { icon });
      marker.bindTooltip(title, {
        direction: 'top',
        offset: [0, -10],
        className: 'osm-pin-tooltip',
      });
      marker.addTo(layerGroup);

      const sig = `detail:${place.id}`;
      if (fitSignatureRef.current !== sig) {
        fitSignatureRef.current = sig;
        map.fitBounds(L.latLngBounds([place.lat, place.lng], [place.lat, place.lng]), { padding: [96, 112], maxZoom: 14, animate: false });
      }
      return;
    }

    if (mode === 'route') {
      const validStops = stops.filter(
        (s) => Number.isFinite(s.lat) && Number.isFinite(s.lng) && (s.lat !== 0 || s.lng !== 0)
      );
      if (validStops.length === 0) {
        map.setView([55.7558, 37.6173], 4, { animate: false });
        return;
      }

      const latLngs: L.LatLngExpression[] = validStops.map((s) => [s.lat, s.lng]);
      if (latLngs.length >= 2) {
        L.polyline(latLngs, {
          color: '#1D4ED8',
          weight: 3.5,
          opacity: 0.85,
          lineJoin: 'round',
        }).addTo(layerGroup);
      }

      validStops.forEach((stop, index) => {
        const label = escapeHtml(getPlaceName(stop, lang));
        const icon = L.divIcon({
          className: 'osm-div-icon',
          html: `<div class="osm-route-pin" title="${label}"><span>${index + 1}</span></div>`,
          iconSize: [26, 26],
          iconAnchor: [13, 13],
        });
        const marker = L.marker([stop.lat, stop.lng], { icon });
        marker.bindTooltip(`${index + 1}. ${label}`, {
          direction: 'top',
          offset: [0, -12],
          className: 'osm-pin-tooltip',
        });
        marker.on('click', () => {
          onSelectPlaceRef.current?.(stop.id);
        });
        marker.addTo(layerGroup);
      });

      const sig = `route:${validStops.map((s) => s.id).join(',')}`;
      if (fitSignatureRef.current !== sig) {
        fitSignatureRef.current = sig;
        if (latLngs.length === 1) {
          map.fitBounds(L.latLngBounds(latLngs[0], latLngs[0]), { padding: [96, 112], maxZoom: 13, animate: false });
        } else {
          const bounds = L.latLngBounds(latLngs);
          map.fitBounds(bounds, { padding: [96, 104], maxZoom: 14, animate: false });
        }
      }
      return;
    }

    if (mode === 'overview') {
      const validProvinces = provinces.filter(
        (p) => Number.isFinite(p.pinLat) && Number.isFinite(p.pinLng) && (p.pinLat !== 0 || p.pinLng !== 0)
      );
      if (validProvinces.length === 0) {
        map.setView([58, 82], 3, { animate: false });
        return;
      }

      const shortOverviewLabel = (prov: ProvinceItem): string => {
        if (prov.id === 'RU_IRKUTSK') {
          const shortMap: Record<LanguageCode, string> = {
            ko: '이르쿠츠크·바이칼',
            en: 'Irkutsk · Baikal',
            ja: 'イルクーツク',
            es: 'Irkutsk · Baikal',
            zh: '伊尔库茨克·贝加尔',
            ru: 'Иркутск · Байкал',
          };
          return shortMap[lang] ?? getProvinceLabel(prov, lang);
        }
        return getProvinceLabel(prov, lang);
      };

      const overviewAnchorClass = (provId: string): string => {
        if (provId === 'RU_SPB') return 'is-pos-nw';
        if (provId === 'RU_MOSCOW') return 'is-pos-sw';
        if (provId === 'RU_IRKUTSK') return 'is-pos-se';
        if (provId === 'RU_VLADIVOSTOK') return 'is-pos-ne';
        return '';
      };

      const latLngs: L.LatLngExpression[] = [];
      validProvinces.forEach((prov) => {
        latLngs.push([prov.pinLat, prov.pinLng]);
        const isSelected = prov.id === selectedId;
        const label = escapeHtml(shortOverviewLabel(prov));
        const posClass = overviewAnchorClass(prov.id);
        const icon = L.divIcon({
          className: 'osm-div-icon',
          html: `<div class="osm-region-chip ${posClass} ${isSelected ? 'is-selected' : ''}"><span class="osm-region-dot"></span><span class="osm-region-label">${label}</span></div>`,
          iconSize: [0, 0],
          iconAnchor: [0, 0],
        });

        const marker = L.marker([prov.pinLat, prov.pinLng], {
          icon,
          zIndexOffset: isSelected ? 400 : 100,
        });
        marker.on('click', () => {
          onSelectRegionRef.current?.(prov.id);
        });
        marker.addTo(layerGroup);
      });

      const sig = `overview:${validProvinces.map((p) => p.id).join(',')}`;
      if (fitSignatureRef.current !== sig) {
        fitSignatureRef.current = sig;
        if (latLngs.length === 1) {
          map.fitBounds(L.latLngBounds(latLngs[0], latLngs[0]), { padding: [112, 128], maxZoom: 7, animate: false });
        } else {
          const bounds = L.latLngBounds(latLngs);
          map.fitBounds(bounds, { padding: [112, 128], maxZoom: 3, animate: false });
        }
      }
      return;
    }

    // mode === 'region'
    const validPlaces = places.filter(
      (p) => Number.isFinite(p.lat) && Number.isFinite(p.lng) && (p.lat !== 0 || p.lng !== 0)
    );
    if (validPlaces.length === 0) {
      map.setView([55.7558, 37.6173], 10, { animate: false });
      return;
    }

    const latLngs: L.LatLngExpression[] = [];
    validPlaces.forEach((item) => {
      latLngs.push([item.lat, item.lng]);
      const isSelected = item.id === selectedId;
      const isCulinary = isCafePlace(item);
      const label = escapeHtml(getPlaceName(item, lang));
      const kindClass = isCulinary ? 'is-culinary' : 'is-landmark';
      const icon = L.divIcon({
        className: 'osm-div-icon',
        html: `<div class="osm-pin-marker ${kindClass} ${isSelected ? 'is-selected' : ''}" title="${label}"><span class="osm-pin-dot"></span></div>`,
        iconSize: isSelected ? [24, 24] : [18, 18],
        iconAnchor: isSelected ? [12, 12] : [9, 9],
      });

      const marker = L.marker([item.lat, item.lng], {
        icon,
        zIndexOffset: isSelected ? 500 : 50,
      });
      marker.bindTooltip(label, {
        direction: 'top',
        offset: [0, isSelected ? -12 : -9],
        className: 'osm-pin-tooltip',
      });
      marker.on('click', () => {
        onSelectPlaceRef.current?.(item.id);
      });
      marker.addTo(layerGroup);
    });

    const sig = `region:${validPlaces.map((p) => p.id).join(',')}`;
    if (fitSignatureRef.current !== sig) {
      fitSignatureRef.current = sig;
      if (latLngs.length === 1) {
        map.fitBounds(L.latLngBounds(latLngs[0], latLngs[0]), { padding: [96, 112], maxZoom: 13, animate: false });
      } else {
        const bounds = L.latLngBounds(latLngs);
        map.fitBounds(bounds, { padding: [88, 96], maxZoom: 13, animate: false });
      }
    }
  }, [mode, lang, place, stops, provinces, places, selectedId]);

  return (
    <div
      ref={containerRef}
      data-testid={testId}
      data-osm-mode={mode}
      data-marker-count={getMarkerCount({ mode, lang, place, stops, provinces, places })}
      className={`osm-map-container relative overflow-hidden rounded-[16px] ${className}`}
    />
  );
}
