// apps/web/hooks/useClickToCreatePOI.ts
'use client';

import { useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';

type Coords = { lat: number; lng: number };

export function useClickToCreatePOI(
  map: google.maps.Map | null,
  refreshAround: (c: Coords) => Promise<any>
) {
  const router = useRouter();

  const pendingMarkerRef = useRef<any>(null);
  const createInfoRef   = useRef<google.maps.InfoWindow | null>(null); // full form
  const promptInfoRef   = useRef<google.maps.InfoWindow | null>(null); // small prompt
  const pendingPosRef   = useRef<Coords | null>(null);

  // --- Styling shared by both the mini prompt & full form (high contrast) ---
  const baseCardStyles = `
  <style>
    .poi-card{font-family:system-ui,-apple-system,Segoe UI,Roboto,Inter,Arial,sans-serif;
      color:#111;background:transparent;border:none;border-radius:14px;overflow:hidden;box-shadow:none;}
    .poi-hd{display:flex;align-items:center;justify-content:space-between;padding:10px 14px;
      background:#111;color:#fff}
    .poi-title{font-weight:700;font-size:14px;letter-spacing:.2px}
    .poi-sub{font-size:11px;opacity:.85}
    .poi-close{border:none;background:transparent;color:#fff;opacity:.85;padding:6px 8px;border-radius:8px;cursor:pointer}
    .poi-close:hover{opacity:1;background:rgba(255,255,255,.08)}
    .poi-bd{padding:12px 14px;background:transparent}
    .poi-err{display:none;color:#dc2626;font-size:12px;margin-top:8px}
    .poi-ft{display:flex;gap:10px;justify-content:flex-end;padding:10px 14px;border-top:none;background:transparent}
    .poi-btn{cursor:pointer;font-size:14px;border-radius:12px;padding:9px 14px;transition:transform .05s,opacity .15s}
    .poi-btn:active{transform:scale(.98)}
    .poi-cancel{border:1px solid #e5e7eb;background:#fff;color:#111}
    .poi-cancel:hover{background:#f6f6f6}
    .poi-primary{border:1px solid #111;background:#111;color:#fff}
    .poi-primary:hover{filter:brightness(1.05)}
    .poi-input,.poi-ta{margin-top:6px;width:100%;font-size:14px;padding:10px 12px;border-radius:12px;
      border:1px solid #d1d5db;background:#fff;color:#111;outline:none;transition:box-shadow .15s,border-color .15s}
    .poi-input:focus,.poi-ta:focus{border-color:#111;box-shadow:0 0 0 3px rgba(17,17,17,.12)}
    .poi-lab{display:block;margin-bottom:10px}
    .poi-lab span{display:block;font-size:12px;color:#374151}
    .poi-ta{resize:vertical;min-height:72px}
  </style>
`;


  // --- GREEN choosing marker (matches POI markers) ---
  const makeMarker = (google: any, opts: { map: any; position: any; title?: string }) => {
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
    
    return new google.maps.marker.AdvancedMarkerElement({
      map: opts.map,
      position: opts.position,
      content: markerContent,
      title: opts.title,
    });
  };

const setMarkerPosition = (marker: any, pos: Coords) => {
  // AdvancedMarkerElement uses .position property
  marker.position = pos;
};
const attachMarkerToMap = (marker: any, m: google.maps.Map | null) => {
  // AdvancedMarkerElement uses .map property
  marker.map = m;
};

const removePendingMarker = () => {
  if (pendingMarkerRef.current) {
    // Detach regardless of marker type
    if (typeof pendingMarkerRef.current.setMap === 'function') {
      pendingMarkerRef.current.setMap(null);
    } else {
      (pendingMarkerRef.current as any).map = null;
    }
    pendingMarkerRef.current = null;
  }
  pendingPosRef.current = null;
};

  useEffect(() => {
    if (!map) return;
    const google = (window as any).google;
    if (!google) return;

    if (!createInfoRef.current) createInfoRef.current = new google.maps.InfoWindow();
    if (!promptInfoRef.current) promptInfoRef.current = new google.maps.InfoWindow();

    const handleMapClick = (e: google.maps.MapMouseEvent) => {
      const ll = e.latLng?.toJSON();
      if (!ll) return;
      pendingPosRef.current = ll;

      if (!pendingMarkerRef.current) {
        pendingMarkerRef.current = makeMarker(google, { map, position: ll, title: 'New POI' });
      } else {
        setMarkerPosition(pendingMarkerRef.current, ll);
        attachMarkerToMap(pendingMarkerRef.current, map);
      }

      openSmallPromptAtMarker(map);
    };

    const clickL = map.addListener('click', handleMapClick);
    const dragL  = map.addListener('dragstart', () => {
      promptInfoRef.current?.close();
      createInfoRef.current?.close();
    });
    const zoomL  = map.addListener('zoom_changed', () => {
      promptInfoRef.current?.close();
      createInfoRef.current?.close();
    });

    return () => {
      google.maps.event.removeListener(clickL);
      google.maps.event.removeListener(dragL);
      google.maps.event.removeListener(zoomL);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map]);

  async function openSmallPromptAtMarker(m: google.maps.Map) {
    const google = (window as any).google;
    if (!pendingMarkerRef.current || !promptInfoRef.current || !pendingPosRef.current) return;

    const { data } = await supabase.auth.getUser();
    const isAuthed = !!data?.user;

    // Use same aesthetic as the full form
    const pos = pendingPosRef.current!;
    const wrap = document.createElement('div');
    wrap.innerHTML = `
      ${baseCardStyles}
      <div class="poi-card">
        <div class="poi-hd">
          <div>
            <div class="poi-title">${isAuthed ? 'Create POI?' : 'Sign in required'}</div>
            <div class="poi-sub">${pos.lat.toFixed(6)}, ${pos.lng.toFixed(6)}</div>
          </div>
          <button class="poi-close" title="Close" data-action="close">✕</button>
        </div>
        <div class="poi-bd">
          <div style="font-size:13px;line-height:1.35;color:#111">
            ${isAuthed
              ? 'Would you like to create a POI at this location?'
              : 'You must be signed in to create a POI.'}
          </div>
        </div>
        <div class="poi-ft">
          ${isAuthed
            ? `
              <button class="poi-btn poi-cancel" data-action="cancel">Cancel</button>
              <button class="poi-btn poi-primary" data-action="create">Create</button>
            `
            : `
              <button class="poi-btn poi-cancel" data-action="cancel">Close</button>
              <button class="poi-btn poi-primary" data-action="signin">Sign in</button>
            `
          }
        </div>
      </div>
    `;

    const closeAll = () => promptInfoRef.current?.close();

    wrap.querySelector('[data-action="close"]')?.addEventListener('click', () => {
      promptInfoRef.current?.close();
      removePendingMarker();
    });

    wrap.querySelector('[data-action="cancel"]')?.addEventListener('click', () => {
      promptInfoRef.current?.close();
      removePendingMarker();
    });

    wrap.querySelector('[data-action="create"]')?.addEventListener('click', () => {
      closeAll();
      openCreateFormAtMarker(m); // opens the full form with same aesthetic
    });

    wrap.querySelector('[data-action="signin"]')?.addEventListener('click', () => {
      // close prompt + remove temp marker
      promptInfoRef.current?.close();
      if (pendingMarkerRef.current?.setMap) pendingMarkerRef.current.setMap(null);
      pendingMarkerRef.current = null;
      pendingPosRef.current = null;

      // tell the app to open the profile drawer (auth panel)
      window.dispatchEvent(new CustomEvent('open-profile-drawer', {
        detail: { source: 'poi-signin' }
      }));
    });

    promptInfoRef.current.setContent(wrap);
    promptInfoRef.current.open({ anchor: pendingMarkerRef.current, map: m });
  }

  function openCreateFormAtMarker(m: google.maps.Map) {
    const google = (window as any).google;
    if (!pendingMarkerRef.current || !createInfoRef.current || !pendingPosRef.current) return;

    const wrap = document.createElement('div');
    wrap.innerHTML = `
      ${baseCardStyles}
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
          <button class="poi-btn poi-primary" data-action="save">Save</button>
        </div>
      </div>
    `;

    const titleEl    = wrap.querySelector<HTMLInputElement>('[data-ref="title"]')!;
    const descEl     = wrap.querySelector<HTMLTextAreaElement>('[data-ref="desc"]')!;
    const errEl      = wrap.querySelector<HTMLDivElement>('[data-ref="error"]')!;
    const saveBtn    = wrap.querySelector<HTMLButtonElement>('[data-action="save"]')!;
    const cancelBtns = wrap.querySelectorAll<HTMLButtonElement>('[data-action="cancel"]');

    let saving = false;
    const showError = (msg: string) => { errEl.textContent = msg; errEl.style.display = 'block'; };
    const clearError = () => { errEl.textContent = ''; errEl.style.display = 'none'; };

    const closeForm = () => {
      createInfoRef.current?.close();
      removePendingMarker();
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

  // Return close function so external components can close the modal
  return {
    closePOIModal: () => {
      promptInfoRef.current?.close();
      createInfoRef.current?.close();
      removePendingMarker();
    }
  };
}
