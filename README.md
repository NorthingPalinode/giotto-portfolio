# Giotto

Giotto 的中英双语个人作品集。中文为默认语言。

视觉方向：石墨黑底、发丝线网格、单一信号橙点缀。首页是一个实时渲染的 3D 点云，会在三种形态间变化，对应从视觉走到 Agent 的经历：

1. **视觉 · 3D 扫描**：一个机加工齿轮的点云（本科的 3D 识别与工业测量）
2. **Agent · 协作网络**：节点与连线组成的网络
3. **检索 · 文档索引**：一叠展开的文档

一条扫描平面会扫过点云并点亮经过的点。右下角的读数面板可以手动切换形态。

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

`dist/` 包含可直接托管的静态文件。计划托管到 Cloudflare Workers Static Assets 时，可将静态资源目录设为 `dist`。

## 页面结构

1. **首页**：点云、标题、读数面板。
2. **关于**：随滚动逐词点亮的自我介绍、“此刻”规格表、获奖数据。
3. **精选作品**：两张产品卡片。Northing Signal 用一个按真实界面结构搭建的阅读器界面展示；古代热搜辟谣局用浏览器窗口加像素画，点击播放短片。
4. **方向**：Bento 网格，每格带一个小动画：Agent 执行步骤、检索结果重排、视觉检测框与测量。
5. **经历**：三段经历。
6. **Coffee chat**：日历式预约卡（左侧信息、中间月历、右侧时段），选好时间后填写称呼、联系方式和话题，最后生成预约请求。
7. **联系**：预约入口、微信二维码、Bonjour、GitHub。

## 修改内容

- `content.js`：双语文案、经历、项目详情，以及 **coffee chat 预约设置**（`booking`）。
- `index.html`：页面结构和公开链接。
- `site.css`：视觉、响应式布局和动画。
- `site.js`：语言切换、滚动效果、卡片光效、菜单、方向区的小动画、项目详情弹窗。
- `cloud.js`：首页点云。优先使用 WebGL；浏览器不支持时自动改用 Canvas 2D 绘制同一个点云。
- `booking.js`：预约日历与流程。

### 配置 coffee chat

在 `content.js` 顶部的 `booking` 中修改：

- `weekly`：每周可约时间（`timeZone` 下的本地时间，0 = 周日）。
- `days` / `leadHours`：开放多少天内的预约，至少提前多少小时。
- `email`：填写后，访客提交时会生成一封写好内容的预约邮件发给你。
- `calLink`：填写 Cal.com 的“用户名/活动名”后，访客可以跳转到 Cal.com 直接锁定时间（日期、称呼和备注会预填）。
- 两者都留空时，访客可以复制预约信息，再打开微信二维码扫码发送。二维码图片位于 `assets/wechat-qr.jpg`。

静态网站本身不保存预约记录，也不会自动占用时间；`calLink` 是唯一会真正锁定时间的方式。

## 动效与无障碍

- 支持系统“减少动态效果”设置，也可以点页脚的“暂停动画”手动关闭全部动画。点云停在当前形态，读数面板仍可切换。
- 所有交互都可以用键盘完成，弹窗和菜单支持 Esc 关闭。

## 素材

- `assets/ancient-discover.webp` 来自《古代热搜辟谣局》项目。
- `assets/ancient-hot-search-promo.mp4` 是 Giotto 提供的 60 秒短片的网页播放版。
- `assets/favicon.svg` 是站点标志（圆环加信号点）；`favicon.png` 作为旧浏览器回退。
- Geist、Geist Mono 与 Instrument Serif 均在本站本地加载，许可见 `assets/OFL-Geist.txt` 和 `assets/OFL-InstrumentSerif.txt`。
