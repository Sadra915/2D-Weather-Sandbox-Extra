(function () {
  'use strict';

  const TOOL_GROUPS = [
    {
      title: 'دستگاه و انتخاب',
      tools: [
        ['TOOL_NONE', '🖐️ حرکت آزاد'],
        ['TOOL_WALL', '🧱 دیواره / سطح'],
        ['TOOL_TEMPERATURE', '🌡️ دما'],
        ['TOOL_WATER', '☁️ بخار آب و ابر'],
        ['TOOL_PRECIP', '🌧️ بارش'],
        ['TOOL_WIND', '💨 باد'],
        ['TOOL_PRESSURE', '🧭 فشار هوا'],
        ['TOOL_CHARGE', '⚡ بار الکتریکی']
      ]
    },
    {
      title: 'دود و ذرات',
      tools: [
        ['TOOL_SMOKE', '🌫️ دود'],
        ['TOOL_DUST', '🌪️ گردوغبار']
      ]
    },
    {
      title: 'زمین و سطح',
      tools: [
        ['TOOL_WALL_LAND', '🏔️ خشکی'],
        ['TOOL_WALL_FRESH', '💧 آب شیرین'],
        ['TOOL_WALL_SEA', '🌊 اقیانوس'],
        ['TOOL_WALL_ICE_SHEET', '🧊 یخ‌پهنه'],
        ['TOOL_WALL_ICE_CAP', '🏔️ یخچال'],
        ['TOOL_WALL_URBAN', '🏙️ شهر'],
        ['TOOL_WALL_SUBURBAN', '🏘️ حومه'],
        ['TOOL_WALL_AMERICAN_SUBURBAN', '🏡 محلهٔ مسکونی آمریکایی'],
        ['TOOL_WALL_RUNWAY', '🛬 باند فرود'],
        ['TOOL_WALL_INDUSTRIAL', '🏭 صنعت'],
        ['TOOL_WALL_FIRE', '🔥 آتش'],
        ['TOOL_WALL_MOIST', '🌱 رطوبت خاک'],
        ['TOOL_FLOOD', '🌊 سیلاب'],
        ['TOOL_VEG_GRASS', '🌿 علفزار'],
        ['TOOL_VEG_FOREST', '🌲 جنگل سوزنی'],
        ['TOOL_VEG_FOREST2', '🌳 جنگل برگ‌ریز'],
        ['TOOL_WALL_SNOW', '❄️ برف']
      ]
    },
    {
      title: 'ایستگاه و نقشه',
      tools: [
        ['TOOL_STATION', '📍 ایستگاه هواشناسی'],
        ['TOOL_STATION_2', '🗺️ ایستگاه همدیدی'],
        ['TOOL_BALLOON', '🎈 بالن هواشناسی'],
        ['TOOL_RADAR', '📡 رادار'],
        ['TOOL_AIRMASS', '🌡️ مولد توده هوا'],
        ['TOOL_MARKER', '📌 نشانگر'],
        ['TOOL_TOWN', '🏘️ شهرک'],
        ['TOOL_AIRPORT', '✈️ فرودگاه'],
        ['TOOL_FLIGHT_ROUTE', '🛫 مسیر پرواز']
      ]
    },
    {
      title: 'ابزار ویژه',
      tools: [
        ['TOOL_NUKE', '☢️ انفجار هسته‌ای']
      ]
    },
    {
      title: 'سامانه‌های جوی',
      tools: [
        ['TOOL_SYNOPTIC_LOW', '🔵 کم‌فشار'],
        ['TOOL_SYNOPTIC_HIGH', '🔴 پرفشار'],
        ['TOOL_DRYLINE', '〰️ مرز خشکی'],
        ['TOOL_SEA_BREEZE', '🌬️ نسیم دریاچه']
      ]
    }
  ];

  const toolNames = new Map();
  TOOL_GROUPS.forEach(group => group.tools.forEach(item => toolNames.set(item[0], item[1])));

  function byId(id) { return document.getElementById(id); }

  function buildToolPicker() {
    const picker = document.createElement('section');
    picker.id = 'wsToolPicker';
    picker.setAttribute('aria-hidden', 'true');
    picker.innerHTML =
      '<div class="ws-mb-backdrop" data-close="1"></div>' +
      '<div class="ws-mb-sheet" role="dialog" aria-modal="true" aria-label="انتخاب ابزار">' +
        '<div class="ws-mb-sheet-head"><strong>انتخاب ابزار</strong><button type="button" data-close="1">بستن ✕</button></div>' +
        '<input id="wsMobileToolSearch" type="search" dir="rtl" placeholder="جست‌وجوی ابزار…" aria-label="جست‌وجوی ابزار" />' +
        '<div class="ws-mb-tool-list" id="wsMobileToolList"></div>' +
      '</div>';
    document.body.appendChild(picker);

    const list = byId('wsMobileToolList');
    function selectTool(id) {
      if (typeof window.setGuiTool !== 'function') return;
      const accepted = window.setGuiTool(id);
      if (accepted === false) return;
      window.WS_MOBILE_NAV_MODE = id === 'TOOL_NONE';
      updateToolLabels();
      closeToolPicker();
    }
    function renderTools(query) {
      const q = String(query || '').trim().toLocaleLowerCase();
      list.replaceChildren();
      TOOL_GROUPS.forEach(group => {
        const matches = group.tools.filter(([id, label]) =>
          !q || id.toLowerCase().includes(q) || label.toLocaleLowerCase().includes(q));
        if (!matches.length) return;
        const section = document.createElement('section');
        section.className = 'ws-mb-tool-group';
        const heading = document.createElement('h3');
        heading.textContent = group.title;
        section.appendChild(heading);
        const grid = document.createElement('div');
        grid.className = 'ws-mb-tool-grid';
        matches.forEach(([id, label]) => {
          const button = document.createElement('button');
          button.type = 'button';
          button.dataset.tool = id;
          button.textContent = label;
          button.addEventListener('click', () => selectTool(id));
          grid.appendChild(button);
        });
        section.appendChild(grid);
        list.appendChild(section);
      });

      const registry = window.UserInteraction && window.UserInteraction.registry;
      if (registry && typeof registry.getAllTools === 'function') {
        const custom = registry.getAllTools().filter(tool => tool && !tool.builtin);
        const matches = custom.filter(tool => {
          const label = String(tool.name || tool.id || '');
          return !q || label.toLocaleLowerCase().includes(q) ||
            String(tool.id || '').toLowerCase().includes(q) ||
            String(tool.category || '').toLocaleLowerCase().includes(q);
        });
        if (matches.length) {
          const section = document.createElement('section');
          section.className = 'ws-mb-tool-group';
          const heading = document.createElement('h3');
          heading.textContent = 'ابزارهای سفارشی شما';
          section.appendChild(heading);
          const grid = document.createElement('div');
          grid.className = 'ws-mb-tool-grid';
          matches.forEach(tool => {
            const button = document.createElement('button');
            button.type = 'button';
            button.dataset.tool = tool.id;
            button.textContent = tool.name || tool.id;
            button.addEventListener('click', () => selectTool(tool.id));
            grid.appendChild(button);
          });
          section.appendChild(grid);
          list.appendChild(section);
        }
      }
      updateToolLabels();
    }
    const search = byId('wsMobileToolSearch');
    if (search) search.addEventListener('input', () => renderTools(search.value));
    renderTools('');

    picker.addEventListener('click', event => {
      if (event.target && event.target.dataset && event.target.dataset.close) closeToolPicker();
    });
    picker.addEventListener('keydown', event => {
      if (event.key === 'Escape') closeToolPicker();
    });
  }

  function openToolPicker() {
    const picker = byId('wsToolPicker');
    if (!picker) return;
    picker.classList.add('is-open');
    picker.setAttribute('aria-hidden', 'false');
    updateToolLabels();
    const search = byId('wsMobileToolSearch');
    if (search) { search.value = ''; search.dispatchEvent(new Event('input')); }
  }

  function closeToolPicker() {
    const picker = byId('wsToolPicker');
    if (!picker) return;
    picker.classList.remove('is-open');
    picker.setAttribute('aria-hidden', 'true');
  }

  function updateToolLabels() {
    const controls = window.guiControls;
    const active = controls && controls.tool ? controls.tool : 'TOOL_NONE';
    const name = toolNames.get(active) || '🧰 ابزار سفارشی';
    const label = byId('wsMobileCurrentTool');
    if (label) label.textContent = 'ابزار: ' + name;
    document.querySelectorAll('#wsMobileToolList [data-tool]').forEach(button => {
      const isActive = button.dataset.tool === active;
      button.classList.toggle('is-active', isActive);
      button.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });
  }

  function changeBrush(delta) {
    const controls = window.guiControls;
    if (!controls) return;
    const nextSize = Math.max(1, Math.min(200, (Number(controls.brushSize) || 1) + delta));
    if (!setGuiControllerValue('brushSize', nextSize)) controls.brushSize = nextSize;
    const label = byId('wsMobileBrushSize');
    if (label) label.textContent = String(Math.round(controls.brushSize));
    if (window.datGui && typeof window.datGui.updateDisplay === 'function') window.datGui.updateDisplay();
  }

  function setGuiControllerValue(property, value) {
    const root = window.datGui;
    if (!root) return false;
    function walk(gui) {
      const controllers = gui.__controllers || [];
      for (let i = 0; i < controllers.length; i++) {
        const controller = controllers[i];
        if (controller && controller.property === property && typeof controller.setValue === 'function') {
          controller.setValue(value);
          return true;
        }
      }
      const folders = gui.__folders || {};
      for (const key of Object.keys(folders)) {
        if (walk(folders[key])) return true;
      }
      return false;
    }
    return walk(root);
  }

  function updateDock() {
    const canvas = byId('mainCanvas');
    const dock = byId('wsMobileDock');
    if (!dock) return;
    const setupMode = typeof window.SETUP_MODE === 'boolean' ? window.SETUP_MODE : true;
    const running = !!canvas && !setupMode && getComputedStyle(canvas).display !== 'none' && canvas.width > 0 && canvas.height > 0;
    dock.classList.toggle('is-visible', running);

    const controls = window.guiControls;
    if (controls) {
      const sizeLabel = byId('wsMobileBrushSize');
      if (sizeLabel) sizeLabel.textContent = String(Math.round(Number(controls.brushSize) || 1));
      const invert = byId('wsMobileInvert');
      if (invert) invert.setAttribute('aria-pressed', controls.invertTool ? 'true' : 'false');
      const pause = byId('wsMobilePause');
      if (pause) {
        pause.textContent = controls.paused ? '▶ ادامه' : '⏸ توقف';
        pause.setAttribute('aria-pressed', controls.paused ? 'true' : 'false');
      }
      const mode = byId('wsMobileMode');
      if (mode) {
        const nav = !!window.WS_MOBILE_NAV_MODE;
        mode.textContent = nav ? '✥ جابجایی' : '✎ نقاشی';
        mode.setAttribute('aria-pressed', nav ? 'true' : 'false');
      }
      const fps = Number(window.FPS);
      const x = Number(window.sim_res_x) || 0;
      const y = Number(window.sim_res_y) || 0;
      const cells = x * y;
      const metrics = byId('wsMobileMetrics');
      if (metrics) {
        const fpsText = Number.isFinite(fps) && fps > 0 ? Math.round(fps) + ' FPS' : 'FPS —';
        const cellsText = cells > 0 ? Math.round(cells / 1000) + 'k سلول' : 'شبکه —';
        metrics.textContent = fpsText + ' · ' + cellsText;
      }
      updateToolLabels();
    }
  }

  function localizeHome() {
    document.documentElement.lang = 'fa';
    const intro = byId('IntroScreen');
    if (intro) intro.setAttribute('dir', 'rtl');
    const title = document.querySelector('.nav-title h1');
    if (title) title.textContent = 'آزمایشگاه آب‌وهوای دوبعدی';
    const warning = document.querySelector('#startBtn .resolution-warning p');
    if (warning) warning.textContent = 'دقت شبیه‌سازی را انتخاب کنید؛ دقت بالاتر جزئیات فیزیکی بیشتری دارد و پردازش سنگین‌تری می‌خواهد.';
    const labels = ['دقت افقی', 'دقت عمودی', 'ارتفاع جو'];
    const rows = document.querySelectorAll('#startBtn table tr');
    let index = 0;
    rows.forEach(row => {
      const bold = row.querySelector('td b');
      if (bold && index < labels.length) bold.textContent = labels[index++];
    });
    const create = byId('mpCreateSimBtn');
    if (create) create.value = 'شروع شبیه‌سازی';
    const mobileNotice = byId('mobileStartupNotice');
    if (mobileNotice) mobileNotice.textContent = 'تنظیم آغازین موبایل: شبکهٔ ۱۳۰۰ × ۳۰۰ سلولی. نور خورشید، آسمان، HDR، Bloom و شیدرهای نمایش فعال می‌مانند.';
    const help = document.querySelector('#help h2');
    if (help) help.textContent = 'راهنما و نکته‌ها';
    const controlsTitle = document.querySelector('.controls > h2');
    if (controlsTitle) controlsTitle.textContent = 'راهنمای کنترل';
    const controlHeads = document.querySelectorAll('.controls h3');
    if (controlHeads[0]) controlHeads[0].textContent = 'لمس و ماوس';
    if (controlHeads[1]) controlHeads[1].textContent = 'کلیدهای صفحه‌کلید';
  }

  function init() {
    if (!document.body || byId('wsMobileDock') || !window.matchMedia('(max-width: 900px), (pointer: coarse)').matches) return;
    localizeHome();
    // With no drawing tool selected, one-finger movement should navigate the map.
    window.WS_MOBILE_NAV_MODE = true;

    const dock = document.createElement('section');
    dock.id = 'wsMobileDock';
    dock.setAttribute('aria-label', 'کنترل لمسی شبیه‌سازی');
    dock.innerHTML =
      '<div class="ws-mb-status">' +
        '<span class="ws-mb-current-tool" id="wsMobileCurrentTool">ابزار: 🖐️ حرکت آزاد</span>' +
        '<span class="ws-mb-metrics" id="wsMobileMetrics">FPS — · شبکه —</span>' +
      '</div>' +
      '<div class="ws-mb-actions">' +
        '<button type="button" class="primary" id="wsMobileChooseTool">🧰 ابزارها</button>' +
        '<button type="button" id="wsMobileMode" aria-pressed="false">✎ نقاشی</button>' +
        '<button type="button" id="wsMobileBrushDown">− قلم</button>' +
        '<button type="button" id="wsMobileBrushUp">+ قلم</button>' +
        '<button type="button" id="wsMobileInvert" class="ws-mb-danger" aria-pressed="false">↔ وارون</button>' +
        '<button type="button" id="wsMobilePause">⏸ توقف</button>' +
        '<button type="button" id="wsMobileSettings">⚙ تنظیمات</button>' +
      '</div>';
    document.body.appendChild(dock);
    buildToolPicker();

    byId('wsMobileChooseTool').addEventListener('click', openToolPicker);
    const canvas = byId('mainCanvas');
    if (canvas) {
      canvas.addEventListener('touchstart', event => {
        if (event.touches.length !== 1 || window.WS_MOBILE_NAV_MODE) return;
        const touch = event.touches[0];
        if (typeof window.WS_MOBILE_INPUT_DOWN === 'function' && !window.SETUP_MODE)
          window.WS_MOBILE_INPUT_DOWN(touch.clientX, touch.clientY);
      }, { passive: true });
      canvas.addEventListener('touchend', event => {
        if (event.touches.length === 0 && typeof window.WS_MOBILE_INPUT_UP === 'function')
          window.WS_MOBILE_INPUT_UP();
      }, { passive: true });
      canvas.addEventListener('touchcancel', () => {
        if (typeof window.WS_MOBILE_INPUT_UP === 'function') window.WS_MOBILE_INPUT_UP();
      }, { passive: true });
    }
    byId('wsMobileBrushDown').addEventListener('click', () => changeBrush(-5));
    byId('wsMobileBrushUp').addEventListener('click', () => changeBrush(5));
    byId('wsMobileInvert').addEventListener('click', () => {
      if (!window.guiControls) return;
      const next = !window.guiControls.invertTool;
      if (!setGuiControllerValue('invertTool', next)) window.guiControls.invertTool = next;
      updateDock();
      if (window.datGui && window.datGui.updateDisplay) window.datGui.updateDisplay();
    });
    byId('wsMobilePause').addEventListener('click', () => {
      if (!window.guiControls) return;
      if (window.multiplayerPeerMode && window.WeatherMultiplayer && window.WeatherMultiplayer.getMyPermissions) {
        const permissions = window.WeatherMultiplayer.getMyPermissions();
        if (permissions && permissions.pause === false) return;
      }
      const next = !window.guiControls.paused;
      if (!setGuiControllerValue('paused', next)) window.guiControls.paused = next;
      updateDock();
      if (window.datGui && window.datGui.updateDisplay) window.datGui.updateDisplay();
    });
    byId('wsMobileMode').addEventListener('click', () => {
      window.WS_MOBILE_NAV_MODE = !window.WS_MOBILE_NAV_MODE;
      if (window.WS_MOBILE_NAV_MODE && typeof window.leftMousePressed !== 'undefined') window.leftMousePressed = false;
      updateDock();
    });
    byId('wsMobileSettings').addEventListener('click', () => {
      if (window.dat && window.dat.GUI && typeof window.dat.GUI.toggleHide === 'function') window.dat.GUI.toggleHide();
      else if (window.datGui && typeof window.datGui.show === 'function') window.datGui.show();
    });

    window.addEventListener('keydown', event => {
      if (event.key === 'Escape') closeToolPicker();
    });

    updateDock();
    window.setInterval(updateDock, 500);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
  // If a tablet/browser is resized into the mobile breakpoint, mount controls once.
  window.addEventListener('resize', () => {
    if (!byId('wsMobileDock')) init();
  }, { passive: true });
})();