# Giotto

Giotto 的中英双语个人作品集。中文为默认语言，导航栏右侧可切换英文。

视觉方向「Deep Field」：近黑底、冰白粒子、一抹紫色信号色，到 coffee 段落转为暖琥珀色。整页背后是一个 WebGL 粒子场，约 46,000 个粒子（手机约 22,000）随滚动在六种形态间变化，对应从视觉走到 Agent 的经历：

1. **名字**：粒子拼出 GIOTTO
2. **场**：旋转的螺旋星云（关于）
3. **视觉 · 3D 扫描**：一个机加工齿轮的点云（本科的 3D 识别与工业测量）
4. **Agent · 协作网络**：节点与连线组成的网络
5. **检索 · 文档索引**：一叠展开的文档（也是 Northing Signal 项目的背景）
6. **咖啡**：带蒸汽的咖啡杯（coffee chat）

一条扫描平面会扫过点云并点亮经过的点，鼠标会推开附近的粒子。右侧读数面板显示当前形态、点数与帧率。浏览器不支持 WebGL 时改用静态背景图。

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

`dist/` 包含可直接托管的静态文件，每次构建前会先清空。计划托管到 Cloudflare Workers Static Assets 时，可将静态资源目录设为 `dist`。

`concepts/` 里是改版时的两个设计稿（A · Deep Field 为当前方向，B · Signal Index 为备选），不参与构建。`npm run dev` 下可以通过 `/concepts/a-deep-field.html` 打开。

## 页面结构

1. **首页**：粒子拼出的名字、“From pixels to agents.”、当前在做的项目。
2. **关于**：随滚动逐字点亮的自我介绍与“此刻”规格表。
3. **方向**：三个章节——看见（视觉）、行动（Agent）、追溯（检索），各带一个小动画面板：扫描报告、Agent 执行步骤、来源按证据重排。
4. **作品**：开头是作品索引，下面依次是：
   - **01 Northing Signal** 与 **02 古代热搜辟谣局** 用同一套版式：左边是标题、一句话、介绍、项目信息和链接，右边是同样大小的 16:10 画面。Northing Signal 的画面是四张真实运行截图（今日简报 / 证据时间线 / 动向 / 路线图），自动轮播，可用左下角的切换条切换；古代热搜辟谣局悬停播放短片，点击全屏观看。
   - **下一个**：邀请约咖啡。
5. **记录**：获奖数字。
6. **Coffee chat**：邀请段落，以及日历式预约卡（左侧信息、中间月历、右侧时段），选好时间后填写称呼、联系方式和话题，最后生成预约请求。
7. **联系**：预约入口、微信二维码、Bonjour、GitHub。

## 修改内容

- `content.js`：双语文案、Northing Signal 的介绍与规则、作品文案，以及 **coffee chat 预约设置**（`booking`）。带 `Html` 后缀的字段按 HTML 写入页面。
- `index.html`：页面结构、公开链接，以及 Northing Signal 两张截图的引用。
- `site.css`：视觉、响应式布局和动画。
- `site.js`：语言切换、加载动画、滚动驱动的粒子形态、Northing Signal 截图轮播、光标与弹窗。
- `field.js`：WebGL 粒子场与六种形态的生成。
- `booking.js`：预约日历与流程。

每个区块通过 `data-form`（粒子形态 0–5）、`data-x`（粒子水平偏移，占半屏的比例）、`data-alpha`（亮度）、`data-accent` / `data-tint`（颜色）控制背景粒子；`data-norail` 会隐藏右侧读数面板。

### 配置 coffee chat

在 `content.js` 顶部的 `booking` 中修改：

- `weekly`：每周可约时间（`timeZone` 下的本地时间，0 = 周日）。
- `days` / `leadHours`：开放多少天内的预约，至少提前多少小时。
- `email`：填写后，访客提交时会生成一封写好内容的预约邮件发给你。
- `calLink`：填写 Cal.com 的“用户名/活动名”后，访客可以跳转到 Cal.com 直接锁定时间（日期、称呼和备注会预填）。
- 两者都留空时，访客可以复制预约信息，再打开微信二维码扫码发送。二维码图片位于 `assets/wechat-qr.jpg`。

静态网站本身不保存预约记录，也不会自动占用时间；`calLink` 是唯一会真正锁定时间的方式。

## 动效与无障碍

- 支持系统“减少动态效果”设置，也可以点页脚的“暂停动画”手动关闭：粒子停在当前形态，文字直接显示，小动画与自动轮播暂停。选择保存在浏览器里。
- 加载动画只在每个浏览器会话的第一次访问时完整播放。
- 所有交互都可以用键盘完成，弹窗支持 Esc 关闭；自定义光标只在鼠标设备上出现。

## 素材

- `assets/hero.webp` 是不支持 WebGL 时的背景图。
- `assets/ancient-discover.webp` 来自《古代热搜辟谣局》项目。
- `assets/ancient-hot-search-promo.mp4` 是 Giotto 提供的 60 秒短片的网页播放版。
- `assets/ns-*.webp` 是 Northing Signal 在本机实际运行时的截图（2026-11-25 的数据，1440×900 视口、2 倍像素）。产品更新后，可以重新截图并覆盖这几个文件。
- `assets/favicon.svg` 是站点标志（圆环加信号点）；`favicon.png` 作为旧浏览器回退。
- Geist、Geist Mono 与 Instrument Serif 均在本站本地加载，许可见 `assets/OFL-Geist.txt` 和 `assets/OFL-InstrumentSerif.txt`。
