// apps/web/hooks/usePOIMarkers.ts
'use client';

import { useEffect, useRef } from 'react';
import type { POI } from '@/components/poi/POISidebarList';

type LatLng = { lat: number; lng: number };

const GREEN_DOT = 'http://maps.google.com/mapfiles/ms/icons/green-dot.png';

function getLatLng(p: POI): LatLng | null {
  if (typeof p.lat === 'number' && typeof p.lng === 'number') return { lat: p.lat, lng: p.lng };
  const w = p.coordinates;
  if (typeof w === 'string') {
    const m = /POINT\(\s*([-\d.]+)\s+([-\d.]+)\s*\)/.exec(w);
    if (m) {
      const lng = Number(m[1]); const lat = Number(m[2]);
      if (!Number.isNaN(lat) && !Number.isNaN(lng)) return { lat, lng };
    }
  }
  return null;
}

function buildInfoNode(p: POI, ll: LatLng) {
  const wrap = document.createElement('div');
  wrap.innerHTML = `
    <style>
      .poi-card{font-family:system-ui,-apple-system,Segoe UI,Roboto,Inter,Arial,sans-serif;
        color:#111;background:transparent;border:none;border-radius:14px;overflow:hidden;box-shadow:none;}
      .poi-hd{display:flex;align-items:center;justify-content:space-between;padding:8px 12px;background:#111;color:#fff}
      .poi-title{font-weight:700;font-size:13px}
      .poi-sub{font-size:11px;opacity:.85}
      .poi-bd{padding:10px 12px;background:transparent}
      .poi-ft{display:flex;gap:8px;justify-content:flex-end;padding:8px 12px;background:transparent}
      .btn{cursor:pointer;font-size:12px;border-radius:10px;padding:7px 10px}
      .btn-primary{border:1px solid #111;background:#111;color:#fff}
      .btn-ghost{border:1px solid #e5e7eb;background:#fff;color:#111}
      .btn-primary:hover{filter:brightness(1.05)}
      .btn-ghost:hover{background:#f6f6f6}
    </style>
    <div class="poi-card">
      <div class="poi-hd">
        <div>
          <div class="poi-title">${p.title ?? p.name ?? `POI #${p.id}`}</div>
          ${p.description ? `<div class="poi-sub">${p.description}</div>` : ''}
        </div>
      </div>
      <div class="poi-bd">
        <div style="font-size:12px;line-height:1.35;color:#111">
          ${ll.lat.toFixed(6)}, ${ll.lng.toFixed(6)}
        </div>
      </div>
      <div class="poi-ft">
        <button class="btn btn-ghost" data-action="close">Close</button>
        <button class="btn btn-primary" data-action="center">Center here</button>
      </div>
    </div>
  `;
  return { wrap };
}

export function usePOIMarkers(map: google.maps.Map | null, pois: POI[] = []) {
  const markersById = useRef<Map<string, google.maps.marker.AdvancedMarkerElement>>(new Map());
  const latestById  = useRef<Map<string, POI>>(new Map());
  const iwRef       = useRef<google.maps.InfoWindow | null>(null);

  // Reusable InfoWindow
  useEffect(() => {
    if (!map) return;
    if (!iwRef.current) iwRef.current = new google.maps.InfoWindow();
  }, [map]);

  // Sync markers from POIs
  useEffect(() => {
    if (!map) return;
    const g = (window as any).google;
    if (!g) return;

    const seen = new Set<string>();

    for (const p of pois) {
      const id = String(p.id);
      const ll = getLatLng(p);
      if (!ll) continue;

      latestById.current.set(id, p);
      seen.add(id);

      let existing = markersById.current.get(id);
      if (!existing) {
        // Create custom marker content
        const markerContent = document.createElement('div');
        markerContent.innerHTML = `
          <div style="
            width: 12px; 
            height: 12px; 
            border: 2px solid #fff; 
            border-radius: 50%; 
            background: #22c55e;
            box-shadow: 0 2px 4px rgba(0,0,0,0.3);
            cursor: pointer;
          "></div>
        `;
        
        const marker = new g.maps.marker.AdvancedMarkerElement({
          map,
          position: ll,
          content: markerContent,
          title: p.title ?? p.name ?? `POI #${id}`,
        });

        markerContent.addEventListener('click', () => {
          if (!iwRef.current) return;
          const { wrap } = buildInfoNode(p, ll);
          wrap.querySelector('[data-action="close"]')?.addEventListener('click', () => iwRef.current?.close());
          wrap.querySelector('[data-action="center"]')?.addEventListener('click', () => {
            map.panTo(ll);
            if ((map.getZoom() ?? 0) < 16) map.setZoom(16);
          });
          iwRef.current.setContent(wrap);
          iwRef.current.open({ map, anchor: marker });
        });

        markersById.current.set(id, marker);
      } else {
        existing.position = ll;
        // Note: AdvancedMarkerElement doesn't have setTitle method
      }
    }

    // Remove stale markers
    for (const [id, m] of markersById.current) {
      if (!seen.has(id)) {
        m.map = null;
        markersById.current.delete(id);
        latestById.current.delete(id);
      }
    }
  }, [map, pois]);

  // Programmatic open from sidebar (open-poi-card)
  useEffect(() => {
    if (!map) return;

    const onOpen = (e: Event) => {
      if (!iwRef.current) return;
      const detail = (e as CustomEvent<{ id?: string }>).detail || {};
      const id = detail.id && String(detail.id);
      if (!id) return;

      const p = latestById.current.get(id);
      const m = markersById.current.get(id);
      if (!p || !m) return;

      const ll = getLatLng(p);
      if (!ll) return;

      const { wrap } = buildInfoNode(p, ll);
      wrap.querySelector('[data-action="close"]')?.addEventListener('click', () => iwRef.current?.close());
      wrap.querySelector('[data-action="center"]')?.addEventListener('click', () => {
        map.panTo(ll);
        if ((map.getZoom() ?? 0) < 16) map.setZoom(16);
      });

      iwRef.current.setContent(wrap);
      iwRef.current.open({ map, anchor: m });
    };

    window.addEventListener('open-poi-card', onOpen as EventListener);
    return () => window.removeEventListener('open-poi-card', onOpen as EventListener);
  }, [map]);
}
