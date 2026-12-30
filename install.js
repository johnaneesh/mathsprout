/* ============================================================
   MathSprout — install option / offline home-screen guide
   Loads after phase4.js
   ============================================================ */

(function () {
  if (window._msInstallLoaded) return;
  window._msInstallLoaded = true;
  console.log('Install module loaded');

  const INSTALLED_KEY = 'ms_installed';
  let deferredPrompt = null;

  const ua = navigator.userAgent || '';
  const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(ua);
  const isInApp = /(FBAN|FBAV|Instagram|Line\/|WhatsApp|Twitter|TikTok|musical_ly)/i.test(ua);
  const isSamsung = /SamsungBrowser/i.test(ua);
  const isFirefox = /Firefox|FxiOS/i.test(ua);
  const isEdge = /Edg|EdgiOS|EdgA/i.test(ua);
  const isChrome = /Chrome|CriOS/i.test(ua) && !isEdge && !isSamsung && !/OPR/i.test(ua);
  const isMacSafari = /Macintosh/.test(ua) && /Safari/.test(ua) && !isChrome && !isEdge && !isFirefox;

  function isStandalone() {
    try {
      if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) return true;
    } catch {}
    return window.navigator.standalone === true;
  }

  function toastSafe(msg, ms) {
    if (typeof toast === 'function') toast(msg, ms);
  }

  function ensureAppleTouchIcon() {
    if (document.querySelector('link[rel="apple-touch-icon"][data-ms-png]')) return;
    try {
      const img = new Image();
      img.onload = () => {
        try {
          const c = document.createElement('canvas');
          c.width = 180;
          c.height = 180;
          const ctx = c.getContext('2d');
          ctx.drawImage(img, 0, 0, 180, 180);
          const url = c.toDataURL('image/png');
          const link = document.createElement('link');
          link.rel = 'apple-touch-icon';
          link.sizes = '180x180';
          link.href = url;
          link.setAttribute('data-ms-png', '1');
          document.head.appendChild(link);
        } catch {}
      };
      img.src = 'icons/icon-192.svg';
    } catch {}
  }

  function platformInfo() {
    if (isInApp) {
      return {
        warn: true,
        title: 'Open in your browser first',
        steps: [
          'Tap the ⋮ or … menu in this app.',
          'Choose “Open in browser” or “Open in Safari / Chrome”.',
          'Then install from the browser using the steps shown there.'
        ]
      };
    }
    if (isIOS) {
      return {
        title: 'iPhone / iPad (Safari)',
        steps: [
          'Tap the Share button (square with an arrow).',
          'Scroll down and tap “Add to Home Screen”.',
          'Tap “Add”.'
        ]
      };
    }
    if (isAndroid) {
      if (isSamsung) {
        return {
          title: 'Samsung Internet',
          steps: ['Tap the ☰ menu.', 'Tap “Add page to” → “Home screen”.', 'Tap “Add”.']
        };
      }
      if (isFirefox) {
        return {
          title: 'Firefox (Android)',
          steps: ['Tap the ⋮ menu.', 'Tap “Add to Home screen” or “Install”.', 'Confirm. Offline works after first load.']
        };
      }
      return {
        title: 'Android (Chrome / Edge)',
        steps: ['Tap the ⋮ menu.', 'Tap “Install app” or “Add to Home screen”.', 'Confirm.']
      };
    }
    if (isChrome || isEdge) {
      return {
        title: 'Desktop Chrome / Edge',
        steps: [
          'Click the install icon in the address bar (screen with arrow), or',
          'Open the browser menu (⋮) → “Install MathSprout”.',
          'Click Install.'
        ]
      };
    }
    if (isMacSafari) {
      return {
        title: 'Safari (macOS)',
        steps: ['Open the File menu → “Add to Dock”.', 'Or use Share → “Add to Dock” on newer Safari.', 'Confirm.']
      };
    }
    return {
      title: 'Your browser',
      steps: [
        'Open the browser menu.',
        'Look for “Install app” or “Add to Home screen”.',
        'If unavailable, open this site in Chrome, Edge, or Safari to install.',
        'Offline still works in this browser after first load.'
      ]
    };
  }

  function openInstallModal() {
    let root = document.getElementById('modal-root');
    if (!root) {
      root = document.createElement('div');
      root.id = 'modal-root';
      document.body.appendChild(root);
    }
    const info = platformInfo();
    const canPrompt = !!deferredPrompt;
    const warnHtml = info.warn
      ? `<div class="install-warn">⚠️ You’re inside an in-app browser. Tap the menu (⋮ or …) and choose <b>Open in browser</b> (Safari/Chrome), then install from there.</div>`
      : '';
    const promptBtn = canPrompt
      ? `<button class="primary" id="ms-modal-install">Install app now</button>`
      : '';
    const steps = info.steps.map((s) => `<li>${s}</li>`).join('');

    root.innerHTML = `
      <div class="modal-backdrop" id="ms-install-backdrop">
        <div class="modal install-modal">
          <h2>📲 Install MathSprout</h2>
          <p>Add MathSprout to your home screen for fullscreen, one-tap access, and reliable offline use.</p>
          ${warnHtml}
          ${promptBtn}
          <div class="install-platform">
            <h3>${info.title}</h3>
            <ol class="install-steps">${steps}</ol>
          </div>
          <div class="install-note">✅ Offline works after the first load even without installing. Installing adds the app icon and opens fullscreen.</div>
          <button class="secondary" id="ms-install-close">Close</button>
        </div>
      </div>
    `;

    const close = () => { root.innerHTML = ''; };
    document.getElementById('ms-install-close')?.addEventListener('click', close);
    document.getElementById('ms-install-backdrop')?.addEventListener('click', (e) => {
      if (e.target.id === 'ms-install-backdrop') close();
    });
    document.getElementById('ms-modal-install')?.addEventListener('click', async () => {
      close();
      await doPromptInstall();
    });
  }

  async function doPromptInstall() {
    if (!deferredPrompt) {
      openInstallModal();
      return;
    }
    const evt = deferredPrompt;
    deferredPrompt = null;
    try {
      evt.prompt();
      const choice = await evt.userChoice;
      if (choice && choice.outcome === 'accepted') {
        toastSafe('Installing MathSprout…');
      } else {
        toastSafe('You can install any time from the home screen.');
      }
    } catch {
      openInstallModal();
    }
    try { if (typeof render === 'function') render(); } catch {}
  }

  async function triggerInstall() {
    if (isStandalone()) {
      toastSafe('Already installed — you are using the app.');
      return;
    }
    if (deferredPrompt) {
      await doPromptInstall();
      return;
    }
    openInstallModal();
  }

  function installHomeCard() {
    const main = document.querySelector('#app main.container');
    if (!main) return;

    // Remove app.js's occasional banner so there is only one install UI
    main.querySelectorAll('.install-banner').forEach((el) => el.remove());

    document.getElementById('ms-install-card')?.remove();

    if (isStandalone()) return;
    if (typeof Store !== 'undefined' && Store._get(INSTALLED_KEY) === '1') return;

    const card = document.createElement('div');
    card.id = 'ms-install-card';
    card.className = 'install-card';

    const btnLabel = deferredPrompt
      ? 'Install app'
      : (isIOS ? 'Add to Home Screen' : (isInApp ? 'How to open' : 'Install app'));

    card.innerHTML = `
      <div class="install-card-icon">📲</div>
      <div class="install-card-text">
        <h4>Put MathSprout on your screen</h4>
        <p>Install for fullscreen & offline use — no browser needed.</p>
      </div>
      <div class="install-card-actions">
        <button class="primary" id="ms-install-main">${btnLabel}</button>
        <button class="ghost" id="ms-install-how">How to install</button>
      </div>
    `;

    const profileBar = main.querySelector('.profile-bar');
    if (profileBar) profileBar.insertAdjacentElement('afterend', card);
    else main.prepend(card);

    card.querySelector('#ms-install-main')?.addEventListener('click', triggerInstall);
    card.querySelector('#ms-install-how')?.addEventListener('click', openInstallModal);
  }

  function installSettingsSection() {
    const main = document.querySelector('#app main.container');
    if (!main) return;

    document.getElementById('ms-settings-install')?.remove();

    const installed = isStandalone();
    const flagged = typeof Store !== 'undefined' && Store._get(INSTALLED_KEY) === '1';
    let bodyHtml;

    if (installed) {
      bodyHtml = `<div class="install-status ok">✓ Installed — you are running the app version. Offline ready.</div>`;
    } else if (flagged) {
      bodyHtml = `
        <div class="install-status ok">✓ Installed on this device. Open MathSprout from your home screen for fullscreen mode.</div>
        <button class="secondary" id="ms-settings-how">Show install steps again</button>`;
    } else {
      bodyHtml = `
        <p class="install-settings-desc">Add MathSprout to your home screen for a fullscreen app icon. Offline already works after first load.</p>
        <button class="primary" id="ms-settings-install-btn">${deferredPrompt ? 'Install app' : (isIOS ? 'Add to Home Screen' : 'Install / How to install')}</button>
        <button class="secondary" id="ms-settings-how">How to install</button>`;
    }

    const section = document.createElement('div');
    section.id = 'ms-settings-install';
    section.innerHTML = `
      <h2 class="section-title">Install app</h2>
      <div class="install-settings-card">${bodyHtml}</div>
    `;
    main.prepend(section);

    section.querySelector('#ms-settings-install-btn')?.addEventListener('click', triggerInstall);
    section.querySelector('#ms-settings-how')?.addEventListener('click', openInstallModal);
  }

  // Wrap existing render functions (keeps Phase 4 changes intact)
  const origRenderHome = window.renderHome || renderHome;
  window.renderHome = function () {
    origRenderHome();
    try { installHomeCard(); } catch (e) { console.warn('installHomeCard', e); }
  };

  const origRenderSettings = window.renderSettings || renderSettings;
  window.renderSettings = function () {
    origRenderSettings();
    try { installSettingsSection(); } catch (e) { console.warn('installSettingsSection', e); }
  };

  // Native install prompt (Chrome / Edge / Android)
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    try { if (typeof S !== 'undefined') S.installPrompt = null; } catch {}
    try {
      if (typeof render === 'function' && typeof S !== 'undefined' && (S.screen === 'home' || S.screen === 'settings')) {
        render();
      }
    } catch {}
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    try { if (typeof S !== 'undefined') S.installPrompt = null; } catch {}
    try { if (typeof Store !== 'undefined') Store._set(INSTALLED_KEY, '1'); } catch {}
    toastSafe('MathSprout installed! Open it from your home screen.');
    try { if (typeof render === 'function') render(); } catch {}
  });

  try {
    const mq = window.matchMedia('(display-mode: standalone)');
    if (mq.addEventListener) {
      mq.addEventListener('change', () => {
        try { if (typeof render === 'function') render(); } catch {}
      });
    }
  } catch {}

  ensureAppleTouchIcon();

  // Re-render so install card/section appears immediately
  try { if (typeof render === 'function') render(); } catch {}
})();
