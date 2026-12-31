/* ============================================================
   MathSprout — In-App Update Manager
   Checks sw.js version, prompts user, applies update cleanly
   Loads after funzone2.js
   ============================================================ */

(function () {
  if (window._msUpdateLoaded) return;
  window._msUpdateLoaded = true;
  console.log('Update manager loaded');

  const STORE_LAST_CHECK = 'ms_last_update_check';
  const STORE_DISMISSED = 'ms_update_dismissed';
  const SESSION_JUST_UPDATED = 'ms_just_updated';

  const UP = {
    runningCache: null,      // e.g. mathsprout-v20 (what this page loaded with)
    latestCache: null,       // e.g. mathsprout-v21 (from remote sw.js)
    updateAvailable: false,
    checking: false,
    updating: false,
    lastChecked: 0,
    initialController: null,
    controllerChanged: false,
    dismissedVersion: null,
    status: 'idle',
    message: ''
  };

  try {
    UP.initialController = navigator.serviceWorker ? navigator.serviceWorker.controller : null;
    UP.lastChecked = parseInt(Store._get(STORE_LAST_CHECK) || '0', 10);
    UP.dismissedVersion = Store._get(STORE_DISMISSED) || null;
  } catch {}

  function toastSafe(msg, ms) {
    if (typeof toast === 'function') toast(msg, ms);
  }

  function parseCacheFromSw(swText) {
    if (!swText) return null;
    const m = swText.match(/CACHE\s*=\s*['"]([^'"]+)['"]/);
    return m ? m[1] : null;
  }

  async function getMathSproutCaches() {
    if (!('caches' in window)) return [];
    try {
      const keys = await caches.keys();
      return keys.filter((k) => k.startsWith('mathsprout-'));
    } catch {
      return [];
    }
  }

  function prettyVersion(name) {
    if (!name) return 'unknown';
    const m = name.match(/v(\d+(?:\.\d+)*)/);
    return m ? 'v' + m[1] : name;
  }

  async function fetchRemoteCacheName() {
    try {
      const res = await fetch('sw.js?t=' + Date.now(), { cache: 'no-store' });
      if (!res.ok) return null;
      const text = await res.text();
      return parseCacheFromSw(text);
    } catch {
      return null;
    }
  }

  async function ensureRegistration() {
    if (!('serviceWorker' in navigator)) return null;
    try {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg) {
        // Calling register again with updateViaCache:'none' updates the option when supported
        try {
          await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' });
        } catch {}
        return reg;
      }
      return await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' });
    } catch {
      return null;
    }
  }

  async function captureRunningVersion() {
    // Prefer active cache name; fallback to remote sw.js if no cache yet
    const cachesNow = await getMathSproutCaches();
    if (cachesNow.length) {
      // If multiple (shouldn't normally), pick the newest vNN
      cachesNow.sort((a, b) => {
        const na = parseInt((a.match(/v(\d+)/) || [0, 0])[1], 10);
        const nb = parseInt((b.match(/v(\d+)/) || [0, 0])[1], 10);
        return nb - na;
      });
      UP.runningCache = cachesNow[0];
    } else {
      const remote = await fetchRemoteCacheName();
      if (remote) UP.runningCache = remote;
    }
  }

  // ---------- Checking ----------
  async function checkForUpdates(manual = false) {
    if (UP.checking || UP.updating) return;
    UP.checking = true;
    UP.status = 'checking';
    UP.message = 'Checking for updates…';
    renderUpdateUI();

    let found = false;
    let remoteCache = null;

    try {
      const reg = await ensureRegistration();

      // First capture what remote sw.js says BEFORE reg.update() can swap caches
      remoteCache = await fetchRemoteCacheName();
      if (remoteCache && remoteCache !== UP.runningCache) {
        found = true;
      }

      // Also trigger browser SW update check
      if (reg) {
        try { await reg.update(); } catch {}
        if (reg.waiting || reg.installing) found = true;
      }

      // Check if controller already changed since page load
      if (navigator.serviceWorker && navigator.serviceWorker.controller &&
          UP.initialController &&
          navigator.serviceWorker.controller !== UP.initialController) {
        found = true;
      }

      // Check caches: if a newer cache than runningCache is already present
      const cachesNow = await getMathSproutCaches();
      if (cachesNow.length && UP.runningCache) {
        const hasNewer = cachesNow.some((c) => {
          const nr = parseInt((c.match(/v(\d+)/) || [0, 0])[1], 10);
          const nc = parseInt((UP.runningCache.match(/v(\d+)/) || [0, 0])[1], 10);
          return nr > nc;
        });
        if (hasNewer) found = true;
      }
    } catch (e) {
      console.warn('checkForUpdates error', e);
    }

    if (remoteCache) UP.latestCache = remoteCache;
    UP.updateAvailable = found;
    UP.lastChecked = Date.now();
    Store._set(STORE_LAST_CHECK, String(UP.lastChecked));
    UP.checking = false;

    if (found) {
      UP.status = 'available';
      UP.message = `New version available (${prettyVersion(UP.latestCache || '')})`.trim();
      if (manual) toastSafe('🚀 Update available!');
    } else {
      UP.status = 'uptodate';
      UP.message = `You’re on the latest version (${prettyVersion(UP.runningCache || UP.latestCache)})`;
      if (manual) toastSafe('✓ You’re on the latest version');
    }

    renderUpdateUI();
  }

  // ---------- Applying update ----------
  function showUpdatingOverlay() {
    let el = document.getElementById('ms-update-overlay');
    if (!el) {
      el = document.createElement('div');
      el.id = 'ms-update-overlay';
      el.innerHTML = `
        <div class="ms-update-overlay-card">
          <div class="ms-update-spinner"></div>
          <h3 id="ms-update-overlay-title">Updating MathSprout…</h3>
          <p id="ms-update-overlay-msg">Fetching the latest version. Please wait.</p>
        </div>`;
      document.body.appendChild(el);
    }
    el.style.display = 'flex';
  }

  function setOverlayMsg(msg) {
    const p = document.getElementById('ms-update-overlay-msg');
    if (p) p.textContent = msg;
  }

  function hideUpdatingOverlay() {
    const el = document.getElementById('ms-update-overlay');
    if (el) el.style.display = 'none';
  }

  async function waitForControllerChange(timeoutMs = 4000) {
    if (!('serviceWorker' in navigator)) return false;
    const prev = navigator.serviceWorker.controller;
    if (prev && UP.initialController && prev !== UP.initialController) return true;

    return new Promise((resolve) => {
      let done = false;
      const finish = (val) => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        navigator.serviceWorker.removeEventListener('controllerchange', onChange);
        resolve(val);
      };
      const onChange = () => finish(true);
      navigator.serviceWorker.addEventListener('controllerchange', onChange);
      const timer = setTimeout(() => finish(false), timeoutMs);
    });
  }

  async function waitForCacheVersion(target, timeoutMs = 5000) {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      const keys = await getMathSproutCaches();
      if (target ? keys.includes(target) : keys.some((k) => k !== UP.runningCache)) {
        return true;
      }
      await new Promise((r) => setTimeout(r, 150));
    }
    return false;
  }

  async function applyUpdate(forceRefresh = false) {
    if (UP.updating) return;
    UP.updating = true;
    showUpdatingOverlay();

    try {
      const reg = await ensureRegistration();

      if (forceRefresh) {
        setOverlayMsg('Clearing cached files and refreshing…');
        const keys = await getMathSproutCaches();
        await Promise.all(keys.map((k) => caches.delete(k).catch(() => {})));
        if (reg) await reg.unregister().catch(() => {});
        sessionStorage.setItem(SESSION_JUST_UPDATED, '1');
        location.replace(location.pathname + '?fresh=' + Date.now());
        return;
      }

      // 1) Trigger SW update
      setOverlayMsg('Checking latest files…');
      const remote = await fetchRemoteCacheName();
      if (remote) UP.latestCache = remote;

      if (reg) {
        try { await reg.update(); } catch {}

        if (reg.waiting) {
          setOverlayMsg('Activating new version…');
          try { reg.waiting.postMessage({ type: 'SKIP_WAITING' }); } catch {}
        } else if (reg.installing) {
          setOverlayMsg('Installing new files…');
          await new Promise((resolve) => {
            const sw = reg.installing;
            let done = false;
            const finish = () => { if (!done) { done = true; resolve(); } };
            sw.addEventListener('statechange', () => {
              if (sw.state === 'installed' || sw.state === 'activated' || sw.state === 'redundant') {
                if (sw.state === 'installed') {
                  try { sw.postMessage({ type: 'SKIP_WAITING' }); } catch {}
                }
                finish();
              }
            });
            setTimeout(finish, 3000);
          });
        }
      }

      // 2) Wait for controller swap or new cache
      setOverlayMsg('Finishing update…');
      const swapped = await waitForControllerChange(3500);
      const hasNewCache = await waitForCacheVersion(UP.latestCache || null, swapped ? 1500 : 3500);

      if (swapped || hasNewCache) {
        // Small delay to let activate finish
        await new Promise((r) => setTimeout(r, 250));
        sessionStorage.setItem(SESSION_JUST_UPDATED, '1');
        location.reload();
        return;
      }

      // 3) Fallback: clear caches + unregister + fresh reload
      // Handles cases where CACHE name didn't change or SW was blocked
      setOverlayMsg('Clearing old cache and reloading…');
      const keys = await getMathSproutCaches();
      await Promise.all(keys.map((k) => caches.delete(k).catch(() => {})));
      if (reg) await reg.unregister().catch(() => {});
      sessionStorage.setItem(SESSION_JUST_UPDATED, '1');
      location.replace(location.pathname + '?fresh=' + Date.now());
    } catch (e) {
      console.warn('applyUpdate error', e);
      setOverlayMsg('Reloading to apply latest…');
      setTimeout(() => {
        sessionStorage.setItem(SESSION_JUST_UPDATED, '1');
        location.replace(location.pathname + '?fresh=' + Date.now());
      }, 800);
    }
  }

  // ---------- UI: Banner & Settings ----------
  function ensureBanner() {
    if (typeof S === 'undefined') return;
    const main = document.querySelector('#app main.container');
    const existing = document.getElementById('ms-update-banner');

    if (!main || !UP.updateAvailable || UP.dismissedVersion === (UP.latestCache || 'any')) {
      if (existing) existing.remove();
      return;
    }

    if (existing) return; // already present

    const banner = document.createElement('div');
    banner.id = 'ms-update-banner';
    banner.className = 'ms-update-banner';
    banner.innerHTML = `
      <div class="ms-update-banner-text">
        <b>🚀 Update available${UP.latestCache ? ' (' + prettyVersion(UP.latestCache) + ')' : ''}</b>
        <span>New skills and fixes are ready.</span>
      </div>
      <div class="ms-update-banner-actions">
        <button class="primary" id="ms-banner-update" type="button">Update now</button>
        <button class="ghost" id="ms-banner-later" type="button">Later</button>
      </div>`;
    main.prepend(banner);

    banner.querySelector('#ms-banner-update')?.addEventListener('click', () => applyUpdate(false));
    banner.querySelector('#ms-banner-later')?.addEventListener('click', () => {
      UP.dismissedVersion = UP.latestCache || 'any';
      Store._set(STORE_DISMISSED, UP.dismissedVersion);
      banner.remove();
    });
  }

  function injectSettingsSection() {
    if (typeof S === 'undefined' || S.screen !== 'settings') return;
    const main = document.querySelector('#app main.container');
    if (!main) return;
    document.getElementById('ms-update-settings')?.remove();

    const cur = prettyVersion(UP.runningCache || UP.latestCache || '');
    const latest = prettyVersion(UP.latestCache || '');
    const last = UP.lastChecked
      ? new Date(UP.lastChecked).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      : 'not checked yet';

    let statusHtml = '';
    if (UP.checking) {
      statusHtml = `<div class="install-status ms-upd-neutral">Checking for updates…</div>`;
    } else if (UP.updateAvailable) {
      statusHtml = `<div class="install-status ms-upd-available">🚀 New version available${UP.latestCache ? ' (' + latest + ')' : ''}</div>`;
    } else if (UP.status === 'uptodate') {
      statusHtml = `<div class="install-status ok">✓ Up to date (${cur})</div>`;
    } else {
      statusHtml = `<div class="install-status ms-upd-neutral">Current version: ${cur || 'checking…'}</div>`;
    }

    const sec = document.createElement('div');
    sec.id = 'ms-update-settings';
    sec.innerHTML = `
      <h2 class="section-title">App updates</h2>
      <div class="install-settings-card ms-update-card">
        ${statusHtml}
        <p class="ms-update-meta">Current: <b>${cur || '—'}</b> · Last checked: ${last}</p>
        ${UP.updateAvailable ? `<button class="primary" id="ms-set-update-now" type="button">Update now${UP.latestCache ? ' (' + latest + ')' : ''}</button>` : ''}
        <button class="secondary" id="ms-set-check" type="button" ${UP.checking ? 'disabled' : ''}>${UP.checking ? 'Checking…' : '🔄 Check for updates'}</button>
        <button class="ghost" id="ms-set-force" type="button">Force refresh app</button>
        <p class="ms-update-note">If a new version was just published, tap Check for updates. Force refresh clears cached files if the app looks stuck.</p>
      </div>`;

    main.prepend(sec);

    sec.querySelector('#ms-set-update-now')?.addEventListener('click', () => applyUpdate(false));
    sec.querySelector('#ms-set-check')?.addEventListener('click', () => checkForUpdates(true));
    sec.querySelector('#ms-set-force')?.addEventListener('click', () => {
      if (confirm('Clear cached files and reload the latest version?')) applyUpdate(true);
    });
  }

  function renderUpdateUI() {
    try { ensureBanner(); } catch {}
    try { if (typeof S !== 'undefined' && S.screen === 'settings') injectSettingsSection(); } catch {}
  }

  // ---------- Wrap render / renderSettings ----------
  const _origRender = render;
  render = function () {
    _origRender();
    setTimeout(renderUpdateUI, 0);
  };

  const _origRenderSettings = renderSettings;
  renderSettings = function () {
    _origRenderSettings();
    try { injectSettingsSection(); } catch {}
  };

  // ---------- SW events ----------
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (UP.updating) return;
      // New SW took over — mark update available so user can reload safely
      UP.controllerChanged = true;
      if (UP.latestCache && UP.latestCache === UP.runningCache) {
        UP.updateAvailable = true;
      } else {
        UP.updateAvailable = true;
      }
      UP.status = 'available';
      UP.message = 'Update ready — reload to use the new version.';
      renderUpdateUI();
    });

    navigator.serviceWorker.addEventListener('message', (e) => {
      if (e.data && e.data.type === 'NEW_VERSION_READY') {
        UP.updateAvailable = true;
        UP.latestCache = e.data.cache || UP.latestCache;
        renderUpdateUI();
      }
    });
  }

  // ---------- Boot ----------
  async function init() {
    // Clean fresh query after a forced update
    try {
      if (sessionStorage.getItem(SESSION_JUST_UPDATED) === '1') {
        sessionStorage.removeItem(SESSION_JUST_UPDATED);
        if (location.search.includes('fresh=')) {
          history.replaceState(null, '', location.pathname);
        }
        toastSafe('✓ Updated to the latest version!', 2600);
      }
    } catch {}

    // Capture the cache version this page is running with
    if ('serviceWorker' in navigator) {
      try {
        await Promise.race([
          navigator.serviceWorker.ready,
          new Promise((r) => setTimeout(r, 1500))
        ]);
      } catch {}
    }
    await captureRunningVersion();

    // First UI paint
    renderUpdateUI();

    // Auto check shortly after load
    setTimeout(() => checkForUpdates(false), 1400);

    // Re-check when returning to the app after 2+ minutes
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        const since = Date.now() - (UP.lastChecked || 0);
        if (since > 120000 && !UP.updating) checkForUpdates(false);
      }
    });
  }

  // Run init after boot
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    setTimeout(init, 50);
  }

  // Expose for debugging / manual calls
  window.MSUpdate = {
    check: () => checkForUpdates(true),
    apply: () => applyUpdate(false),
    force: () => applyUpdate(true),
    state: UP
  };
})();
