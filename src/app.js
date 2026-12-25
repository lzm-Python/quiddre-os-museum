/* =====================================================================
   大厅与展台逻辑：卡阵、筛选、进入展品、开机动画
   ===================================================================== */

(function () {
  'use strict';

  const BASE = '../';

  const HALLS = [
    { id: 'all', name: '全部展厅' },
    { id: 'microsoft', name: '微软' },
    { id: 'apple', name: '苹果' },
    { id: 'google', name: '谷歌与安卓' },
    { id: 'custom', name: '安卓定制' },
    { id: 'china', name: '鸿蒙与国产' },
    { id: 'linux', name: 'Linux' },
    { id: 'nokia', name: '诺基亚' },
    { id: 'vintage', name: '上古与极客' }
  ];

  const isDesktop = !!(window.museumHost && window.museumHost.isElectron);
  let SYSTEMS = [];
  let currentHall = 'all';
  let keyword = '';
  let currentSystem = null;
  let currentDesk = null;
  let view = 'grid';

  const $ = function (id) { return document.getElementById(id); };

  /* ---------------- 数据 ---------------- */

  async function loadData() {
    if (window.museumHost && window.museumHost.systems && window.museumHost.systems.length) {
      SYSTEMS = window.museumHost.systems;
      return true;
    }
    const hallIds = HALLS.filter(function (h) { return h.id !== 'all'; }).map(function (h) { return h.id; });
    try {
      const parts = await Promise.all(hallIds.map(async function (h) {
        try {
          const res = await fetch('../data/systems/' + h + '.json');
          if (!res.ok) return [];
          return await res.json();
        } catch (e) {
          return [];
        }
      }));
      SYSTEMS = parts.reduce(function (a, b) { return a.concat(b); }, []);
      return SYSTEMS.length > 0;
    } catch (err) {
      console.error('数据加载失败', err);
      return false;
    }
  }

  /* ---------------- 大厅 ---------------- */

  function buildHallNav() {
    const nav = $('hallNav');
    nav.innerHTML = '';
    HALLS.forEach(function (h) {
      const b = document.createElement('button');
      b.className = 'hall-tab' + (h.id === currentHall ? ' on' : '');
      const n = h.id === 'all' ? SYSTEMS.length : SYSTEMS.filter(function (s) { return s.hall === h.id; }).length;
      b.textContent = h.name + (h.id === 'all' ? '' : '  ' + n);
      b.addEventListener('click', function () {
        currentHall = h.id;
        buildHallNav();
        refreshList();
      });
      nav.appendChild(b);
    });
  }

  function match(sys) {
    if (currentHall !== 'all' && sys.hall !== currentHall) return false;
    if (!keyword) return true;
    const k = keyword.toLowerCase();
    return (sys.name + ' ' + sys.version + ' ' + sys.vendor + ' ' + sys.year + ' ' + sys.id).toLowerCase().indexOf(k) >= 0;
  }

  function buildGrid() {
    const grid = $('grid');
    grid.innerHTML = '';
    const list = SYSTEMS.filter(match);

    document.getElementById('gridEmpty').hidden = list.length > 0;

    list.forEach(function (sys) {
      const card = document.createElement('article');
      card.className = 'card';
      card.dataset.id = sys.id;

      const shot = document.createElement('div');
      shot.className = 'card-shot';

      const probe = new Image();
      probe.onload = function () { shot.style.backgroundImage = 'url("' + BASE + sys.wallpaper + '")'; };
      probe.onerror = function () {
        shot.classList.add('is-missing');
        const chip = document.createElement('div');
        chip.className = 'missing-chip';
        chip.textContent = '待放壁纸';
        shot.appendChild(chip);
      };
      probe.src = BASE + sys.wallpaper;

      if (isDesktop) {
        const logo = document.createElement('div');
        logo.className = 'card-logo';
        logo.style.backgroundImage = 'url("' + BASE + 'assets/logos/' + sys.vendorId + '.png")';
        shot.appendChild(logo);
      }

      const year = document.createElement('div');
      year.className = 'card-year';
      year.textContent = sys.year;
      shot.appendChild(year);

      const shadow = document.createElement('div');
      shadow.className = 'shot-shadow';
      shot.appendChild(shadow);

      const shellTag = document.createElement('div');
      shellTag.style.cssText = 'position:absolute;left:10px;bottom:8px;font-size:10px;letter-spacing:.14em;color:#cfc7b4';
      shellTag.textContent = sys.shell === 'phone' ? '手机' : (sys.shell === 'nokia' ? '直板机' : '桌面');
      shot.appendChild(shellTag);

      const meta = document.createElement('div');
      meta.className = 'card-meta';
      const left = document.createElement('div');
      const nm = document.createElement('div');
      nm.className = 'card-name';
      nm.textContent = sys.name;
      const vr = document.createElement('div');
      vr.className = 'card-ver';
      vr.textContent = sys.version + ' · ' + sys.vendor;
      left.appendChild(nm); left.appendChild(vr);
      const arrow = document.createElement('div');
      arrow.className = 'card-arrow';
      arrow.textContent = '→';
      meta.appendChild(left); meta.appendChild(arrow);

      card.appendChild(shot);
      card.appendChild(meta);
      card.addEventListener('click', function () { enter(sys); });
      grid.appendChild(card);
    });
  }

  /* ---------------- 时间轴 ---------------- */

  const ERAS = [
    { from: 1969, to: 1984, label: '命令行与图形萌芽' },
    { from: 1985, to: 1994, label: '图形界面成型' },
    { from: 1995, to: 2004, label: '互联网与多媒体' },
    { from: 2005, to: 2014, label: '移动与触屏' },
    { from: 2015, to: 2030, label: '扁平与生态' }
  ];

  function buildTimeline() {
    const host = $('timeline');
    host.innerHTML = '';

    const list = SYSTEMS.filter(match);
    if (!list.length) {
      const none = document.createElement('div');
      none.className = 'tl-none';
      none.textContent = '没有匹配的展品';
      host.appendChild(none);
      return;
    }

    const allYears = SYSTEMS.map(function (s) { return Number(s.year); });
    const min = Math.min.apply(null, allYears);
    const max = Math.max.apply(null, allYears);
    const COL = 92;

    const scroll = document.createElement('div');
    scroll.className = 'tl-scroll';

    const inner = document.createElement('div');
    inner.className = 'tl-inner';
    inner.style.width = ((max - min + 1) * COL) + 'px';

    const head = document.createElement('div');
    head.className = 'tl-head';

    const eras = document.createElement('div');
    eras.className = 'tl-eras';
    ERAS.forEach(function (e) {
      const a = Math.max(e.from, min);
      const b = Math.min(e.to, max);
      if (b < a) return;
      const el = document.createElement('div');
      el.className = 'tl-era';
      el.style.left = ((a - min) * COL) + 'px';
      el.style.width = ((b - a + 1) * COL) + 'px';
      el.textContent = e.label;
      eras.appendChild(el);
    });

    const axis = document.createElement('div');
    axis.className = 'tl-axis';
    for (let y = min; y <= max; y += 1) {
      const t = document.createElement('div');
      t.className = 'tl-tick' + (y % 5 === 0 ? ' major' : '');
      t.style.width = COL + 'px';
      t.textContent = y;
      axis.appendChild(t);
    }

    head.appendChild(eras);
    head.appendChild(axis);

    const body = document.createElement('div');
    body.className = 'tl-body';

    for (let y = min; y <= max; y += 1) {
      const col = document.createElement('div');
      col.className = 'tl-col';
      col.style.width = COL + 'px';

      const eraIdx = ERAS.findIndex(function (e) { return y >= e.from && y <= e.to; });
      if (eraIdx % 2 === 1) col.classList.add('tl-shade');

      const items = list.filter(function (s) { return Number(s.year) === y; })
        .sort(function (a, b) { return a.name.localeCompare(b.name); });

      if (!items.length) {
        const dash = document.createElement('div');
        dash.className = 'tl-dash';
        col.appendChild(dash);
      }

      items.forEach(function (sys) {
        const item = document.createElement('div');
        item.className = 'tl-item';
        item.title = sys.name + ' ' + sys.version + ' · ' + sys.vendor + ' · ' + sys.year;

        const shot = document.createElement('div');
        shot.className = 'tl-shot';
        const probe = new Image();
        probe.onload = function () { shot.style.backgroundImage = 'url("' + BASE + sys.wallpaper + '")'; };
        probe.onerror = function () { shot.classList.add('is-missing'); };
        probe.src = BASE + sys.wallpaper;

        const nm = document.createElement('div');
        nm.className = 'tl-name';
        nm.textContent = sys.name;

        const vr = document.createElement('div');
        vr.className = 'tl-ver';
        vr.textContent = sys.version;

        item.appendChild(shot);
        item.appendChild(nm);
        item.appendChild(vr);
        item.addEventListener('click', function () { enter(sys); });
        col.appendChild(item);
      });

      body.appendChild(col);
    }

    inner.appendChild(head);
    inner.appendChild(body);
    scroll.appendChild(inner);
    host.appendChild(scroll);

    const tip = document.createElement('div');
    tip.className = 'tl-tip';
    tip.textContent = '← → 方向键或横向滚动切换年代';
    host.appendChild(tip);

    scroll.scrollLeft = Math.max(0, (1995 - min) * COL);
  }

  function setView(v) {
    view = v;
    $('timeline').hidden = v !== 'timeline';
    $('grid').hidden = v !== 'grid';
    $('crashHall').hidden = v === 'timeline';
    if (v === 'timeline') $('gridEmpty').hidden = true;
    document.querySelectorAll('.vs-btn').forEach(function (b) {
      b.classList.toggle('on', b.dataset.view === v);
    });
    if (v === 'timeline') buildTimeline();
    else buildGrid();
  }

  function refreshList() {
    if (view === 'timeline') buildTimeline();
    else buildGrid();
  }

  /* ---------------- 故障馆 ---------------- */

  const CRASHES = [
    {
      id: 'bsod', name: '蓝屏', year: 1998, vendor: 'Microsoft', platform: 'Windows 98',
      thumb: 'A fatal exception 0E has occurred at 0028:C0011E36',
      note: '蓝屏（BSOD）是 Windows 9x 与 NT 系在内核或驱动出错时的最后一道自保：系统停止一切工作，把错误码直接印在屏幕上。0E 表示处理器异常，VXD 是当年 95/98 的虚拟设备驱动。画面之所以用深蓝，是因为它最不容易被误认成正常界面。这里复刻的是 98 的字符模式蓝屏，不是厂商原图。'
    },
    {
      id: 'sadmac', name: 'Sad Mac', year: 1984, vendor: 'Apple', platform: 'System 1.0',
      thumb: 'Sad Mac 0000000F 00000003',
      note: 'Sad Mac 是早期 Macintosh 开机自检失败时的画面：黑色屏幕上一个哭脸的方脑壳，下面两行十六进制错误码。它出现在系统还没加载之前，所以连重启对话框都画不出来。0000000F 00000003 是内存或 ROM 自检失败的常见组合。'
    },
    {
      id: 'panic', name: 'Kernel Panic', year: 2003, vendor: 'Linux', platform: 'Linux 2.6',
      thumb: 'Kernel panic - not syncing: VFS: Unable to mount root fs',
      note: 'Kernel Panic 是 Linux 内核遇到无法继续执行的错误时的停机：挂不上根文件系统、关键中断失控、内存严重损坏都会走到这里。它不像 Windows 蓝屏那样有专门配色，就是把内核日志原样打到控制台，Call Trace 里全是函数地址。看到这屏，通常意味着只能断电重启。'
    },
    {
      id: 'guru', name: 'Guru Meditation', year: 1987, vendor: 'Commodore', platform: 'AmigaOS 1.3',
      thumb: 'Software Failure.  Guru Meditation #00000004.0000AAC0',
      note: 'Guru Meditation 是 Amiga 的崩溃画面：红底、闪烁的红框、一句「软件故障，按左键继续」，再给一个 Guru Meditation 编号。名字来自早期 Meditation 系列产品的玩笑，后来成了 Amiga 用户最熟悉的红屏。编号里前段是 68000 异常码，后段是程序计数器。'
    }
  ];

  let currentCrash = null;

  function sceneBsod() {
    const d = document.createElement('div');
    d.className = 'cs-bsod';
    d.innerHTML =
      '<div class="mark">Windows</div>' +
      '<p>A fatal exception 0E has occurred at 0028:C0011E36 in VXD VMM(01) +<br>00010E36. The current application will be terminated.</p>' +
      '<p>*&nbsp; Press any key to continue<br>*&nbsp; Press CTRL+ALT+DEL to restart</p>' +
      '<div class="keys"><i>*&nbsp; 按任意键继续，或按 Ctrl+Alt+Del 重启</i></div>';
    return d;
  }

  function sceneSadMac() {
    const d = document.createElement('div');
    d.className = 'cs-sadmac';
    d.innerHTML =
      '<svg viewBox="0 0 64 64" fill="none" stroke="#e8e8e8" stroke-width="2" stroke-linecap="square">' +
      '<rect x="12" y="5" width="40" height="43" rx="5"/>' +
      '<rect x="17" y="10" width="30" height="29" fill="#000"/>' +
      '<path d="M23 19 l6 6 M29 19 l-6 6"/>' +
      '<path d="M35 19 l6 6 M41 19 l-6 6"/>' +
      '<path d="M25 32 q7 -6 14 0"/>' +
      '<rect x="28" y="48" width="8" height="5"/>' +
      '<rect x="19" y="53" width="26" height="3"/>' +
      '</svg>' +
      '<div class="code">0000000F&nbsp;&nbsp;00000003</div>' +
      '<div class="hint">SYSTEM FAILURE · SAD MAC</div>';
    return d;
  }

  function scenePanic() {
    const d = document.createElement('div');
    d.className = 'cs-panic';
    d.innerHTML =
      '<div>Kernel panic - not syncing: VFS: Unable to mount root fs on unknown-block(0,0)</div>' +
      '<div class="dim">CPU: 0 PID: 1 Comm: swapper Not tainted 2.6.18-8.el5 #1</div>' +
      '<div class="dim">Call Trace:</div>' +
      '<div>&nbsp;[&lt;ffffffff8009b7e2&gt;] panic+0x4e/0x2a0</div>' +
      '<div>&nbsp;[&lt;ffffffff800a1c11&gt;] mount_block_root+0x1a0/0x220</div>' +
      '<div>&nbsp;[&lt;ffffffff800a1e0f&gt;] prepare_namespace+0x12f/0x170</div>' +
      '<div>&nbsp;[&lt;ffffffff80098bb5&gt;] kernel_init+0x1b5/0x210</div>' +
      '<div class="hot">&lt;0&gt; Kernel panic: Attempted to kill init!</div>' +
      '<div style="margin-top:10px">&nbsp;<span class="cursor"></span></div>';
    return d;
  }

  function sceneGuru() {
    const d = document.createElement('div');
    d.className = 'cs-guru';
    d.innerHTML =
      '<div class="line1">Software Failure.&nbsp;&nbsp;&nbsp;Press left mouse button to continue.</div>' +
      '<div class="line2">Guru Meditation #00000004.0000AAC0</div>' +
      '<div class="soft">AMIGAOS · 1987</div>';
    return d;
  }

  function crashScene(c) {
    if (c.id === 'bsod') return sceneBsod();
    if (c.id === 'sadmac') return sceneSadMac();
    if (c.id === 'panic') return scenePanic();
    return sceneGuru();
  }

  function showCrash(screen, c) {
    screen.innerHTML = '';
    screen.classList.add('crash-screen');
    screen.appendChild(crashScene(c));
  }

  function buildCrashCards() {
    const host = $('crashCards');
    host.innerHTML = '';
    CRASHES.forEach(function (c) {
      const card = document.createElement('article');
      card.className = 'crash-card';
      const th = document.createElement('div');
      th.className = 'crash-thumb';
      th.dataset.theme = c.id === 'sadmac' ? 'sadmac' : c.id;
      const t = document.createElement('span');
      t.textContent = c.thumb;
      th.appendChild(t);
      const meta = document.createElement('div');
      meta.className = 'crash-meta';
      const b = document.createElement('b');
      b.textContent = c.name;
      const s = document.createElement('small');
      s.textContent = c.year + ' · ' + c.platform;
      meta.appendChild(b); meta.appendChild(s);
      card.appendChild(th); card.appendChild(meta);
      card.addEventListener('click', function () { enterCrash(c); });
      host.appendChild(card);
    });
  }

  function enterCrash(c) {
    currentCrash = c;
    currentSystem = null;
    currentDesk = null;
    $('lobby').hidden = true;
    $('stage').hidden = false;
    $('stageName').textContent = c.name;
    $('stageVer').textContent = c.platform + ' · ' + c.vendor + ' · ' + c.year;
    $('notePanel').hidden = true;
    $('noteTitle').textContent = c.name + ' · ' + c.platform;
    $('noteBody').innerHTML = '<dl>' +
      '<dt>年代</dt><dd>' + c.year + '</dd>' +
      '<dt>平台</dt><dd>' + c.platform + '</dd>' +
      '<dt>厂商</dt><dd>' + c.vendor + '</dd>' +
      '<dt>性质</dt><dd>崩溃画面复刻</dd>' +
      '</dl><p class="note-quote">' + c.note + '</p>';

    const device = $('device');
    device.className = 'device monitor';
    device.innerHTML = '';

    const bezel = document.createElement('div');
    bezel.className = 'bezel';
    const screen = document.createElement('div');
    screen.className = 'screen crash-screen';
    bezel.appendChild(screen);
    const brand = document.createElement('div');
    brand.className = 'bezel-brand';
    brand.textContent = c.vendor;
    bezel.appendChild(brand);

    const stand = document.createElement('div');
    stand.className = 'stand';

    const caption = document.createElement('div');
    caption.className = 'crash-caption';
    caption.textContent = '点击屏幕 = 按任意键重启';

    device.appendChild(bezel);
    device.appendChild(stand);
    device.appendChild(caption);

    showCrash(screen, c);

    screen.addEventListener('click', function () {
      if (screen.dataset.rebooting) return;
      screen.dataset.rebooting = '1';
      screen.innerHTML = '';
      const r = document.createElement('div');
      r.className = 'cs-reboot';
      r.textContent = 'Restarting…';
      screen.appendChild(r);
      setTimeout(function () {
        delete screen.dataset.rebooting;
        showCrash(screen, c);
      }, 900);
    });
  }

  /* ---------------- 进入展品 ---------------- */

  function boot(sys, done) {
    const ov = $('bootOverlay');
    const lg = $('bootLogo');
    $('bootName').textContent = sys.name + '  ' + sys.version;
    $('bootHint').textContent = sys.vendor + ' · ' + sys.year;
    lg.innerHTML = '';
    if (isDesktop) {
      const img = new Image();
      img.onerror = function () { lg.innerHTML = ''; };
      img.src = BASE + 'assets/logos/' + sys.vendorId + '.png';
      lg.appendChild(img);
    }
    ov.hidden = false;
    setTimeout(function () {
      ov.hidden = true;
      done();
    }, 950);
  }

  function enter(sys) {
    currentSystem = sys;
    $('lobby').hidden = true;
    $('stage').hidden = false;
    $('stageName').textContent = sys.name;
    $('stageVer').textContent = sys.version + ' · ' + sys.vendor + ' · ' + sys.year;
    $('notePanel').hidden = true;

    const noteTitle = $('noteTitle');
    noteTitle.textContent = sys.name + ' ' + sys.version;

    const body = $('noteBody');
    body.innerHTML =
      '<dl>' +
      '<dt>厂商</dt><dd>' + sys.vendor + '</dd>' +
      '<dt>发布年</dt><dd>' + sys.year + '</dd>' +
      '<dt>展厅</dt><dd>' + (HALLS.filter(function (h) { return h.id === sys.hall; })[0] || {}).name + '</dd>' +
      '<dt>形态</dt><dd>' + (sys.shell === 'phone' ? '手机' : sys.shell === 'nokia' ? '直板机' : '桌面') + '</dd>' +
      '<dt>外观</dt><dd>' + sys.skin.chrome + '</dd>' +
      '</dl>' +
      '<p class="note-quote">' + sys.note + '</p>';

    const device = $('device');
    device.innerHTML = '';
    boot(sys, function () {
      currentDesk = window.MUSEUM.render(sys, device);
    });
  }

  function backToLobby() {
    $('stage').hidden = true;
    $('lobby').hidden = false;
    $('device').innerHTML = '';
    $('device').className = 'device';
    currentDesk = null;
    currentSystem = null;
    currentCrash = null;
  }

  /* ---------------- 键盘 ---------------- */

  function keyRouter(e) {
    if (currentCrash) {
      if (e.key === 'Escape') backToLobby();
      return;
    }
    if (!currentDesk) {
      if (view === 'timeline' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
        const sc = document.querySelector('.tl-scroll');
        if (sc) sc.scrollLeft += (e.key === 'ArrowRight' ? 1 : -1) * 368;
      }
      return;
    }
    if (e.key === 'Escape') { backToLobby(); return; }
    if (currentDesk._termKey) currentDesk._termKey(e);
    else if (currentDesk._nokiaKey) currentDesk._nokiaKey(e);
  }

  /* ---------------- 时钟 ---------------- */

  function tick() {
    const d = new Date();
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    const txt = hh + ':' + mm;
    document.querySelectorAll('[data-clock]').forEach(function (el) { el.textContent = txt; });
  }

  /* ---------------- 启动 ---------------- */

  async function init() {
    const ok = await loadData();
    if (!ok) {
      document.body.innerHTML = '<div style="padding:40px;font-family:sans-serif;color:#ddd">展品数据读取失败，请检查 data/systems 分厅数据是否完整。</div>';
      return;
    }

    if (isDesktop) document.body.classList.add('is-desktop');

    $('countText').textContent = SYSTEMS.length;
    const yrs = SYSTEMS.map(function (s) { return Number(s.year); });
    $('rangeText').textContent = Math.min.apply(null, yrs) + ' — ' + Math.max.apply(null, yrs);

    if (isDesktop) {
      const bl = $('brandLogo');
      bl.style.backgroundImage = 'url("' + BASE + 'assets/logos/museum.png")';
      bl.classList.add('logo-only');
    }

    buildHallNav();
    buildGrid();
    buildCrashCards();

    $('searchInput').addEventListener('input', function (e) {
      keyword = e.target.value.trim();
      refreshList();
    });

    document.querySelectorAll('.vs-btn').forEach(function (b) {
      b.addEventListener('click', function () { setView(b.dataset.view); });
    });

    const qv = new URLSearchParams(location.search).get('view');
    if (qv === 'timeline') setView('timeline');

    $('btnBack').addEventListener('click', backToLobby);
    $('btnNote').addEventListener('click', function () {
      const p = $('notePanel');
      p.hidden = !p.hidden;
    });
    $('noteClose').addEventListener('click', function () { $('notePanel').hidden = true; });

    document.addEventListener('keydown', keyRouter, true);

    tick();
    setInterval(tick, 20000);

    setTimeout(function () { document.body.classList.remove('booting'); }, 60);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
