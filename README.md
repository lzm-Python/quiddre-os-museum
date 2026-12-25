# 世界操作系统全史博物馆

一个可以点进去「开机」的系统博物馆。原生 HTML/CSS/JS + Electron，100 件展品，鼠标点开任意一台，就进到那台机器的桌面里。

## 下载 Windows 安装版

不用装 Node，直接下安装包：**https://github.com/lzm-Python/quiddre-os-museum/releases/latest**

安装包名 `os-museum-<版本>-win-setup.exe`（1.0.0 为 81.6 MB）。每个 Release 正文里都写了对应的 SHA-256，下完可以核对一下。

## 网页版（不用装，打开就逛）

**https://lzm-python.github.io/quiddre-os-museum/**

纯静态站点，GitHub Pages 免费托管，`docs/` 就是站点根。改完 `src/` 里的代码后跑一句 `pwsh -File tools/build-web.ps1` 重新生成 `docs/`，提交就自动发布。

本地预览：`node tools/serve-web.js`，然后打开 `http://127.0.0.1:8787/`。

网页版和 exe 的差别只有两处：不加载厂商 Logo（避免商标素材在公开网页上直接使用），也没有 Electron 外壳；展品、桌面、开始菜单、手机和诺基亚外壳全都一样。

## 直接运行（开发预览）

```
npm install
npm start
```

## 打包成 exe

