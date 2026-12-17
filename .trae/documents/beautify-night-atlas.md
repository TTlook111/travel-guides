# 地形之外 · 前端精细化（首页地球 + 弹窗 + 二级页面）

## Context

首页地球目前是全屏四边形片元着色器（`assets/globe/globe.js` 的 `createRenderer()` 485-596），存在明显粗糙感：球体轮廓硬边 + `antialias:false` 锯齿、太阳方向固定在屏幕空间（转球时亮面不动）、陆地靠"蓝色优势"判海（冰雪/沙漠易误判）、无起伏与夜面、细节贴图硬切换、像素预算把 DPR 压低导致模糊、路牌标签默认 `opacity:0` 缩放时闪烁。浮层（`.atlas-peek` / `.world-pass` / `.field-reading` / `.field-coast` / `.night-flight-readout`）与 13 篇攻略 + 2 个目录页各自为政，token 有三套互相覆盖（`site.css` / `journey.css` / `fieldbook.css`），缺少统一间距与字号刻度，观感粗糙。

目标：**延续现有「夜间航图」语言**（深蓝夜空 + 暖纸卡片 + 橙色信号），把地球做到着色器级精细，把所有浮层和二级页面统一到一套精致的设计系统。改动直接在 `main` 工作区进行，不自动提交/推送。

## 硬约束（不可破坏）

- `.world [hidden]{display:none!important}`（`globe.css:2`）：所有显隐走 `hidden` 属性，**不要给这些元素写 `display`**。
- 不要给 `.world-map` 设 `inert`（`globe.js:683/719/797` 会自锁）；只对 `.world-pass` / `.world-nav` 设。
- 保留 JS 契约：`.world-pin` / `.is-west` / `.map-label` / `aria-pressed` / `aria-expanded` / `aria-controls="atlas-peek"`；`.atlas-peek` 的 `hidden` / `.reveal` / `data-side` / `--peek-arrow`；`world` 的 `data-field-mode` / `data-field-phase` / `is-map-close` / `arrival-sequence` / `atlas-aligning`；`#world-viewport` 的 `data-stage` / `data-renderer` / `data-texture`；`--flight-progress`；`window.fieldAtlas`。
- 二级页面：保留全部页面地址、章节锚点、深链（`#place-norway/reine` 等）、`journey.js` / `fieldbook.js` / `expedition.js` / `atlas.js` 依赖的 class 与 data 属性、`view-transition-name:field-<slug>`。
- 新增第三方素材必须登记 `docs/sources.md`。

## 环境事实（已验证）

- 本机 **无 python / magick / cwebp**，有 node v20 + npm（registry 可达）。图片处理用临时目录（仓库外）`npm i sharp` 脚本；预览用 node 静态服务器（`npx --yes serve@14 -l 8000 .` 或临时脚本）。
- 网络：Wikimedia Commons 可达；NASA `eoimages.gsfc.nasa.gov` 20s 超时。候选素材（Commons）：
  - 夜光 `File:Earth lights lrg.jpg` 4800×2400
  - 云层 `File:Earth-clouds.png` 2048×1024
  - 高程 `File:World elevation map.png` 21600×10800
  - 下载后**必须先检查内容是否适用**（灰度/高程语义/投影）；不适用则回退到程序化方案，不阻塞交付。

## 阶段 1 · 地球着色器精修（最高风险，先做）

文件：`assets/globe/globe.js`（fs 492-536、`createRenderer` 485-596、`requestDetail` 597-616、`resize` 617-624）、`assets/globe/orbital-renderer.js`。

