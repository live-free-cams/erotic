/**
 * main.js — page behaviour: cam grid generation, floating comments,
 * language dropdown population, scroll reveal, light copy-deterrents.
 */
(function () {
  'use strict';

  const TILE_COUNT = 18;
  const TILE_PALETTE = [
    ['#3a1030', '#0a0a0a'], ['#0d2a3a', '#050505'], ['#2a1a05', '#0a0a0a'],
    ['#0c2a1a', '#050505'], ['#251035', '#0a0a0a'], ['#301018', '#050505'],
  ];
  const SAMPLE_COMMENTS = [
    '🔥 this is awesome', '😂 lol', 'hi from Jakarta', 'nice stream!',
    '👍👍👍', 'can you say hi', '❤️❤️', 'just joined!', 'wow HD quality',
    'greetings from Brazil', '🎉', 'following now', 'this is fun',
  ];

  function buildCamGrid() {
    const grid = document.getElementById('cam-grid');
    if (!grid) return;

    for (let i = 0; i < TILE_COUNT; i++) {
      const [c1, c2] = TILE_PALETTE[i % TILE_PALETTE.length];
      const tile = document.createElement('div');
      tile.className = 'cam-tile';
      tile.style.setProperty('--tile-c1', c1);
      tile.style.setProperty('--tile-c2', c2);
      tile.style.setProperty('--dur', `${10 + Math.random() * 10}s`);
      tile.style.setProperty('--delay', `${Math.random() * 6}s`);

      // Optional real video source — gracefully stays hidden if missing,
      // leaving the CSS gradient ambience as the background.
      const video = document.createElement('video');
      video.autoplay = true;
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.setAttribute('aria-hidden', 'true');
      video.src = `assets/video/cam-${(i % 6) + 1}.mp4`;
      video.addEventListener('canplay', () => video.classList.add('is-ready'));
      video.addEventListener('error', () => video.remove());
      tile.appendChild(video);

      const meta = document.createElement('div');
      meta.className = 'cam-tile__meta';
      meta.innerHTML = `
        <span class="cam-tile__badge"><span class="cam-tile__dot"></span><span data-i18n="badge_live">LIVE</span></span>
        <span class="cam-tile__views" data-role="tile-views">0</span>
      `;
      tile.appendChild(meta);

      const comment = document.createElement('div');
      comment.className = 'cam-tile__comment';
      tile.appendChild(comment);

      grid.appendChild(tile);

      const viewsEl = meta.querySelector('[data-role="tile-views"]');
      window.LFCCounter.attachLiveCounter(viewsEl, {
        base: 40 + Math.floor(Math.random() * 900),
        min: 10,
        max: 3000,
        step: 6,
        intervalMin: 1800,
        intervalMax: 4000,
      });

      scheduleComment(comment);
    }
  }

  function scheduleComment(el) {
    const show = () => {
      el.textContent = SAMPLE_COMMENTS[Math.floor(Math.random() * SAMPLE_COMMENTS.length)];
      el.classList.add('show');
      window.setTimeout(() => {
        el.classList.remove('show');
        window.setTimeout(schedule, 2500 + Math.random() * 4000);
      }, 3200);
    };
    const schedule = () => window.setTimeout(show, 2000 + Math.random() * 6000);
    schedule();
  }

  function populateLangSwitcher() {
    const select = document.getElementById('lang-select');
    if (!select || !window.LFCi18n) return;
    const names = {
      en: 'English', id: 'Bahasa Indonesia', es: 'Español', fr: 'Français',
      de: 'Deutsch', it: 'Italiano', pt: 'Português', nl: 'Nederlands',
      tr: 'Türkçe', ar: 'العربية', ru: 'Русский', uk: 'Українська',
      pl: 'Polski', cs: 'Čeština', hu: 'Magyar', ro: 'Română',
      sv: 'Svenska', no: 'Norsk', da: 'Dansk', fi: 'Suomi',
      ja: '日本語', ko: '한국어', 'zh-CN': '中文（简体）', 'zh-TW': '中文（繁體）',
      th: 'ไทย', vi: 'Tiếng Việt', ms: 'Melayu',
    };
    window.LFCi18n.SUPPORTED_LANGS.forEach((code) => {
      const opt = document.createElement('option');
      opt.value = code;
      opt.textContent = names[code] || code;
      select.appendChild(opt);
    });
    const detected = window.LFCi18n.detectLang();
    select.value = detected;
  }

  function initScrollReveal() {
    const items = document.querySelectorAll('.reveal');
    if (!items.length) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2 });
    items.forEach((el) => io.observe(el));
  }

  function initStatusBarCounter() {
    const el = document.getElementById('status-viewer-count');
    if (!el) return;
    window.LFCCounter.attachLiveCounter(el, {
      base: 8421, min: 3000, max: 25000, step: 30,
      intervalMin: 1200, intervalMax: 2600,
    });
  }

  /**
   * Light, optional deterrents against casual copying. These do not (and
   * cannot) prevent a determined user from viewing page source — every
   * asset shipped to the browser is inherently accessible. Skip entirely
   * if the visitor prefers accessibility affordances like text selection.
   */
  function initLightDeterrents() {
    document.addEventListener('contextmenu', (e) => e.preventDefault());
    document.addEventListener('keydown', (e) => {
      const blockedCombo =
        (e.ctrlKey || e.metaKey) && ['u', 's', 'c'].includes(e.key.toLowerCase());
      const devtoolsCombo =
        e.key === 'F12' || ((e.ctrlKey || e.metaKey) && e.shiftKey && ['i', 'j'].includes(e.key.toLowerCase()));
      if (blockedCombo || devtoolsCombo) e.preventDefault();
    });
  }

  function init() {
    buildCamGrid();
    populateLangSwitcher();
    initScrollReveal();
    initStatusBarCounter();
    initLightDeterrents();

    const watchBtn = document.getElementById("watch-now-btn");

    if (watchBtn) {
        watchBtn.addEventListener("click", () => {
            const url = window.LFCConfig.watchNowUrl;

            if (window.LFCConfig.openInNewTab) {
                window.open(url, "_blank");
            } else {
                window.location.href = url;
            }
        });
    }
}

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
