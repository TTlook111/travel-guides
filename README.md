<div align="center" markdown="1">

# 旅行指南 · travel-guides

### 国内：稻城亚丁　·　漠河　·　新疆　·　九寨沟　·　香格里拉·梅里　·　额济纳　·　西藏阿里·珠峰　·　林芝桃花　·　新疆伊犁　·　元阳梯田　｜　国外：瑞士　·　挪威　·　希腊

亲手整理的交互式旅行攻略，把「什么时候去、怎么走、看什么、要准备什么」讲清楚。
按 **国内 / 国外** 分区，国外按 **国家 → 具体地点** 组织。

静态 HTML / CSS / JavaScript　·　无需构建　·　首页 Three.js 地貌按需初始化

新版「山海底片」保留 13 个目的地页面及其章节链接。首页三幕由读者手动切换，3D 地貌是艺术示意，不用于导航。WebGL 不可用时显示静态等高线。第三方 Three.js 许可证见 [THREE-LICENSE.txt](assets/atlas/vendor/THREE-LICENSE.txt)。

**本地预览：** 在仓库根目录运行 `python -m http.server 8000`，访问 `http://localhost:8000/`。也可直接双击 `index.html`。如需更新地貌代码，可运行 `npx esbuild assets/atlas/relief.js --bundle --minify --format=iife --target=es2020 --legal-comments=inline --outfile=assets/atlas/relief.bundle.js`；普通预览和 GitHub Pages 部署无需执行构建。