1. **双路径保持有效**：fs 维持 GLSL ES 1.00 语法（WebGL2 也接受），不使用 `texture()` / `dFdx` / `textureGrad`；新增 sampler 全部显式 unit（WebGL1 用 `activeTexture` + `uniform1i`，three 路径同步加 uniforms 键），总数 ≤ 6；**每个新 sampler 未就绪前先绑 1×1 占位纹理**，权重 uniform 为 0。
2. **太阳随地球自转**：删掉 525 行屏幕空间常量，改 `uniform vec3 sunDir`，`paint()` 由 JS 用现有 `vector(lat,lon)` 传入；`lambert=dot(world,sunDir)`；晨昏线 `smoothstep(-.18,.42,lambert)` + 暖色晨昏带。
3. **大气与轮廓**：删除 506 行 `discard` 与 509-512 的早退分支，全程输出非预乘 alpha；用 `uniform float pixelScale`（=1/屏幕半径像素）做解析抗锯齿 `smoothstep(1.-aa,1.+aa,d)`；外晕向阳偏青（`--voyage-ice #9cdfde`）、背阳偏深蓝；内缘散射 `pow(1.-up,3.2)`。
4. **陆地掩膜与起伏**：停用 520 行蓝色优势启发式，改采样高程/陆地灰度图（陆地 = `1.-smoothstep(.35,.65,mask)`）；沿 u/v 各偏 1 texel 采样构造扰动法线，只作用于陆地，强度约 `.55`。
5. **高光**：改 Blinn-Phong，指数 22 → 64，按 `(1.-land)` 与菲涅尔 `pow(1.-up,3.)` 调制。
6. **接缝与极点**：`cos(lat)` 下限 `.12` 防止极点拉伸爆采样；`atan` 接缝若可见，则对细节贴图改 `CLAMP_TO_EDGE` + `LINEAR`（牺牲远景 mip）验证。
7. **细节贴图交叉淡入**：`upload(image, slot)`、`paint(..., detailMix)`；`requestDetail` 保留 base 与 detail 两张纹理，600ms 淡入后再释放 base；8192 门槛收紧为 `maxTextureSize>=8192 && innerWidth>=1400 && !coarse && deviceMemory>=8`，失败链 8192 → 4096 → 保持 2048。
8. **清晰度**：WebGL1 路径加 `EXT_texture_filter_anisotropic`（上限 8），`orbital-renderer.js:33` 的 `Math.min(4,…)` 改 8；`resize()` 像素预算 3400/2400 → 4600/3200、dpr 上限 2.5（coarse 指针设备保持旧值）。
9. **新增辅助图层**（`assets/globe/aux/`，单通道灰度 WebP，**不要打包成 RGBA**）：`relief-2048.webp`、`night-2048.webp`、`clouds-2048.webp`（云层带极慢漂移偏移）；base 首帧后用 `requestIdleCallback` 串行加载，各自 600ms 淡入，失败即权重保持 0。
10. 登记 `docs/sources.md`（新增「世界航图辅助图层」小节，写明来源、尺寸、处理方式）。

## 阶段 2 · 路牌与标签

`globe.js` 46-88（创建）、`draw()` 357-452（410-434 碰撞）；CSS `globe.css:43-50`、`night-atlas.css:28-34`。

- 标签默认可见，显隐改由 `[data-label=off]` 控制并带 `.16s` 过渡，不再靠 `opacity:0` + `.map-label` 单开关。
- 用实测 `offsetWidth/offsetHeight`（`document.fonts.ready` 后重测）替换硬编码 `107×29` 碰撞框；螺旋候选距离 `[24,34,45,56]` → `[26,38,52,68]`。
- 显隐加滞回（on：`size>330 && z>.45`；off：`size<305 || z<.36`），位置变化 <3px 不写 DOM；coarse 指针设备默认全显。

## 阶段 3 · 浮层重设计

新建 `assets/globe/refine.css`，在 `index.html` 第 11 行（`voyage.css` 之后）加 `<link>`——作为最高优先级层，回滚只需删一行。

