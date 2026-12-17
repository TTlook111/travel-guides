# 地图与图片来源

本文件记录地球底图、地形、摄影、坐标和第三方授权。位置、路线和飞行转场仅用于浏览攻略，不能代替实际导航。未标明摄影出处的部分配图仅供示意。

## 世界航图底图

地球底图为 NASA Goddard Space Flight Center 的 [Blue Marble](https://science.nasa.gov/earth/earth-observatory/the-blue-marble-true-color-global-imagery-at-1km-resolution/)，图像由 Reto Stöckli 制作，Robert Simmon 完善，使用[经 Wikimedia Commons 留存的 2048 × 1024 版本](https://commons.wikimedia.org/wiki/File:Land_shallow_topo_2048.jpg)；全球总览使用 2,048 像素底图；放大后按设备切换到从同一记录的 21,600 × 10,800 NASA 原图生成的 4,096 或 8,192 像素纹理。这些图有缩放、压缩、着色与投影处理。地球用于全球至区域尺度浏览，未叠加行政边界，不作街道导航使用。

## 世界航图辅助图层

`assets/globe/layers/` 下的图层只用于着色器里的海陆区分、地形起伏、夜面灯光和云层，都经过缩放、裁切、灰度化与 WebP 压缩，全部为等距柱状投影、以本初子午线居中。

| 文件 | 来源 | 授权 | 处理 |
| --- | --- | --- | --- |
| `landmask-2048.webp` | [Natural Earth 1:50m Land](https://www.naturalearthdata.com/downloads/50m-physical-vectors/50m-land/)（`ne_50m_land.geojson`） | 公有领域 | 矢量按 360° × 180° 栅格化为 2048 × 1024，轻微模糊后转灰度 |
| `relief-2048.webp` | [World elevation map.png](https://commons.wikimedia.org/wiki/File:World_elevation_map.png) / Avsa | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | 21600 × 10800 原图取 4096 像素版本，缩放为 2048 × 1024 灰度 |
| `night-4096.webp` | [Earth's City Lights by DMSP](https://commons.wikimedia.org/wiki/File:Earth%27s_City_Lights_by_DMSP,_1994-1995_(large).jpg)，数据 Marc Imhoff / NASA GSFC、Christopher Elvidge / NOAA NGDC，图像 Craig Mayhew、Robert Simmon / NASA GSFC | 公有领域 | 4800 × 2400 缩放为 4096 × 2048，只保留红色通道以分离暖色灯光与蓝色底色 |
| `clouds-2048.webp` | [Earth-clouds.png](https://commons.wikimedia.org/wiki/File:Earth-clouds.png) / Design of Spacefrontier（Mitaka Ver 1.2.0） | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | 取 alpha 通道的云量，做阈值曲线与模糊后存为 2048 × 1024 灰度 |

`relief-2048.webp` 与 `clouds-2048.webp` 是上述 CC BY-SA 作品的改编版本，沿用各自的授权条款；其余图层为公有领域。夜景灯光是 1994–1995 年的历史数据，只作示意，不代表当前城市分布。

## 罗弗敦照片与地形

- 首页雷讷湾全景来自 [Siegfried Rabanser / Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Blick_vom_Reinebringen.jpg)，原图 18,101 × 6,221；网站派生文件有裁切与 WebP 压缩，沿用 [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/)。
- 哈姆诺伊照片来自 [Henrique Pinto / Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Lofoten_-1_Hamn%C3%B8y,_Lofoten,_Norway_2024-08-22_Henrique_Pinto_(Flickr_public_domain).jpg)，CC0；网站版本裁切与压缩。
- 公开高程 © Kartverket（经 [Mapzen/AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/)）；道路地图 © [Kartverket Topografisk Norgeskart](https://data.norge.no/en/data-services/68959b9b-1e1e-3ec3-b532-d2dbab6c1ced/topografisk-norgeskart-wms)。E10 线路为 [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) 数据经 OSRM 路由、简化和投影。3D 视图为真实高程网格，垂直起伏有所夸张；所有视图都不能代替导航或实时路况。

## 专题摄影

- 央迈勇：[原片 / Darren Peets](https://commons.wikimedia.org/wiki/File:Yading_Jampelyang-Yangmaiyong.jpg)，[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)。仓库 WebP 由原片等比缩放、压缩；网页按视口裁切。
- 珍珠海：[原片 / rheins](https://commons.wikimedia.org/wiki/File:%E7%8F%8D%E7%8F%A0%E6%B5%B7%28%E5%8D%93%E7%8E%9B%E6%8B%89%E9%94%99%29_-_Pearl_Lake_-_2012.10_-_panoramio.jpg)，[CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)。仓库 WebP 由原片等比缩放、压缩；网页按视口裁切。
- 牛奶海：[原片 / Izeberg007](https://commons.wikimedia.org/wiki/File:Yading_National_Park_Milk_Lake.jpg)，[CC0 1.0](https://creativecommons.org/licenses/zero/1.0/)。仓库 WebP 由原片等比缩放、压缩；网页按视口裁切。
- 萨克里索伊：[原片 / Svein-Magne Tunli](https://commons.wikimedia.org/wiki/File:Sakris%C3%B8y_Lofoten_Islands_tunliweb_landscape.jpg)，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。仓库 WebP 由原片等比缩放、压缩；网页按视口裁切。
- 奥镇 Å：[原片 / Robert Anders](https://commons.wikimedia.org/wiki/File:%C3%85_i_Lofoten_%2828869940126%29.jpg)，[CC BY 2.0](https://creativecommons.org/licenses/by/2.0/)。仓库 WebP 由原片等比缩放、压缩；网页按视口裁切。

## 目的地取点

下表为 WGS 84 十进制度（纬度、经度），仅供全球览图。地区路牌只用于缩放；单个地点标签错开时，引线仍指向原坐标，飞机落点不变。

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

## 第三方代码与字体

- Three.js：[MIT 许可证](../assets/atlas/vendor/THREE-LICENSE.txt)。
- DejaVu Sans Mono：[字体许可证](../assets/atlas/vendor/DEJAVU-LICENSE.txt)。

README 的项目截图展示实际网页，截图内的摄影与地图素材仍适用上文各自的署名与授权。仓库本身尚未声明统一的开源许可证。

## 动效参考

地点预览与落地阅读借鉴 MotionVideo 的 [遮罩揭示](https://motionvideo.xyz/zh/moves/transitions/wipe-transition) 与 [错峰出场](https://motionvideo.xyz/zh/moves/timing/staggered-timing)。实现、地图与照片均来自本项目，没有引入参考站的视频或源代码。
