/* ————————————————————————————————————————————————
   Giotto · 站点内容
   文案、项目介绍和 coffee chat 预约设置都在这里修改。
   带 Html 后缀的字段会按 HTML 写入页面，只放自己写的内容。
   ———————————————————————————————————————————————— */

/* ——— Coffee chat 预约设置 ———
   email   填写后，预约会生成一封写好内容的邮件发给你。
   calLink 填写 Cal.com 的“用户名/活动名”（例如 "giotto/coffee"），访客可以直接锁定时间。
   都不填时，访客可以复制预约信息，再通过微信发给你。 */
const dailySlots = [
  "14:00", "14:30", "15:00", "15:30", "16:00", "16:30",
  "19:00", "19:30", "20:00", "20:30",
];

export const booking = {
  email: "",
  calLink: "",
  timeZone: "Asia/Shanghai",
  timeZoneName: { zh: "北京时间", en: "Beijing time" },
  utcOffset: 8,          // 与 timeZone 对应的 UTC 偏移（小时）
  tzLabel: "GMT+8",
  duration: 30,          // 分钟
  days: 28,              // 可预约的未来天数
  leadHours: 12,         // 至少提前多少小时预约
  // 每周可约时间（timeZone 下的本地时间）。0 = 周日，1 = 周一 … 6 = 周六
  weekly: {
    0: dailySlots,
    1: dailySlots,
    2: dailySlots,
    3: dailySlots,
    4: dailySlots,
    5: dailySlots,
    6: dailySlots,
  },
  topics: [
    { id: "agent", zh: "AI Agent", en: "AI agents" },
    { id: "ir", zh: "信息检索", en: "Retrieval" },
    { id: "hack", zh: "黑客松组队", en: "Hackathons" },
    { id: "build", zh: "做产品 · 开源", en: "Building · OSS" },
    { id: "study", zh: "读研与研究", en: "Grad school" },
    { id: "other", zh: "随便聊聊", en: "Just say hi" },
  ],
  formats: [
    { id: "video", zh: "线上视频", en: "Video call" },
    { id: "inperson", zh: "线下见面", en: "In person" },
  ],
};

export const links = {
  github: "https://github.com/NorthingPalinode",
  bonjour: "https://bonjour.bio/sej74z",
  signalRepo: "https://github.com/NorthingPalinode/northing-signal",
  historyRepo: "https://github.com/NorthingPalinode/ancient-hot-search-debunk",
};