![type](https://img.shields.io/badge/type-静态网页-444?logo=html5&logoColor=white)
![dependencies](https://img.shields.io/badge/dependencies-无-success)
![build](https://img.shields.io/badge/build-不需要-success)
![language](https://img.shields.io/badge/language-中文-red)
![pages](https://img.shields.io/badge/GitHub-Pages-222?logo=github)

</div>

---

## 快速入口

| 页面 | 说明 | 在线地址 |
| :--- | :--- | :--- |
| 门户首页 | 国内篇 / 国外篇两大入口 | https://ttlook111.github.io/travel-guides/ |
| 国内篇 | 10 个国内目的地总览 | https://ttlook111.github.io/travel-guides/china/ |
| 国外篇 | 按国家进入 | https://ttlook111.github.io/travel-guides/abroad/ |

---

# 国内篇

## 目的地

### 1. 稻城亚丁

> 蓝色星球上的最后一片净土 · 三神山与三海子的雪域秘境

[![稻城亚丁](daocheng-yading/assets/hero.jpg)](https://ttlook111.github.io/travel-guides/daocheng-yading/)

| 项目 | 说明 |
| :--- | :--- |
| 位置 | 四川甘孜 · 香格里拉镇，国家 5A 级景区 |
| 建议时长 | 景区内 2 天；长线最高点 4700 m · 五色海 |
| 最佳窗口 | 9 月下旬 – 10 月上旬 |
| 攻略涵盖 | 先到香格里拉镇，再分「短线 / 长线」进山；四季景观对比；门票交通、高原反应与装备清单 |

**[在线预览](https://ttlook111.github.io/travel-guides/daocheng-yading/)**　·　**[源码目录](daocheng-yading/)**

---

### 2. 漠河

> 一路向北 · 漠河与大兴安岭

[![漠河](mohe-travel/assets/hero_aurora.jpg)](https://ttlook111.github.io/travel-guides/mohe-travel/)

| 项目 | 说明 |
| :--- | :--- |
| 位置 | 中国最北 · 大兴安岭北麓，先到哈尔滨再一路向北 |
| 路线 | 3 天 2 晚 · 寻北经典线 |
| 最佳季节 | 首选 9 月中下旬 – 10 月初金秋；12 – 2 月极致冰雪、极光概率相对更高；6 – 8 月避暑与极昼 |
| 攻略涵盖 | 漠河与大兴安岭的关系、交通方式、3 天 2 晚经典线、四季四种模样、最佳月份选择、出发前提醒 |

**[在线预览](https://ttlook111.github.io/travel-guides/mohe-travel/)**　·　**[源码目录](mohe-travel/)**

---

### 3. 新疆

> 新疆不是一个景点，而是一整个大陆的缩影 —— 什么时候去，决定了你能看见什么

[![新疆](xinjiang-travel/assets/hero-sayram-lake.jpg)](https://ttlook111.github.io/travel-guides/xinjiang-travel/)

| 项目 | 说明 |
| :--- | :--- |
| 区域格局 | 北疆看风景，南疆看人文 |
| 最佳时间 | 如果只能选一个时间：**9 月**；十二个月对应四种完全不同的新疆 |
| 路线规划 | 第一次去按六步走；三条经典环线，对号入座 |
| 攻略涵盖 | 南北疆差异、十二个月季节历、最佳月份对比、三条经典环线、行前关键提醒 |

**[在线预览](https://ttlook111.github.io/travel-guides/xinjiang-travel/)**　·　**[源码目录](xinjiang-travel/)**

---

### 4. 九寨沟

> 九寨归来不看水 · 一百零八个海子串起的童话世界

[![九寨沟](jiuzhaigou-guide/assets/hero.jpg)](https://ttlook111.github.io/travel-guides/jiuzhaigou-guide/)

| 项目 | 说明 |
| :--- | :--- |
| 位置 | 四川阿坝藏族羌族自治州 · 九寨沟县，世界自然遗产、国家 5A 级景区 |
| 建议时长 | 3 天 2 晚；沟内 1 日精华，三条主沟呈「Y」字形铺展 |
| 最佳窗口 | **9 月下旬 – 10 月中旬**，10 月 15 日前后一周彩林最盛、海子最蓝 |
| 攻略涵盖 | 三天两晚行程与「先上后下」游览顺序、四季景观对比、门票预约与交通、高反装备与拍照机位 |

**[在线预览](https://ttlook111.github.io/travel-guides/jiuzhaigou-guide/)**　·　**[源码目录](jiuzhaigou-guide/)**

---

### 5. 香格里拉 · 梅里雪山 / 雨崩

> 心中的日月，与雪山深处「不去天堂，就去雨崩」的徒步秘境

[![香格里拉·梅里](shangri-la-meili-guide/assets/hero.jpg)](https://ttlook111.github.io/travel-guides/shangri-la-meili-guide/)

| 项目 | 说明 |
| :--- | :--- |
| 位置 | 云南迪庆 · 香格里拉市至德钦县，卡瓦格博峰 6740 m 为云南第一高峰 |
| 建议时长 | 7 天 6 晚；香格里拉人文湖泊 2–3 天 + 飞来寺金山 + 雨崩徒步 |
| 最佳窗口 | **10 月中旬 – 11 月中旬**，日照金山概率最高、彩林金秋；次选 5 月中下旬杜鹃花海 |
| 攻略涵盖 | 7 天 6 晚行程与海拔适应动线、神瀑 / 冰湖两条徒步线对比、四季与 12 个月适宜度 + 日照金山概率、门票交通、高反与装备贴士 |

**[在线预览](https://ttlook111.github.io/travel-guides/shangri-la-meili-guide/)**　·　**[源码目录](shangri-la-meili-guide/)**

---

### 6. 内蒙古 · 额济纳旗

> 一年只美二十天 · 三千年金色胡杨与大漠童话

[![额济纳](ejina-guide/assets/hero.jpg)](https://ttlook111.github.io/travel-guides/ejina-guide/)

| 项目 | 说明 |
| :--- | :--- |
| 位置 | 内蒙古阿拉善盟 · 额济纳旗，集散地为达来呼布镇，世界仅存三大原始胡杨林之一 |
| 建议时长 | 4 天 3 晚；胡杨林一道桥至八道桥一整天 + 居延海日出 + 黑城怪树林 |
| 最佳窗口 | **10 月 5 – 15 日金色巅峰约 11 天**；官方口径 10/4 前后进入最佳期、10/22 前后结束，全年观赏期约 24 天 |
| 攻略涵盖 | 三种抵达方式、一道桥→八道桥序列、4 天 3 晚行程、河西走廊大环线、四季与 12 个月双指数、门票与防风沙贴士 |

**[在线预览](https://ttlook111.github.io/travel-guides/ejina-guide/)**　·　**[源码目录](ejina-guide/)**

---

### 7. 西藏阿里 · 珠峰 / 冈仁波齐

> 无阿里，不西藏 —— 望世界第一高峰，转四教共尊的世界中心

[![西藏阿里](tibet-ali-guide/assets/hero.jpg)](https://ttlook111.github.io/travel-guides/tibet-ali-guide/)

| 项目 | 说明 |
| :--- | :--- |
| 位置 | 西藏西部阿里地区（平均海拔 4500 m+）与日喀则定日县珠峰，沿 G219 南线西进 |
| 建议时长 | 南线 8–10 天；阿里大北线环线 13–16 天；飞阿里短线 5–7 天 |
| 最佳窗口 | **9 月中 – 10 月中**最稳；马年 / 萨嘎达瓦节选 5 月中下旬 |
| 攻略涵盖 | 南线 / 大北线 / 飞阿里三线对比、10 天行程时间轴、冈仁波齐转山三日 / 两日、四季 12 个月双指数、边防证门票、高反装备 |

**[在线预览](https://ttlook111.github.io/travel-guides/tibet-ali-guide/)**　·　**[源码目录](tibet-ali-guide/)**

---

### 8. 西藏 · 林芝桃花

> 雪域江南 —— 雪山之下，中国最美的春天只开一次

[![林芝桃花](linzhi-peach-guide/assets/hero.jpg)](https://ttlook111.github.io/travel-guides/linzhi-peach-guide/)

| 项目 | 说明 |
| :--- | :--- |
| 位置 | 西藏东南部林芝市，雅鲁藏布江中下游，平均海拔仅约 2900 m，高反轻、雪域江南 |
| 建议时长 | 6 天 5 晚；嘎拉村 + 大峡谷索松村 + 波密桃花沟 + 巴松措，可串拉萨 |
| 最佳窗口 | **3 月 25 日 – 4 月 10 日雪山桃花同框黄金期**；桃花随海拔梯度开放，波密最早、工布江达最晚 |
| 攻略涵盖 | 三种抵达方式、四大赏花地花期梯度甘特图、6 天 5 晚行程、拉萨圣湖大环线、四季 12 个月双指数、门票高反与装备 |

**[在线预览](https://ttlook111.github.io/travel-guides/linzhi-peach-guide/)**　·　**[源码目录](linzhi-peach-guide/)**

---

### 9. 新疆 · 伊犁

> 塞外江南 —— 薰衣草与草原花海的夏天

[![新疆伊犁](yili-guide/assets/hero.jpg)](https://ttlook111.github.io/travel-guides/yili-guide/)

| 项目 | 说明 |
| :--- | :--- |
| 位置 | 新疆西部天山河谷，集散地伊宁市海拔约 660 m、高反轻，赛里木湖、那拉提、喀拉峻、霍城薰衣草 |
| 建议时长 | 7 天 6 晚逆时针环线；赛湖 + 两大草原 + 霍城薰衣草 + 昭苏油菜花 |
| 最佳窗口 | **6 月中下旬 – 7 月中旬（约 6/20 – 7/10）**；4 月杏花、7 月昭苏油菜花，独库 / 伊昭公路约 6 月中通车 |
| 攻略涵盖 | 三种抵达方式、六大花事追花时间轴、7 天 6 晚行程、四季 12 个月双指数、门票交通与装备贴士 |

**[在线预览](https://ttlook111.github.io/travel-guides/yili-guide/)**　·　**[源码目录](yili-guide/)**

---

### 10. 云南 · 元阳梯田

> 大地天空之镜 —— 灌水期的千年梯田与云海

[![元阳梯田](yuanyang-terraces-guide/assets/hero.jpg)](https://ttlook111.github.io/travel-guides/yuanyang-terraces-guide/)

| 项目 | 说明 |
| :--- | :--- |
| 位置 | 云南红河州元阳县，集散地新街镇海拔约 1600 m、高反轻，红河哈尼梯田为世界文化遗产 |
| 建议时长 | 4 天 3 晚；多依树日出、坝达/老虎嘴日落、爱春蓝梯田，可串建水古城 |
| 最佳窗口 | **12 月 – 次年 2 月镜面云海（1、2 月尤佳）**；灌水期 11 月–次年 4 月，9–10 月金黄丰收 |
| 攻略涵盖 | 三种抵达方式、梯田年历光影时间轴、4 天 3 晚行程、四季 12 个月双指数、门票交通与拍摄贴士 |

**[在线预览](https://ttlook111.github.io/travel-guides/yuanyang-terraces-guide/)**　·　**[源码目录](yuanyang-terraces-guide/)**

---

# 国外篇

> 按国家进入，再看具体地点。尚未完成的国家不在页面中出现。

### 瑞士 · Switzerland

> 阿尔卑斯的脊梁 —— 雪山、湖泊、森林与红色小火车

[![瑞士](abroad/switzerland/assets/ch-matterhorn.jpg)](https://ttlook111.github.io/travel-guides/abroad/switzerland/)

| 项目 | 说明 |
| :--- | :--- |
| 区域 | 采尔马特 / 少女峰地区 / 阿莱奇冰川 / 因特拉肯两湖 / 龙疆与卢塞恩 / 日内瓦湖区 / 恩加丁，共 7 大区域 |
| 路线 | 8 天 7 晚经典环线；10 天 9 晚全景升级版（含冰川快车、伯尔尼纳快车） |
| 最佳月份 | **综合首推 9 月**；暑期选 6 月下旬，滑雪选 2–3 月 |
| 攻略涵盖 | 7 大地点详解、火车环线逐日时间轴、四季景色、逐月推荐评分、签证 / 通票 / 预算实用贴士 |

**[在线预览](https://ttlook111.github.io/travel-guides/abroad/switzerland/)**　·　**[源码目录](abroad/switzerland/)**

---

### 挪威 · Norway

> 峡湾与极光之国 —— 深邃峡湾、海上公路与北极光

[![挪威](abroad/norway/assets/no-reine.jpg)](https://ttlook111.github.io/travel-guides/abroad/norway/)

| 项目 | 说明 |
| :--- | :--- |
| 区域 | 松恩 / 盖朗厄尔峡湾、三大奇石、大西洋海上公路、特罗姆瑟、罗弗敦群岛等，共 10 大区域 |
| 路线 | 10 天峡湾经典线；7 天极光专线 |
| 最佳月份 | **峡湾首推 7 月**；极光季 9 月起、9 月下旬 – 3 月 |
| 攻略涵盖 | 10 大地点详解、峡湾 / 极光逐日时间轴、四季景色、逐月推荐评分、签证 / 交通 / 预算实用贴士 |

**[在线预览](https://ttlook111.github.io/travel-guides/abroad/norway/)**　·　**[源码目录](abroad/norway/)**

---

### 希腊 · Greece

> 爱琴海蓝白之境 —— 众神的遗址、悬崖日落与星罗棋布的岛屿

[![希腊](abroad/greece/assets/gr-oia.jpg)](https://ttlook111.github.io/travel-guides/abroad/greece/)

| 项目 | 说明 |
| :--- | :--- |
| 区域 | 雅典 / 圣托里尼 / 米克诺斯 / 克里特 / 扎金索斯 / 梅黛奥拉 / 德尔斐 / 纳夫普利奥 / 米洛斯 / 罗德岛，共 10 大区域 |
| 路线 | 8 天经典双岛；12 天全景深度 |
| 最佳月份 | **综合首推 9 月（尤其上中旬）**；次选 5 月下旬 – 6 月、10 月上中旬 |
| 攻略涵盖 | 10 大地点详解、两条路线逐日时间轴、四季景色、逐月推荐评分、签证 / 跳岛 / 预算实用贴士 |

**[在线预览](https://ttlook111.github.io/travel-guides/abroad/greece/)**　·　**[源码目录](abroad/greece/)**

---

## 仓库结构

```text
travel-guides/
├── index.html               门户首页（国内篇 / 国外篇入口）
├── china/
│   └── index.html           国内篇总览（10 个目的地）
├── abroad/
│   ├── index.html           国外篇总览（按国家）
│   ├── switzerland/         瑞士攻略
│   │   ├── index.html
│   │   └── assets/
│   ├── norway/              挪威攻略
│   │   ├── index.html
│   │   └── assets/
│   └── greece/              希腊攻略
│       ├── index.html
│       └── assets/          希腊配图
├── daocheng-yading/         稻城亚丁攻略
│   ├── index.html
│   └── assets/
├── mohe-travel/             漠河攻略
├── xinjiang-travel/         新疆攻略
├── jiuzhaigou-guide/        九寨沟攻略
├── shangri-la-meili-guide/  香格里拉·梅里雪山/雨崩攻略
├── ejina-guide/             内蒙古·额济纳旗攻略
├── tibet-ali-guide/         西藏阿里·珠峰/冈仁波齐攻略
├── linzhi-peach-guide/      西藏·林芝桃花攻略
├── yili-guide/              新疆·伊犁薰衣草草原攻略
├── yuanyang-terraces-guide/ 云南·元阳梯田攻略
├── .gitignore
└── README.md
```

## 本地浏览

**方式一：** 浏览器打开根目录 `index.html`（门户首页），无需任何环境。

**方式二：** 在仓库根目录启动静态服务器：

```bash
python -m http.server 8000
```

然后访问 http://localhost:8000/ ，从门户进入；国内各页位于对应目录、国外页位于 `abroad/`。

## 部署到 GitHub Pages

1. 打开仓库 **Settings → Pages**；
2. **Source** 选择 **Deploy from a branch**，分支选 **main** / **(root)**，点击 **Save**；
3. 等待 1 – 2 分钟即可访问。门户地址：https://ttlook111.github.io/travel-guides/

## 说明

- 所有页面均为纯静态页面，无后端、无框架、无构建步骤；
- 图片全部使用 `assets/...` 相对路径引用，整个文件夹离线拷贝也能正常浏览；
- `_shots/`、`_parts/` 是制作过程中的预览截图与中间文件，已通过 `.gitignore` 排除；
- 添加新国家：在 `abroad/` 下新建国家目录，并在 `abroad/index.html` 增加入口卡片；
- 仓库暂未添加开源协议，默认保留所有权利。

### E10 互动路线

门户「地形之外」用滚动把同一条路线从航拍过渡到示意图。路线区域可拖动进度、点选地图或使用键盘方向键、Home、End；切换季节只改变当前站的提醒。示意图不适合作为驾驶导航。保留 13 个攻略入口、原有路径和原章节；关闭动态效果时仍可直接进入路线并选择停靠点。

### 全站「地形之外」

首页的罗弗敦路线可拖动、点选停靠点并切换季节。国内和国外目录各有独立的风景筛选和目的地预览。13 份攻略均有新封面、章节预览、四季图鉴和上一篇/下一篇；点击预览会进入原章节。现有路径和章节锚点照常可访问。交互支持鼠标、触屏、键盘和减少动态效果设置；无需构建，仍可直接打开 `index.html`。

### 罗弗敦照片与地形来源

- 首页雷讷湾全景来自 [Siegfried Rabanser / Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Blick_vom_Reinebringen.jpg)，原图 18,101 × 6,221；网站派生文件有裁切与 WebP 压缩，沿用 [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/)。
- 哈姆诺伊照片来自 [Henrique Pinto / Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Lofoten_-1_Hamn%C3%B8y,_Lofoten,_Norway_2024-08-22_Henrique_Pinto_(Flickr_public_domain).jpg)，CC0；网站版本裁切与压缩。
- 公开高程 © Kartverket（经 [Mapzen/AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/)）；道路地图 © [Kartverket Topografisk Norgeskart](https://data.norge.no/en/data-services/68959b9b-1e1e-3ec3-b532-d2dbab6c1ced/topografisk-norgeskart-wms)。E10 线路为 [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) 数据经 OSRM 路由、简化和投影。3D 视图为真实高程网格，垂直起伏有所夸张；所有视图都不能代替导航或实时路况。
- 普通浏览无需构建；修改 Three.js 地形代码后可运行 `npx esbuild assets/e10/terrain3d.js --bundle --minify --format=iife --target=es2020 --legal-comments=inline --outfile=assets/e10/terrain3d.bundle.js`。

### 旅行图鉴内页
国内和海外目录可以按地名搜索、按景观筛选，点击照片预览或直接打开攻略。目录缩略图由已有封面生成，预览仍使用各攻略的原始封面图片。13 篇攻略保留原内容和章节链接；新增全景封面、章节直达入口、按天查看行程和可用键盘翻页的沿途相册。

### 专题编辑与图片授权

国内、海外目录先展示精选故事，仍可直接进入全部目的地。稻城用海拔剖面比较两条路线；挪威用真实沿岸地形和 E10 路径串起四站。稻城海拔图是路线示意，不是导航图。

- 央迈勇：[原片 / Darren Peets](https://commons.wikimedia.org/wiki/File:Yading_Jampelyang-Yangmaiyong.jpg)，[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)。仓库 WebP 由原片等比缩放、压缩；网页按视口裁切。
- 珍珠海：[原片 / rheins](https://commons.wikimedia.org/wiki/File:%E7%8F%8D%E7%8F%A0%E6%B5%B7%28%E5%8D%93%E7%8E%9B%E6%8B%89%E9%94%99%29_-_Pearl_Lake_-_2012.10_-_panoramio.jpg)，[CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)。仓库 WebP 由原片等比缩放、压缩；网页按视口裁切。
- 牛奶海：[原片 / Izeberg007](https://commons.wikimedia.org/wiki/File:Yading_National_Park_Milk_Lake.jpg)，[CC0 1.0](https://creativecommons.org/licenses/zero/1.0/)。仓库 WebP 由原片等比缩放、压缩；网页按视口裁切。
- 萨克里索伊：[原片 / Svein-Magne Tunli](https://commons.wikimedia.org/wiki/File:Sakris%C3%B8y_Lofoten_Islands_tunliweb_landscape.jpg)，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。仓库 WebP 由原片等比缩放、压缩；网页按视口裁切。
- 奥镇 Å：[原片 / Robert Anders](https://commons.wikimedia.org/wiki/File:%C3%85_i_Lofoten_%2828869940126%29.jpg)，[CC BY 2.0](https://creativecommons.org/licenses/by/2.0/)。仓库 WebP 由原片等比缩放、压缩；网页按视口裁切。

### 世界航图

首页以 13 份已发布攻略为地图目录。目的地经纬度写在首页的攻略链接上：同一条链接给地球、登机牌及静态目录使用。区域型攻略采用代表地点，不标记个人到访，不表示实际航班。飞机沿球面最短弧绘制示意轨迹；关闭动效、纹理加载失败或不支持 WebGL 时仍可打开攻略。原罗弗敦 E10 专题保留在首页的 `#e10`。

地球底图为 NASA Goddard Space Flight Center 的 [Blue Marble](https://science.nasa.gov/earth/earth-observatory/the-blue-marble-true-color-global-imagery-at-1km-resolution/)，图像由 Reto Stöckli 制作，Robert Simmon 完善，使用[经 Wikimedia Commons 留存的 2048 × 1024 版本](https://commons.wikimedia.org/wiki/File:Land_shallow_topo_2048.jpg)；网站版本有压缩、着色和投影改动。未叠加行政边界，不作导航用途。


#### 世界航图取点来源

下表为 WGS 84 十进制度（纬度、经度），仅供全球览图。图钉挤在一起时，只移动可点击的标签，通过引线接回原坐标，飞机落点不变。

| 攻略 | 地图标注 | 纬度 | 经度 |
| --- | --- | ---: | ---: |
| 稻城亚丁 | [稻城亚丁游客中心](https://www.openstreetmap.org/node/6440420885) | 28.53960 | 100.31543 |
| 漠河 | [漠河城区](https://www.geonames.org/2035730/mohe.html) | 52.97097 | 122.53052 |
| 新疆 | [喀什城区](https://www.geonames.org/1280849/kashgar.html) | 39.46718 | 75.98675 |
| 九寨沟 | [九寨沟沟口游客中心](https://www.openstreetmap.org/node/11395695123) | 33.26895 | 103.91677 |
| 梅里雪山 | [卡瓦格博峰](https://www.openstreetmap.org/node/3213727594) | 28.43940 | 98.68438 |
| 额济纳 | [达来呼布镇](https://www.openstreetmap.org/node/1957359433) | 41.96981 | 101.05969 |
| 西藏阿里 | [冈仁波齐峰](https://www.openstreetmap.org/node/250954728) | 31.06784 | 81.31193 |
| 林芝 | [林芝城区](https://mapcarta.com/39371094) | 29.64890 | 94.35510 |
| 伊犁 | [伊宁市](https://www.geonames.org/1529435/ghulja.html) | 43.91515 | 81.32151 |
| 元阳梯田 | [多依树观景台](https://www.openstreetmap.org/node/2268893319) | 23.09192 | 102.79474 |
| 瑞士 | [因特拉肯](https://www.geonames.org/2660253/interlaken.html) | 46.68387 | 7.86638 |
| 罗弗敦 | [雷讷村](https://lokalhistoriewiki.no/wiki/Reine) | 67.93241 | 13.08874 |
| 希腊 | [雅典](https://www.geonames.org/264371/athens.html) | 37.98376 | 23.72784 |

### 地图与攻略同屏

首页的 13 个标注都在同一个全球地图上，不按国内、国外切换地图。全球视图的地区路牌只是缩放入口，放大后仍按原坐标显示各目的地；旧的两个目录保留，供直接查攻略。搜索结果可选地图标注或直接读正文。

落地旁栏为每个目的地提供与正文相同的章节链接；九寨沟的三沟示意、林芝花期梯度、瑞士铁路环线摘要用于快速选择，不替代实际导航、当年花期或车次。罗弗敦复用现有 Kartverket 地形和 E10 道路线，`#place-norway/reine` 等地址可以恢复具体停靠站。攻略的旧路径与章节锚点不变。移动端在球面纵滑仍能翻页，横拖转动地球。
