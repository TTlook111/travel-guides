# 本地维护与部署

## 本地预览

在仓库根目录打开终端：

```bash
python -m http.server 8000
```

访问 [localhost:8000](http://localhost:8000/)。Windows 如果 `python` 命令不可用，可以换成 `py -m http.server 8000`。建议通过本地服务器验证 WebGL、页面导航与跨页面转场。

## 维护入口

| 改动 | 从哪里入手 |
| --- | --- |
| 地球上的坐标与路牌 | 根目录 `index.html` 的目的地链接（`data-place` 等属性）及 `field-data` |
| 地球渲染、飞行和地图侧栏 | `assets/globe/` |
| 罗弗敦道路与地形 | `e10.html` 与 `assets/e10/` |
| 正文封面、章节与相册 | 各攻略的 `index.html`、`assets/journey/` 和 `assets/expedition/` |

新增目的地时，先核验代表地点和坐标，再加入全站地图与静态地球的入口；若同步更新旧目录，也检查对应入口。保留已有页面地址、章节锚点和可直接打开正文的链接。配图应区分实拍和示意，新增第三方素材时更新[来源记录](sources.md)。

## 部署

GitHub Pages 从 `main` 的仓库根目录发布，不需要构建。普通维护不要改发布分支或站点路径。

仅在改动 Three.js 地形源码并已准备好 Three.js / esbuild 时，重新打包地形脚本。更新后检查已提交的 bundle 是否与源码一致：

```bash
npx esbuild assets/e10/terrain3d.js --bundle --minify --format=iife --target=es2020 --legal-comments=inline --outfile=assets/e10/terrain3d.bundle.js
```