export const copy = {
  zh: {
    /* ——— 导航与通用 ——— */
    skip: "跳至内容", navLabel: "站内导航",
    navAbout: "关于", navFocus: "方向", navWork: "作品", navCoffee: "Coffee",
    navCta: "约个时间", langSwitch: "Switch to English", langShort: "EN",
    pauseMotion: "暂停动画", resumeMotion: "恢复动画",
    loaderStep0: "采样点云", loaderStep1: "构建形态", loaderStep2: "就绪",
    hudForm: "形态", hudPoints: "点数",
    forms: ["Type · 名字", "Field · 场", "Vision · 3D 扫描", "Agents · 协作网络", "Retrieval · 文档索引", "Coffee · 一杯咖啡"],

    /* ——— 首页 ——— */
    heroRole: "(AI Builder)", heroStudent: "计算机专业研究生", heroIndex: "Index — 2026",
    heroLedeHtml: "专注 <b>AI Agent</b> 与 <b>信息检索</b>。从计算机视觉出发，做能亲手试用、每个结论都能追溯来源的产品。",
    heroNow: "正在做", scroll: "向下",

    /* ——— 关于 ——— */
    aboutLabel: "(01) 关于 — About",
    statement: "本科时我做计算机视觉，在 RoboCup 里和 3D 识别、工业测量打交道。读研后转向 AI Agent 与信息检索。我想把一个具体的问题，做成[能亲手试用]、并且[每个结论都能追溯来源]的产品。",
    statementSub: "Specific problems, turned into things you can touch — every claim traceable to its source.",
    specNow: "正在做", specFocus: "方向", specFocusV: "Agent · 检索", specTime: "本地时间", specStatus: "状态", specStatusV: "开放交流",

    /* ——— 方向 ——— */
    focusLabel: "(02) 方向 — Focus", focusTitleA: "三种形态，", focusTitleB: "one trajectory.",
    ch1Era: "本科", ch1Title: "看见", ch1Sub: "COMPUTER VISION · 3D 扫描",
    ch1Desc: "本科期间做 3D 识别与工业测量。带领队伍参加 RoboCup 视觉赛道，把点云、标定与测量误差，变成机器可以依赖的判断。",
    ch1Sensor: "3D 点云", ch1Task: "识别 · 测量", ch1Role: "队长", ch1Result: "全国一等奖 ×1 · 二等奖 ×1",
    ch1Chips: ["3D 识别", "工业测量", "RoboCup"],
    ch2Era: "研究生", ch2Title: "行动", ch2Sub: "AI AGENTS · 协作网络",
    ch2Desc: "让模型规划、调用工具、核对结果，而不只是生成一段话。每一步都留下记录，每个回答都能回放。",
    focusAgentSteps: ["规划", "检索", "阅读", "核对", "回答"],
    ch2Chips: ["Tool use", "LLM", "可追溯"],
    ch3Era: "Northing Signal", ch3Title: "追溯", ch3Sub: "INFORMATION RETRIEVAL · 文档索引",
    ch3Desc: "把散落的公告、报道和测评聚合到同一事件下，按证据重排，并保留每一条出处。",
    ch3Link: "看它怎么落进一个产品",
    focusIrRows: ["官方原文", "他方测试", "媒体转述", "作者观点"],
    ch3Chips: ["检索", "事件聚合", "证据链"],

    /* ——— 作品 ——— */
    workLabel: "(03) 作品 — Selected Work",
    idxNs: "AI 事件情报系统", idxHistory: "互动历史科普",
    metaRole: "角色", metaWhen: "时间", metaScale: "规模", metaAward: "荣誉", metaStack: "技术",

    /* ——— 01 · Northing Signal ——— */
    nsKind: "主项目 · 独立设计与全栈开发", nsPeriod: "2026.11 — 至今 · 持续迭代",
    nsRole: "独立设计 · 全栈", nsWhen: "2026.11 — 至今", nsScale: "80 信源 · 9 类检索",
    signalTaglineHtml: "距你上次来，<em>什么变了</em>、为什么值得读、<em>依据是什么</em>。",
    signalIntro: "一套为重度 AI 读者打造的事件级情报系统：模型把散落在不同语言、不同媒体里的发布、测试与更正归并成同一事件，每天编成两期简报。每条结论都附一条可逐项核查的证据链，不给笼统的可信度分数。",
    signalTabsLabel: "产品界面",
    nsTabBrief: "今日简报", nsTabEvidence: "证据时间线", nsTabTrends: "动向", nsTabRoadmap: "路线图",
    signalRepo: "GitHub 仓库",

    /* ——— 02 · 古代热搜辟谣局 ——— */
    historyType: "互动历史科普 · 黑客松作品", historyYear: "2026 · 青年 AI 黑客松 · 团队二等奖",
    historyTitle: "古代热搜辟谣局", historyTitleA: "古代热搜", historyTitleB: "辟谣局",
    historyTaglineHtml: "把千年传闻，<em>放回一条热搜</em>里重新审一遍。",
    historySummary: "一个像素风的「古代社交平台」：刷古代热搜、和历史人物对话，再用史料逐条判定传闻的真假，把辟谣本身做成一场游戏。",
    historyRole: "团队作品", historyAward: "团队二等奖",
    hotTitle: "热搜 · 古代", hotLive: "● 实时",
    hot: [["孟姜女哭倒长城", "谣言", "false"], ["诸葛亮草船借箭", "存疑", "part"], ["苏轼发明东坡肉", "有据", "true"]],
    playFilm: "播放短片", cursorView: "查看", cursorPlay: "播放",
    nextType: "下一个", nextTitleHtml: "Your problem,<br>next.",
    nextDesc: "下一个项目，可能就从一次咖啡开始。带着一个具体的问题来。",
    nextCta: "约一杯咖啡", nextMeta: "空档 · 30 分钟 · 线上或线下",
    prompts: ["一个你最近卡住的问题", "怎么让 Agent 少胡说", "组队参加下一场黑客松", "读研还是直接工作"],

    /* ——— 记录 ——— */
    recordLabel: "(04) 记录 — Record",
    stat1: "教育部 A 类竞赛获奖", stat1Note: "3 次国奖 · 2 次省奖",
    stat2: "RoboCup 全国一等奖", stat2Note: "视觉赛道 · 另获全国二等奖",
    stat3: "青年 AI 黑客松", stat3Note: "2026 · 跨文化赛道 · 团队",

    /* ——— Coffee ——— */
    coffeeLabel: "(05) Coffee chat — 30 min",
    coffeeIntro: "30 分钟，线上或线下。聊 AI Agent、信息检索、黑客松组队，或者只是交换近况。不需要准备，带着问题来就好。",
    coffeeCta: "选一个时间", metaDuration: "时长", metaDurationV: "30 分钟", metaTz: "时区", metaTzV: "北京时间 GMT+8", metaHours: "每天", metaHoursV: "14:00 – 21:00",

    /* ——— 预约日历（booking.js 也会读取） ——— */
    schedTitle: "Coffee chat", schedDuration: "30 分钟", schedDesc: "选一个你方便的时间，我确认后会回复你。",
    schedTzLocal: "你的时区",
    weekdaysShort: ["一", "二", "三", "四", "五", "六", "日"],
    weekdays: ["周日", "周一", "周二", "周三", "周四", "周五", "周六"],
    monthLabel: "{y} 年 {m} 月",
    prevMonth: "上个月", nextMonth: "下个月",
    pickDay: "选择一个日期", noSlots: "接下来几周暂时没有空档，可以在页面底部联系我。",
    yourTime: "你的时间",
    back: "返回",
    fieldName: "称呼", fieldContact: "联系方式", fieldContactHint: "邮箱或微信", fieldTopic: "想聊什么", fieldNote: "补充（可选）", fieldNoteHint: "你在做什么、想交流的问题",
    confirm: "确认预约",
    errName: "留个称呼", errContact: "留个联系方式", errTopic: "选一个话题",
    doneTitle: "预约请求已生成",
    doneText: "通过微信联系时，请先复制预约信息。我确认后会回复你。",
    doneEmail: "发送预约邮件", doneCal: "在 Cal.com 锁定时间", doneCopy: "复制预约信息", doneCopied: "已复制", doneContact: "通过微信发给我", doneEdit: "重新选择",
    msgHello: "你好 Giotto，我想约一次 coffee chat ☕", msgTopic: "话题", msgFormat: "方式", msgTime: "时间", msgMe: "我是", msgContact: "联系方式", msgNote: "补充", msgFrom: "—— 来自 Giotto 的个人网站",

    /* ——— 页脚与弹窗 ——— */
    footBook: "预约 ↓", footScan: "扫码 ↗",
    contactWeChat: "微信", wechatHint: "用微信扫一扫添加我", wechatQr: "Giotto 的微信二维码",
    close: "关闭", backTop: "回到顶部 ↑", footNote: "亲手设计与开发",
    videoLabel: "古代热搜辟谣局项目短片",
  },

  en: {
    skip: "Skip to content", navLabel: "Site navigation",
    navAbout: "About", navFocus: "Focus", navWork: "Work", navCoffee: "Coffee",
    navCta: "Book a chat", langSwitch: "切换为中文", langShort: "中",
    pauseMotion: "Pause motion", resumeMotion: "Resume motion",
    loaderStep0: "Sampling field", loaderStep1: "Building forms", loaderStep2: "Ready",
    hudForm: "Form", hudPoints: "Points",
    forms: ["Type · Name", "Field", "Vision · 3D scan", "Agents · Network", "Retrieval · Index", "Coffee"],

    heroRole: "(AI Builder)", heroStudent: "CS graduate student", heroIndex: "Index — 2026",
    heroLedeHtml: "Working on <b>AI agents</b> and <b>information retrieval</b>. Coming from computer vision, I build products you can try — with every claim traceable to its source.",
    heroNow: "Currently building", scroll: "Scroll",

    aboutLabel: "(01) About",
    statement: "As an undergraduate I worked on computer vision — 3D recognition and industrial measurement for RoboCup. In graduate school I moved to AI agents and information retrieval. I want to turn specific problems into products [people can try], with [every claim traceable to its source].",
    statementSub: "从计算机视觉，走到 AI Agent。",
    specNow: "Building", specFocus: "Focus", specFocusV: "Agents · Retrieval", specTime: "Local time", specStatus: "Status", specStatusV: "Open to chat",

    focusLabel: "(02) Focus", focusTitleA: "Three forms,", focusTitleB: "one trajectory.",
    ch1Era: "Undergrad", ch1Title: "See", ch1Sub: "COMPUTER VISION · 3D SCAN",
    ch1Desc: "3D recognition and industrial measurement as an undergraduate. I led a RoboCup vision team, turning point clouds, calibration and measurement error into judgements a machine can rely on.",
    ch1Sensor: "3D point clouds", ch1Task: "Recognition · Measurement", ch1Role: "Team lead", ch1Result: "National 1st ×1 · 2nd ×1",
    ch1Chips: ["3D recognition", "Measurement", "RoboCup"],
    ch2Era: "Graduate", ch2Title: "Act", ch2Sub: "AI AGENTS · NETWORK",
    ch2Desc: "Models that plan, call tools and check their own results — not just write a paragraph. Every step is logged, every answer can be replayed.",
    focusAgentSteps: ["Plan", "Search", "Read", "Verify", "Answer"],
    ch2Chips: ["Tool use", "LLM", "Traceable"],
    ch3Era: "Northing Signal", ch3Title: "Trace", ch3Sub: "INFORMATION RETRIEVAL · INDEX",
    ch3Desc: "Pulling announcements, reporting and evaluations into one event, ordering them by evidence — and keeping every source.",
    ch3Link: "See it in a product",
    focusIrRows: ["Official text", "Third-party test", "Press report", "Opinion"],
    ch3Chips: ["Retrieval", "Event clustering", "Evidence"],

    workLabel: "(03) Selected Work",
    idxNs: "AI event intelligence", idxHistory: "Interactive history",
    metaRole: "Role", metaWhen: "When", metaScale: "Scale", metaAward: "Award", metaStack: "Stack",

    nsKind: "Lead project · solo design & full stack", nsPeriod: "Nov 2026 — now · shipping",
    nsRole: "Solo design · full stack", nsWhen: "Nov 2026 — now", nsScale: "80 feeds · 9 search channels",
    signalTaglineHtml: "What <em>changed</em> since you were last here, why it matters, and <em>what stands behind it</em>.",
    signalIntro: "An event-level intelligence system for people who follow AI closely. Models merge releases, tests and corrections scattered across languages and outlets into single events, laid out as two editions a day — every claim backed by a chain of evidence you can check, never a vague confidence score.",
    signalTabsLabel: "Product views",
    nsTabBrief: "Briefing", nsTabEvidence: "Evidence", nsTabTrends: "Moves", nsTabRoadmap: "Roadmap",
    signalRepo: "GitHub repository",

    historyType: "Interactive history · Hackathon", historyYear: "2026 · Youth AI Hackathon · Team 2nd prize",
    historyTitle: "Ancient Hot Search Debunk", historyTitleA: "Ancient Hot", historyTitleB: "Search Debunk",
    historyTaglineHtml: "Thousand-year-old rumours, <em>put back on the trending list</em> — and checked.",
    historySummary: "A pixel-art “ancient social network”: scroll what’s trending in the past, chat with historical figures, then rule on each rumour from the sources — turning debunking itself into a game.",
    historyRole: "Team project", historyAward: "Team 2nd prize",
    hotTitle: "Trending · Ancient", hotLive: "● Live",
    hot: [["Lady Meng’s tears topple the Wall", "Myth", "false"], ["Zhuge Liang borrows arrows", "Unclear", "part"], ["Su Shi invents Dongpo pork", "Backed", "true"]],
    playFilm: "Play film", cursorView: "View", cursorPlay: "Play",
    nextType: "Next", nextTitleHtml: "Your problem,<br>next.",
    nextDesc: "The next project might start over a coffee. Bring a specific problem.",
    nextCta: "Grab a coffee", nextMeta: "Open slot · 30 min · online or in person",
    prompts: ["something you’re stuck on", "agents that make fewer things up", "a team for the next hackathon", "grad school or a job"],

    recordLabel: "(04) Record",
    stat1: "Ministry of Education Class-A competition awards", stat1Note: "3 national · 2 provincial",
    stat2: "RoboCup national first", stat2Note: "Vision track · plus a national second",
    stat3: "Youth AI Hackathon", stat3Note: "2026 · cross-cultural · team",

    coffeeLabel: "(05) Coffee chat — 30 min",
    coffeeIntro: "Thirty minutes, online or in person. AI agents, retrieval, hackathon teams, or just catching up. No prep needed — bring your questions.",
    coffeeCta: "Pick a time", metaDuration: "Length", metaDurationV: "30 min", metaTz: "Time zone", metaTzV: "Beijing GMT+8", metaHours: "Daily", metaHoursV: "14:00 – 21:00",

    schedTitle: "Coffee chat", schedDuration: "30 min", schedDesc: "Pick a time that suits you and I’ll get back to you to confirm.",
    schedTzLocal: "Your time zone",
    weekdaysShort: ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"],
    weekdays: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    monthLabel: "{M} {y}",
    prevMonth: "Previous month", nextMonth: "Next month",
    pickDay: "Pick a date", noSlots: "No open slots in the next few weeks. You can reach me through the links below.",
    yourTime: "Your time",
    back: "Back",
    fieldName: "Name", fieldContact: "Contact", fieldContactHint: "Email or WeChat", fieldTopic: "Talk about", fieldNote: "Anything else (optional)", fieldNoteHint: "What you’re building, what you’d like to ask",
    confirm: "Confirm booking",
    errName: "Add your name", errContact: "Add a way to reach you", errTopic: "Pick a topic",
    doneTitle: "Your request is ready",
    doneText: "To send your request via WeChat, copy the booking details first. I’ll reply to confirm.",
    doneEmail: "Send booking email", doneCal: "Lock the time on Cal.com", doneCopy: "Copy details", doneCopied: "Copied", doneContact: "Send via WeChat", doneEdit: "Start over",
    msgHello: "Hi Giotto, I’d like to book a coffee chat ☕", msgTopic: "Topic", msgFormat: "Format", msgTime: "Time", msgMe: "I’m", msgContact: "Contact", msgNote: "Notes", msgFrom: "— sent from Giotto’s website",

    footBook: "Book ↓", footScan: "Scan ↗",
    contactWeChat: "WeChat", wechatHint: "Scan with WeChat to add me", wechatQr: "Giotto’s WeChat QR code",
    close: "Close", backTop: "Back to top ↑", footNote: "Designed & built by hand",
    videoLabel: "Ancient Hot Search Debunk project film",
  },
};