- `.world` 上补语义 token：`--card #f3efe6 / --card-2 #e8e0d4 / --card-line / --card-ink #1a2431 / --card-quiet #4f6279 / --r / --shadow / --sp-1..5 / --step--1..5`。
- `.atlas-peek`（`night-atlas.css:146-214`）：纸卡 + 顶部 2px `--signal` 线 + 16:10 照片 + kicker + serif 负字距标题 + 40px 按钮；桌面保留绝对定位与 `--peek-arrow` / `data-side`。
- 移动端（`max-width:700px,(hover:none)`）：`index.html` 在 `#atlas-peek` 前加 `<div class="peek-scrim" hidden>`；`showPreview`/`closePreview` 同步 scrim 与 `role="dialog" aria-modal="true"`，新增 focus trap（Tab/Shift+Tab 循环），点击 scrim 关闭；Escape 已由 790-795 处理、焦点归还已由 771-775 处理。
- `.world-pass`：结构类名全保留；head 细线 + 等宽编号、照片底部渐变、body 层级重排、foot 两按钮等高。
- `.field-reading` / `.field-chapters`：左侧 1px 规则线、章节行 44px、序号用 `--signal`；`.field-stops` / `.field-steps` / `.field-instrument` 按钮统一 36px 与同一描边。
- `.field-coast`：sheet 加 1px 内描边与刻度装饰，保留 `nightTerrain` 滤镜与 `field-track` / `field-station` / `field-vehicle` 类。
- `.night-flight-readout`：仪表条样式，保留 `--flight-progress` 与 GSAP 写入的 opacity/transform。
- `.voyage-reticle` 降透明度 + `mix-blend-mode:screen`；`.map-hint` 改细线胶囊。
- 升级 `dialog.journey-lightbox`（`journey.js:162-185`、`fieldbook.js:32-66`；样式 `journey.css:23`、`fieldbook.css:62-66`）到夜航语言，`::backdrop` 加 `backdrop-filter:blur(6px)`。
- 删除死 CSS：`globe.css:38-42` `.world-controls`、64-67 `.world-strip`；`field-atlas.css:61-69` `.field-find` 等；`night-atlas.css:96-100` 对应规则（`.world-option` 节点仍存在，保留其样式）。

## 阶段 4 · 二级页面设计系统

- 新建 `assets/atlas/tokens.css`：统一 `--a-bg / --a-surface-1..3 / --a-ink / --a-body / --a-muted / --a-line / --a-accent / --a-radius / --a-shadow / --a-space-1..7 / --a-step--1..5 / --a-serif / --a-sans`。
- 共享 CSS 改引用：`site.css:8-44`、`journey.css:2` 与 `:6`、`fieldbook.css:2` 三套冲突收敛为「`--j-*` 只保留各页内联 `--j-accent`，其余 `var(--a-*)`」；间距与字号改走刻度变量。
- **逐页只需改一行**：13 篇攻略 + `china/index.html` + `abroad/index.html` 的 `<head>` 加 `<link rel="stylesheet" href="../assets/atlas/tokens.css">`（目录页同为 `../assets/`）。不改页面结构、锚点、URL。
- 字体 CDN（miaoda）链接改非阻塞：`media="print" onload="this.media='all'"`，并确认 CDN 失败时回退到本地 Songti/YaHei 不破版。
- `daocheng-yading` / `abroad/norway` 的 `.exp-hero` 与 `expedition.js` 契约不动；ECharts 来源不动。

## 验证

- 启动 `npx --yes serve@14 -l 8000 .`，用浏览器截图核对：1440×900、1920×1080（地球清晰度、标签不闪、peek 左右切换）、390×844（底部 sheet、scrim、focus trap、键盘）。
- 强制 WebGL1 路径（`--disable-webgl2`）与禁用 WebGL 路径：`#world-viewport[data-renderer]` 应分别为 `webgl` / `poster`，两条都能出图。
- 缩放到 ≥1.16 观察细节贴图淡入；转到太平洋检查接缝；`prefers-reduced-motion` 下飞行直达、进度条不动。
- 走一遍完整落地流程：点路牌 → peek → 飞往 → 落地 → 挪威 local 模式 E10 四站；深链 `#place-norway/reine`。
- 15 个二级页面逐页看首屏、章节锚点、subnav spy、`view-transition`、相册弹窗。
- 回滚：阶段文件均为新增或可逆改动；`refine.css` / `tokens.css` 删 link 即完全回退；未提交前可用 `git checkout -- <file>` 还原。

## 风险

1. WebGL1 着色器编译（最高）：每加一个 uniform/sampler 就跑一次 WebGL1 回退验证。
2. 显存：8192×4096 含 mip 约 180MB，叠加多图层逼近上限 → 严格 8192 门槛 + 降级链。
3. 移动端性能：全屏 quad 每像素采样数增加 → coarse 指针设备保留旧像素预算，必要时关闭云层。
4. JS 契约：`inert` 自锁、`hidden` 语义、`--flight-progress`、`aria-expanded`、`view-transition-name` 在改动前后各跑一遍落地流程。
5. 素材不确定性：Commons 候选图可能不是灰度高程或投影不符 → 先检查，不适用就回退程序化，不阻塞阶段 2-4。
