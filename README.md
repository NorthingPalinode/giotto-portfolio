# Giotto

Giotto 的中英双语个人作品集。中文为默认语言。

## 本地运行

需要 Node.js 20 或更新版本。项目使用原生 HTML、CSS 和 JavaScript，无需安装 npm 依赖。

```powershell
npm run dev
```

浏览器打开 http://127.0.0.1:4173。若端口被占用，可在启动前设置 `$env:GIOTTO_PORT = '4174'`。

```powershell
npm run check
npm run build
npm run preview
```

`dist/` 包含可直接托管的静态文件。预览服务器仅监听本机，支持视频 Range 请求。计划托管到 Cloudflare Workers Static Assets 时，可将静态资源目录设为 `dist`。

## 修改内容

- `index.html` 包含结构、默认中文和公开链接。
- `content.js` 包含双语文案、经历及项目详情。
- `site.css` 包含视觉、响应式布局和动画。
- `traces.js` 控制首页画面。支持系统减少动态效果设置，也可以在首页手动暂停。

## 素材

- `assets/hero.webp` 由内置 ImageGen 生成并转为 WebP。提示词构思为宽幅深色矿物地形，右侧弧形微光等高线，左侧留出文字空间。
- `assets/ancient-discover.webp` 来自《古代热搜辟谣局》项目。卡片上的播放按钮打开详情内嵌播放器。
- `assets/ancient-hot-search-promo.mp4` 是 Giotto 提供的 60 秒短片的网页播放版。播放器封面取自短片。原始文件保留在下载目录。
- Geist 和 Geist Mono 在本站本地加载，许可见 `assets/OFL-Geist.txt`。