双击根目录的 `打包.bat`，成品输出到 `dist\`。只想把现成的安装包搬到桌面，双击 `发送到桌面.bat` 即可。

## 进去之后怎么玩

- 大厅：100 台机器按展厅分类，顶部可搜索系统名、厂商、年份。
- 点任意卡片 → 开机动画 → 进入该系统的硬件外壳。
- 桌面系统（Windows / macOS / Linux / 各类桌面发行版）：单击桌面图标弹出资源管理器窗口，窗口可拖动、可最大化、可点右上角关闭；左下角开始按钮弹出该系统的开始菜单（Win10 是三栏毛玻璃、XP 是 Luna 双栏、95 是经典灰菜单）。
- 手机系统：刘海屏外壳，桌面图标网格 + 底部 Dock，点图标进入应用页，左上角返回。
- 诺基亚：直板机外壳 + 实体键盘，屏幕内是九宫格菜单与软键。
- 终端系统（MS-DOS、CP/M 等）：屏幕就是命令行，可直接敲 `dir`、`cls`、`ver`、`help`。
- 小游戏：Windows 3.1 / 95 / 98 / XP 的桌面与开始菜单里有「扫雷」「纸牌」「画图」。扫雷是 9×9 十雷、首点必安全、右键插旗；纸牌是可通关的 Klondike（点牌选中，再点目标堆，双击直接送上家）；画图有 16 色、三档笔宽、橡皮和清空。3.1 没有开始菜单，从「程序管理器 → 游戏」组里打开。
- 故障馆：大厅底部固定四台「停机现场」——Windows 98 蓝屏、System 1.0 Sad Mac、Linux 2.6 Kernel Panic、AmigaOS 1.3 Guru Meditation。点开进入展台，屏幕里就是当年的崩溃原样，点屏幕等于按任意键重启，右上角「史料卡」写这四种崩溃各自的来历。
- 两种看法：右上角「网格 / 时间轴」切换。「网格」是一台一卡，适合慢慢逛；「时间轴」把 1973—2024 铺成横向年表，一年一列、机器按发布年落位，列顶标出五个分期（命令行与图形萌芽、图形界面成型、互联网与多媒体、移动与触屏、扁平与生态），方向键或横向滚动换年代，点任意一台照样开机。想在链接里直接进时间轴，加 `?view=timeline`。

## 目录结构

```
os-museum/
├─ main.js                 Electron 主进程
├─ preload.js              按展厅读取 data/systems/*.json 合并，注入渲染进程与 isElectron 标记
├─ data/systems/           100 件展品数据，按展厅分 8 个 JSON（唯一数据源）
├─ src/
│  ├─ index.html
│  ├─ app.js               大厅、筛选、进入展品、开机动画
│  ├─ desktop.js           外壳 / 窗口管理器 / 任务栏 / 开始菜单 / 手机 / 诺基亚 / 终端
│  └─ styles/
│     ├─ base.css          博物馆建筑自身 UI
│     ├─ shells.css        显示器、手机、直板机三种硬件外壳
│     └─ skins.css         59 种系统外观变量
├─ assets/
│  ├─ wallpapers/          真实壁纸，命名规则见运行 node tools/gen-manifest.js 生成的素材清单
│  ├─ icons/<系统id>/       该系统自己的图标（PNG 真图优先，缺失时用同名 SVG）
│  ├─ logos/               厂商 Logo
│  └─ manifest.json        机器可读的素材索引
├─ docs/                   网页版构建产物（GitHub Pages 用它发布，勿手改）
└─ tools/
   ├─ gen-manifest.js      改了展品数据之后重新生成素材清单
   ├─ gen-wallpapers.js    给缺壁纸的展品按年代模板生成 SVG 底图
   ├─ gen-icons.js         给缺图标的系统按外壳风格生成 SVG 图标
   ├─ build-web.ps1        重新生成 docs/ 网页版
   └─ serve-web.js         本地起静态服务预览网页版
```

## 素材规则

- 壁纸以该系统真实的默认壁纸为准；仓库里暂缺图的机器，用 `tools/gen-wallpapers.js` 按年代气质程序生成 SVG 示意底图（点阵、Aero 斜光、Metro 色块、Bloom 柔光、Aqua 光带等模板），这类底图是**复刻示意**，不是厂商原图，界面上不冒充真实截图。
- 图标优先用 `assets/icons/<系统id>/<图标名>.png` 真图；没有真图时，`tools/gen-icons.js` 按外壳风格生成同名 `.svg`（立体灰、像素黑白、Aqua 高光、现代扁平、诺基亚浅底五种），代码会先试 PNG 再退回 SVG。
- 数据里带 `solid` 底色的系统（Windows 1.x / 2.x、NT 4.0、95、98、3.x）：它们当年桌面本来就是纯色，直接保留纯色，不另配图。
- 缺少图片时，界面会显示「缺失素材」并写出期望路径，不会伪装成真实壁纸。
- 所有引用都是相对路径（`assets/wallpapers/winxp_bliss.jpg`），没有任何外部链接。
- 素材清单不入库，需要时跑 `node tools/gen-manifest.js` 在本地生成（它同时更新 `assets/manifest.json`）。

## 双端差异

- 网页端：不显示厂商 Logo（避免商标素材在浏览器里直接暴露）。
- exe 里：卡片、开机画面、任务栏开始按钮都会加载真实厂商 Logo。

判断依据是 `window.museumHost.isElectron`，由 preload 注入。

## 验收截图

`shots/` 里是脚本自动跑出来的运行画面（无 GIF、无手绘）：大厅、Win10 开始菜单、Win10 资源管理器窗口、XP、Win95、macOS、iOS、诺基亚 S60、MS-DOS。改完代码想复查，跑 `npx electron snap.js` 会覆盖重拍。

## 加一件新展品

1. 在 `data/systems/` 对应展厅的 JSON 里追加一条，字段照抄现有条目。
2. `node tools/gen-manifest.js` 重新生成素材清单。
3. 把壁纸和图标放进清单里写的路径。

`skin.chrome` 决定窗口长什么样，可用的值：`terminal win1 win31 win2000 win95 winxp aero win8 win10 win11 wp7 wp macclassic platinum aqua aqua-flat macos ios1 ios3 ios6 ios7 ios17 android-old android-holo android-kk android-material android10 android14 chromeos miui hyperos oneui coloros harmony deepin yunos kde gnome unity tiled gnome-dark mint steam symbian symbian3 maemo meego asha alto amiga riscos wps next beos irix cde photon rio`。
