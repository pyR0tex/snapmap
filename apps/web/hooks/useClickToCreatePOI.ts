'use client';

import { useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabase';

type Coords = { lat: number; lng: number };

export function useClickToCreatePOI(
  map: google.maps.Map | null,
  refreshAround: (c: Coords) => Promise<any>
) {
  const pendingMarkerRef = useRef<any>(null);
  const createInfoRef = useRef<google.maps.InfoWindow | null>(null);
  const pendingPosRef = useRef<Coords | null>(null);

  const makeMarker = (google: any, opts: { map: any; position: any; title?: string }) => {
    const Adv = (google.maps as any).marker?.AdvancedMarkerElement;
    return Adv
      ? new Adv({ map: opts.map, position: opts.position, title: opts.title })
      : new google.maps.Marker({ map: opts.map, position: opts.position, title: opts.title });
  };
  const setMarkerPosition = (marker: any, pos: Coords) =>
    'position' in marker ? (marker.position = pos) : marker.setPosition(pos);
  const attachMarkerToMap = (marker: any, m: google.maps.Map | null) =>
    'map' in marker ? (marker.map = m) : marker.setMap(m);

  useEffect(() => {
    if (!map) return;
    const google = (window as any).google;
    if (!google) return;

    if (!createInfoRef.current) createInfoRef.current = new google.maps.InfoWindow();

    const clickListener = map.addListener('click', (e: google.maps.MapMouseEvent) => {
      const ll = e.latLng?.toJSON();
      if (!ll) return;
      pendingPosRef.current = ll;

      if (!pendingMarkerRef.current) {
        pendingMarkerRef.current = makeMarker(google, { map, position: ll, title: 'New POI' });
      } else {
        setMarkerPosition(pendingMarkerRef.current, ll);
        attachMarkerToMap(pendingMarkerRef.current, map);
      }
      openCreateFormAtMarker(map);
    });

    return () => {
      google.maps.event.removeListener(clickListener);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map]);

  function openCreateFormAtMarker(m: google.maps.Map) {
    const google = (window as any).google;
    if (!pendingMarkerRef.current || !createInfoRef.current || !pendingPosRef.current) return;

    const wrap = document.createElement('div');
    wrap.innerHTML = `
      <style>
        .poi-card{font-family:system-ui,-apple-system,Segoe UI,Roboto,Inter,Arial,sans-serif;
          color:#111;background:#fff;border:1px solid rgba(0,0,0,.12);border-radius:14px;overflow:hidden;
          box-shadow:0 16px 32px rgba(0,0,0,.18);}
        .poi-hd{display:flex;align-items:center;justify-content:space-between;padding:10px 14px;
          background:#111;color:#fff}
        .poi-title{font-weight:700;font-size:14px;letter-spacing:.2px}
        .poi-sub{font-size:11px;opacity:.8}
        .poi-close{border:none;background:transparent;color:#fff;opacity:.85;padding:6px 8px;border-radius:8px;cursor:pointer}
        .poi-close:hover{opacity:1;background:rgba(255,255,255,.08)}
        .poi-bd{padding:12px 14px;background:linear-gradient(180deg,#fff, #fafafa)}
        .poi-lab{display:block;margin-bottom:10px}
        .poi-lab span{display:block;font-size:12px;color:#374151}
        .poi-input,.poi-ta{margin-top:6px;width:100%;font-size:14px;padding:10px 12px;border-radius:12px;
          border:1px solid #d1d5db;background:#fff;outline:none;transition:box-shadow .15s,border-color .15s}
        .poi-input:focus,.poi-ta:focus{border-color:#111;box-shadow:0 0 0 3px rgba(17,17,17,.12)}
        .poi-ta{resize:vertical;min-height:72px}
        .poi-err{display:none;color:#dc2626;font-size:12px;margin-top:8px}
        .poi-ft{display:flex;gap:10px;justify-content:flex-end;padding:10px 14px;border-top:1px solid rgba(0,0,0,.06);background:#fff}
        .poi-btn{cursor:pointer;font-size:14px;border-radius:12px;padding:9px 14px;transition:transform .05s,opacity .15s}
        .poi-btn:active{transform:scale(.98)}
        .poi-cancel{border:1px solid #e5e7eb;background:#fff}
        .poi-cancel:hover{background:#f6f6f6}
        .poi-save{border:1px solid #111;background:#111;color:#fff}
        .poi-save:hover{filter:brightness(1.05)}
      </style>
      <div class="poi-card">
        <div class="poi-hd">
          <div>
            <div class="poi-title">Create POI</div>
            <div class="poi-sub">${pendingPosRef.current!.lat.toFixed(6)}, ${pendingPosRef.current!.lng.toFixed(6)}</div>
          </div>
          <button class="poi-close" title="Close" data-action="cancel">✕</button>
        </div>
        <div class="poi-bd">
          <label class="poi-lab">
            <span>Title <span style="color:#dc2626">*</span></span>
            <input class="poi-input" data-ref="title" placeholder="Required" maxlength="120" />
          </label>
          <label class="poi-lab">
            <span>Description</span>
            <textarea class="poi-ta" data-ref="desc" placeholder="Optional details…" rows="3" maxlength="600"></textarea>
          </label>
          <div class="poi-err" data-ref="error"></div>
        </div>
        <div class="poi-ft">
          <button class="poi-btn poi-cancel" data-action="cancel">Cancel</button>
          <button class="poi-btn poi-save" data-action="save">Save</button>
        </div>
      </div>
    `;

    const titleEl = wrap.querySelector<HTMLInputElement>('[data-ref="title"]')!;
    const descEl = wrap.querySelector<HTMLTextAreaElement>('[data-ref="desc"]')!;
    const errEl  = wrap.querySelector<HTMLDivElement>('[data-ref="error"]')!;
    const saveBtn = wrap.querySelector<HTMLButtonElement>('[data-action="save"]')!;
    const cancelBtns = wrap.querySelectorAll<HTMLButtonElement>('[data-action="cancel"]');

    let saving = false;
    const showError = (msg: string) => {
      errEl.textContent = msg;
      errEl.style.display = 'block';
    };
    const clearError = () => { errEl.textContent = ''; errEl.style.display = 'none'; };

    const closeForm = () => {
      createInfoRef.current?.close();
      if (pendingMarkerRef.current) {
        attachMarkerToMap(pendingMarkerRef.current, null);
        pendingMarkerRef.current = null;
      }
      pendingPosRef.current = null;
    };

    cancelBtns.forEach((b) => b.addEventListener('click', closeForm));

    // Keyboard: Esc to cancel, Cmd/Ctrl+Enter to save
    wrap.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.preventDefault(); closeForm(); }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'enter') { e.preventDefault(); saveBtn.click(); }
    });

    saveBtn.addEventListener('click', async () => {
      if (saving) return;
      const title = (titleEl.value || '').trim();
      const desc  = (descEl.value || '').trim();
      if (!title) {
        showError('Title is required');
        titleEl.focus();
        return;
      }
      clearError();
      saving = true;
      saveBtn.textContent = 'Saving…';
      saveBtn.style.opacity = '0.75';

      const pos = pendingPosRef.current!;
      const { error } = await supabase.rpc('create_poi', {
        _title: title,
        _lat: pos.lat,
        _lng: pos.lng,
        _description: desc || null,
        _category_id: 1,
      });

      saving = false;
      saveBtn.textContent = 'Save';
      saveBtn.style.opacity = '1';

      if (error) {
        showError(error.message || 'Failed to create POI (are you signed in?)');
        return;
      }

      closeForm();
      await refreshAround({ lat: pos.lat, lng: pos.lng });
    });

    createInfoRef.current.setContent(wrap);
    createInfoRef.current.open({ anchor: pendingMarkerRef.current, map: m });
  }
}
