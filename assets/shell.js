/* shell.js — 客户端外框：侧栏、Logo、套件插画、图标库（复刻版与新版共用） */
(function (g) {
  'use strict';
  var I = {
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
    panel: '<rect x="3.5" y="4" width="17" height="16" rx="2"/><path d="M9.5 4v16"/>',
    plus: '<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M12 8v8M8 12h8"/>',
    plug: '<path d="M9 7V3M15 7V3M7 7h10v4a5 5 0 0 1-10 0z"/><path d="M12 16v5"/>',
    plugPair: '<path transform="rotate(-35 12 12)" d="M2.5 12h3m13 0h3M10 7.5H9a3.5 3.5 0 0 0-3.5 3.5v2A3.5 3.5 0 0 0 9 16.5h1zM14 7.5h1a3.5 3.5 0 0 1 3.5 3.5v2a3.5 3.5 0 0 1-3.5 3.5h-1zM10 10h4m-4 4h4"/>',
    paper: '<path d="M6 3h9l3 3v15H6z"/><path d="M9 9h6M9 13h6M9 17h4"/>',
    brief: '<rect x="3.5" y="7" width="17" height="12.5" rx="2"/><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M3.5 12.5h17M10.5 12.5v1.5h3v-1.5"/>',
    app: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/>',
    // 项目与文件夹：统一用「打开的文件夹」（侧栏、标题栏、项目空间、输入框共用）
    folder: '<path d="M3.5 18V6.5c0-.6.4-1 1-1h4l2 2h7c.6 0 1 .4 1 1V10"/><path d="M3.5 18l2.6-7.2c.2-.5.6-.8 1.1-.8h13c.7 0 1.1.6.9 1.2l-2.5 6.1c-.2.4-.6.7-1.1.7z"/>',
    globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c3 3 3 14 0 17M12 3.5c-3 3-3 14 0 17"/>',
    ext: '<path d="M8 16L16 8M9 8h7v7"/>',
    inkDrop: '<path d="M12 3.5c3.2 4 5.5 7.1 5.5 10a5.5 5.5 0 0 1-11 0c0-2.9 2.3-6 5.5-10z"/><path d="M9.3 14.2a2.8 2.8 0 0 0 2.4 2.6"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3.5l1.6 2.3 2.7-.6.6 2.7 2.3 1.6-1.2 2.5 1.2 2.5-2.3 1.6-.6 2.7-2.7-.6L12 20.5l-1.6-2.3-2.7.6-.6-2.7-2.3-1.6L6 12 4.8 9.5l2.3-1.6.6-2.7 2.7.6z"/>',
    feedback: '<path d="M5 5h14a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-8l-4 3v-3H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/><path d="M8 9.5h8M8 12.5h5"/>',
    logout: '<path d="M14 4.5H6.5a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1H14"/><path d="M11 12h9M17 8.5l3.5 3.5-3.5 3.5"/>',
    chip: '<rect x="6.5" y="6.5" width="11" height="11" rx="1.5"/><rect x="9.5" y="9.5" width="5" height="5" rx=".5"/><path d="M9.5 3.5v3M14.5 3.5v3M9.5 17.5v3M14.5 17.5v3M3.5 9.5h3M3.5 14.5h3M17.5 9.5h3M17.5 14.5h3"/>',
    user: '<circle cx="12" cy="8.5" r="3.8"/><path d="M4.8 20c.8-3.6 3.7-5.6 7.2-5.6s6.4 2 7.2 5.6"/>',
    mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="M4 7l8 6 8-6"/>',
    flag: '<path d="M6 20.5V4.5"/><path d="M6 5h10l-2 4 2 4H6"/>',
    trash: '<path d="M4.5 7h15M10 4.5h4M6.5 7l1 12.5h9l1-12.5"/><path d="M10 10.5v6M14 10.5v6"/>',
    tMic: '<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v2.5"/>',
    laptop: '<rect x="5" y="5.5" width="14" height="9.5" rx="1.5"/><path d="M3 18.5h18l-1.5-3.5h-15z"/>',
    cloud: '<path d="M7.5 18.5a4 4 0 0 1-.6-7.95A5.5 5.5 0 0 1 17.6 9.6a4.45 4.45 0 0 1-.35 8.9z"/>',
    monitor: '<rect x="3.5" y="5" width="17" height="11" rx="1.5"/><path d="M9 19.5h6M12 16v3.5"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5"/>',
    pen: '<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/>',
    compose: '<path d="M11 4.5H6.5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V13"/><path d="M10 14l.8-3.5 6.6-6.6a1.8 1.8 0 0 1 2.6 2.6l-6.6 6.6z"/>',
    chart: '<path d="M4 20V4M4 20h16"/><path d="M8 16v-4M12 16V8M16 16v-6"/>',
    image: '<rect x="3.5" y="5" width="17" height="14" rx="2"/><path d="M3.5 16l5-5 4 4 3-3 5 5"/><circle cx="15.5" cy="9" r="1.5"/>',
    dna: '<path d="M7 3c0 6 10 6 10 12s-10 6-10 6M17 3c0 6-10 6-10 12s10 6 10 6"/><path d="M8.5 7h7M8.5 17h7"/>',
    atom: '<circle cx="12" cy="12" r="1.6"/><ellipse cx="12" cy="12" rx="9" ry="3.6"/><ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(120 12 12)"/>',
    flask: '<path d="M9 3h6M10 3v6l-5.2 9.1A2 2 0 0 0 6.5 21h11a2 2 0 0 0 1.7-2.9L14 9V3"/><path d="M7.5 15h9"/>',
    pill: '<path d="M5.3 18.7a5 5 0 0 1 0-7.1l6.3-6.3a5 5 0 0 1 7.1 7.1l-6.3 6.3a5 5 0 0 1-7.1 0z"/><path d="M8.4 8.4l7.2 7.2"/>',
    wave: '<path d="M3 12c2-5 4-5 6 0s4 5 6 0 4-5 6 0"/>',
    globe2: '<circle cx="12" cy="12" r="8.5"/><path d="M5 9h14M5 15h14"/>',
    explore: '<circle cx="12" cy="12" r="8.5"/><path d="m15.7 8.3-2 5.4-5.4 2 2-5.4z"/>',
    lang: '<path d="M8.1 3.5l1 1.4M3.5 7h10.2M11.4 7c-1 3.9-3.7 6.7-7.6 8.1M5.6 9.5c1.5 2.6 3.7 4.4 6.5 5.5"/><path d="M13.5 20.5l3.8-9 3.8 9M14.9 17.2h4.8"/>',
    bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9V16h7v-2.1A6 6 0 0 0 12 3z"/>',
    spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',
    hammer: '<path transform="rotate(40 12 12)" d="M5 5.5h10.5a4 4 0 0 1 4 4v1h-6v8.5a1.5 1.5 0 0 1-3 0v-8.5H5z"/>',
    cmd: '<path d="M9 6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3z"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
    play: '<path d="M8 5l11 7-11 7z"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8h.01"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    key: '<circle cx="8" cy="15" r="3.5"/><path d="M10.5 12.5L19 4M16 7l2 2M14 9l2 2"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
    // —— 输入框工具栏：细线风格（1.5px、圆角端点） ——
    tScope: '<path d="M4 21h16"/><path d="M10 2.2l3.5 2-3.6 6.2-3.5-2z"/><path d="M8.2 9.4l-.9 1.6"/><path d="M11.8 7.3l2.2 1.6"/><path d="M14 8.9a6 6 0 0 1 .4 12.1"/><path d="M5.5 14h7"/><path d="M9 14v3.5h5"/>',
    tBolt: '<path d="M13 3.5L5.5 13.2h5.6L10.4 20.5l8.1-10h-5.7z"/>',
    tPlus: '<path d="M12 5.5v13M5.5 12h13"/>',
    tSlash: '<rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><path d="M14.2 7.8l-4.4 8.4"/>',
    tShield: '<path d="M12 3.5l6.5 2.4v5.2c0 4-2.7 7.3-6.5 8.9-3.8-1.6-6.5-4.9-6.5-8.9V5.9z"/><path d="M9.3 11.9l1.9 1.9 3.6-3.7"/>',
    // 审批工具栏：盾牌轮廓占据与相邻按钮图标相同的 17 × 17 绘制区域。
    tApproval: '<path d="M12 3.5l8.5 3v5.25c0 4-3.5 7.25-8.5 8.75-5-1.5-8.5-4.75-8.5-8.75V6.5z"/><path d="M8.5 11.5l2.5 2.5 4.5-4.5"/>',
    tModel: '<path d="M6.31 7.15L10.19 5.35M6.26 8.94L10.24 11.06M5.59 9.68L10.91 17.82M5.59 14.32L10.91 6.18M6.26 15.06L10.24 12.94M6.31 16.85L10.19 18.65M13.41 5.91L18.09 10.59M14 12h3.5M13.41 18.09L18.09 13.41" stroke-width="1.2" opacity=".75"/><circle cx="4.5" cy="8" r="2"/><circle cx="4.5" cy="16" r="2"/><circle cx="12" cy="4.5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19.5" r="2"/><circle cx="19.5" cy="12" r="2"/>',
    tFolder: '<path d="M3.5 18V6.5c0-.6.4-1 1-1h4l2 2h7c.6 0 1 .4 1 1V10"/><path d="M3.5 18l2.6-7.2c.2-.5.6-.8 1.1-.8h13c.7 0 1.1.6.9 1.2l-2.5 6.1c-.2.4-.6.7-1.1.7z"/>',
    tCaret: '<path d="M8.5 10.5l3.5 3.5 3.5-3.5"/>',
    tUp: '<path d="M12 18.5v-13M6.8 10.7L12 5.5l5.2 5.2"/>',
    brain: '<path d="M9 4.5a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 4.5 3 3 0 0 0 3 2.5h1V4.5z"/><path d="M15 4.5a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 4.5 3 3 0 0 1-3 2.5h-1V4.5z"/><path d="M10 9H8M14 9h2M10 14H7.5M14 14h2.5"/>',
    bot: '<rect x="5" y="8" width="14" height="11" rx="2.5"/><path d="M12 8V4.5H9.5M3 13.5h2m14 0h2M9.25 12.8v1.4m5.5-1.4v1.4"/>',
    planetS: '<circle cx="12" cy="12" r="5.5"/><path d="M4.5 15.5c-2 1.6-2.4 3-1.3 3.6 2 1.1 8-1.4 12.6-4.6s7.2-6.4 5.6-7.8c-.8-.7-2.6-.4-4.6.4"/>',
    compass: '<circle cx="12" cy="5" r="1.8"/><path d="M11 6.6L5 20M13 6.6L19 20M7.5 14.5h9"/>',
    scale: '<path d="M12 4v16M7 20h10M5 7h14"/><path d="M5 7l-3 6h6zM19 7l-3 6h6z"/>',
    frame: '<rect x="6" y="6" width="12" height="12" rx="1.5"/><path d="M3 6h3M3 18h3M18 6h3M18 18h3M6 3v3M18 3v3M6 18v3M18 18v3"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
    shield: '<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/>',
    chatz: '<rect x="3.5" y="4.5" width="17" height="13" rx="2.5"/><path d="M8 21l3-3.5"/><path d="M10.5 8l-1.5 3h4l-1.5 3"/>',
    cube: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/>',
    // 默认模型：内部短 Y 与外框留出间隙，区别于科研应用的完整立方体。
    tModelDefault: '<path d="M12 3.5l7.5 4.25v8.5L12 20.5l-7.5-4.25v-8.5z"/><path d="M8.5 10l3.5 2 3.5-2M12 12v4.5"/>',
    caret: '<path d="M7 10l5 5 5-5"/>',
    up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
    plusS: '<path d="M12 6v12M6 12h12"/>',
    pin: '<path d="M9.5 3.8h5l-.8 5.2 2.8 3v1.6h-9V12l2.8-3z"/><path d="M12 13.6v6.6"/>',
    pinSolid: '<g stroke="currentColor"><path fill="currentColor" d="M9.5 3.8h5l-.8 5.2 2.8 3v1.6h-9V12l2.8-3z"/><path d="M12 13.6v6.6"/></g>',
    folderMove: '<path d="M3.5 18V6.5c0-.6.4-1 1-1h4l2 2h9c.6 0 1 .4 1 1V18c0 .6-.4 1-1 1h-15c-.6 0-1-.4-1-1z"/><path d="M8.5 13.2h6.5M12.8 10.9l2.3 2.3-2.3 2.3"/>',
    folderOut: '<path d="M3.5 18V6.5c0-.6.4-1 1-1h4l2 2h9c.6 0 1 .4 1 1V18c0 .6-.4 1-1 1h-15c-.6 0-1-.4-1-1z"/><path d="M10 15.2l4.4-4.4M11 10.8h3.4v3.4"/>',
    folderX: '<path d="M3.5 18V6.5c0-.6.4-1 1-1h4l2 2h9c.6 0 1 .4 1 1V18c0 .6-.4 1-1 1h-15c-.6 0-1-.4-1-1z"/><path d="M10.2 11.3l3.6 3.6M13.8 11.3l-3.6 3.6"/>',
    msg: '<path d="M4.5 6.5c0-1.1.9-2 2-2h11c1.1 0 2 .9 2 2v8c0 1.1-.9 2-2 2h-7l-4 3v-3h0c-1.1 0-2-.9-2-2z"/><path d="M8.5 9.5h7M8.5 12.5h4.5"/>',
    tSendNow: '<path d="M12 4.5H6.5a2 2 0 0 0-2 2v13l4-3h9a2 2 0 0 0 2-2v-3"/><path d="M12 12l7.5-7.5M14.5 4.5h5v5"/>',
    eyeOff: '<path d="M3 3l18 18"/><path d="M10.6 5.6c.5-.1.9-.1 1.4-.1 6 0 9.5 6.5 9.5 6.5a17 17 0 0 1-2.6 3.4M6.6 6.6C3.9 8.4 2.5 12 2.5 12S6 18.5 12 18.5c1.8 0 3.3-.5 4.6-1.2"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
    calendar: '<rect x="4" y="5.5" width="16" height="14.5" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
    server: '<rect x="4" y="4.5" width="16" height="6" rx="1.5"/><rect x="4" y="13.5" width="16" height="6" rx="1.5"/><path d="M7.5 7.5h.01M7.5 16.5h.01M11 7.5h5M11 16.5h5"/>',
    serverBreak: '<path d="M10.6 5H5.5A1.5 1.5 0 0 0 4 6.5v11A1.5 1.5 0 0 0 5.5 19h4.1l2.2-4.8-2.7-2.7L12 7.2M15 5h3.5A1.5 1.5 0 0 1 20 6.5v11a1.5 1.5 0 0 1-1.5 1.5h-4.7l1.9-4.8-2.7-2.7 2.8-4.3M4 12h2.4m10.4 0H20M7 8.5h.01M7 15.5h.01"/>',
    back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    folderPlus: '<path d="M3.5 18V6.5c0-.6.4-1 1-1h4l2 2h9c.6 0 1 .4 1 1V18c0 .6-.4 1-1 1h-15c-.6 0-1-.4-1-1z"/><path d="M12 10.5v5M9.5 13h5"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    moon: '<path d="M20.5 13A8.5 8.5 0 1 1 11 3.5a6.5 6.5 0 0 0 9.5 9.5z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>',
    // —— 对话页 ——
    tThumbUp: '<path d="M7.5 10.5v9H5a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1z"/><path d="M7.5 10.5l3.6-6.3c.3-.5.9-.8 1.5-.6 1 .3 1.6 1.3 1.4 2.3l-.6 3.1h4.4c1.3 0 2.3 1.2 2 2.5l-1.2 5.8c-.2 1-1.1 1.7-2.1 1.7H7.5"/>',
    tThumbDown: '<path d="M16.5 13.5v-9H19a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1z"/><path d="M16.5 13.5l-3.6 6.3c-.3.5-.9.8-1.5.6-1-.3-1.6-1.3-1.4-2.3l.6-3.1H6.2c-1.3 0-2.3-1.2-2-2.5l1.2-5.8c.2-1 1.1-1.7 2.1-1.7h9"/>',
    tBookmark: '<path d="M7 4h10a1 1 0 0 1 1 1v15l-6-4-6 4V5a1 1 0 0 1 1-1z"/>',
    tChev: '<path d="M10 7.5l4.5 4.5-4.5 4.5"/>',
    tCheck: '<path d="M6 12.5l4 4 8-9"/>',
    tWarn: '<path d="M12 4.5l8.5 15h-17z"/><path d="M12 10.5v4M12 17.3h.01"/>',
    tFail: '<circle cx="12" cy="12" r="8"/><path d="M9.3 9.3l5.4 5.4M14.7 9.3l-5.4 5.4"/>',
    tBan: '<circle cx="12" cy="12" r="8"/><path d="M8.5 12h7"/>',
    tBranch: '<circle cx="7" cy="5.5" r="1.8"/><circle cx="7" cy="18.5" r="1.8"/><circle cx="17" cy="8" r="1.8"/><path d="M7 7.3v9.4M17 9.8c0 3.6-10 2.6-10 6.9"/>',
    tUser: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c.7-3.8 3.4-5.8 7-5.8s6.3 2 7 5.8"/>',
    tThink: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9V16h7v-2.1A6 6 0 0 0 12 3z"/>',
    tReplay: '<path d="M5 12a7 7 0 1 0 2.2-5.1"/><path d="M5 5.5v4h4"/>',
    // —— 工作空间：分栏开关、开始页、上传、缩放 ——
    // 与侧栏的 panel 图标左右镜像：同样的外框和线宽，分隔线在右侧
    tSide: '<rect x="3.5" y="4" width="17" height="16" rx="2"/><path d="M14.5 4v16"/>',
    tNav: '<circle cx="12" cy="12" r="8.5"/><path d="M15.6 8.4l-2.1 5.1-5.1 2.1 2.1-5.1z"/>',
    tUpload: '<path d="M12 15.5v-10M7.5 9.5L12 5l4.5 4.5"/><path d="M5 15.5V18a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 18v-2.5"/>',
    tMinus: '<path d="M5.5 12h13"/>',
    tSort: '<path d="M4 6.5h9M4 12h6.5M4 17.5h4M17 5v14M14 16l3 3 3-3"/>',
    tFull: '<path d="M4.5 9V4.5H9M15 4.5h4.5V9M19.5 15v4.5H15M9 19.5H4.5V15"/>',
    tFullExit: '<path d="M9 4.5V9H4.5M19.5 9H15V4.5M15 19.5V15h4.5M4.5 15H9v4.5"/>',
    tExpand: '<path d="M14 4.5h5.5V10M19.5 4.5L13 11M10 19.5H4.5V14M4.5 19.5L11 13"/>',
    tShrink: '<path d="M19.5 4.5L13.5 10.5M13.5 5.5v5h5M4.5 19.5l6-6M10.5 18.5v-5h-5"/>',
    tSpin: '<path d="M20 12a8 8 0 1 1-2.3-5.7"/><path d="M20 4.5v4h-4"/>',
    // 修订的三种查看方式：同一个文档轮廓，右下角分别是 回退 / 笔 / 对勾
    tDocOrig: '<path d="M12 20.5H7.5a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2H14l4 4v4"/><path d="M14 3.5v4h4"/><path d="M8.5 10.5h5M8.5 14h3"/><path d="M15 15h3.5a2.5 2.5 0 0 1 0 5H16"/><path d="M16.5 13.5L15 15l1.5 1.5"/>',
    tDocMark: '<path d="M12 20.5H7.5a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2H14l4 4V10"/><path d="M14 3.5v4h4"/><path d="M8.5 10.5h4M8.5 14h2.5"/><path d="M14.5 20.5l.5-2.5 4.5-4.5 2 2-4.5 4.5z"/>',
    tDocFinal: '<path d="M12 20.5H7.5a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2H14l4 4v5"/><path d="M14 3.5v4h4"/><path d="M8.5 10.5h5M8.5 14h3"/><path d="M14.5 17.5l2 2 3.8-4.3"/>',
    // 侧栏「论文工具」：圆角文档（报告文件仍用 paper，避免一改两处）
    tPaper: '<path d="M14 3.5H8A2 2 0 0 0 6 5.5v13a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7.5z"/><path d="M14 3.5v4h4"/><path d="M9.5 12h5M9.5 15.5h3.5"/>',
    tMore: '<circle cx="6" cy="12" r="1.4" style="fill:currentColor;stroke:none"/><circle cx="12" cy="12" r="1.4" style="fill:currentColor;stroke:none"/><circle cx="18" cy="12" r="1.4" style="fill:currentColor;stroke:none"/>',
    tTerm: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><path d="M7.5 9.5l3 2.5-3 2.5M12.5 15h4"/>',
    tDown: '<path d="M12 5.5v13M6.8 13.3l5.2 5.2 5.2-5.2"/>',
    tFiles: '<path d="M8 3.5h7l4 4V17H8z"/><path d="M15 3.5v4h4"/><path d="M5 7v13.5h10.5"/>',
    tTable: '<rect x="4" y="5" width="16" height="14" rx="1.5"/><path d="M4 10h16M4 14.5h16M10 10v9"/>',
    tCode: '<path d="M9 7.5L4.5 12 9 16.5M15 7.5l4.5 4.5-4.5 4.5"/>',
    tDownload: '<path d="M12 4.5v10.5M7.3 10.8L12 15.5l4.7-4.7"/><path d="M5 19.5h14"/>'
  };
  function icon(n, cls) { return '<svg viewBox="0 0 24 24"' + (cls ? ' class="' + cls + '"' : '') + ' aria-hidden="true">' + (I[n] || I.spark) + '</svg>'; }
  var toolKindIcons = Object.freeze({ skill: 'hammer', mcp: 'plugPair', agent: 'bot' });

  // 套件插画（线稿，低透明度，颜色取当前文字色）
  var ART = {
    gen: '<svg viewBox="0 0 220 180" fill="none" stroke="currentColor" stroke-width="1.1" style="color:var(--accent)">'
      + '<g transform="rotate(-12 140 90)"><rect x="70" y="18" width="110" height="140" rx="3" fill="var(--bg)" fill-opacity=".55"/><path d="M84 42h80M84 54h80M84 66h60M84 84h80M84 96h70M84 108h80"/></g>'
      + '<g transform="rotate(-4 140 90)"><rect x="96" y="28" width="110" height="140" rx="3" fill="var(--bg)" fill-opacity=".7"/><path d="M110 52h80M110 64h80M110 76h56M110 94h80M110 106h66M110 118h80M110 130h40"/></g></svg>',
    bio: '<svg viewBox="0 0 220 180" fill="none" stroke="currentColor" stroke-width="1.3" style="color:var(--teal)">'
      + (function () { var a = '', b = '', r = ''; for (var t = 0; t <= 1; t += 0.02) { var y = 10 + t * 170, x1 = 120 + 34 * Math.sin(t * 9 + 0.5), x2 = 120 - 34 * Math.sin(t * 9 + 0.5); a += (t ? 'L' : 'M') + x1.toFixed(1) + ' ' + y.toFixed(1); b += (t ? 'L' : 'M') + x2.toFixed(1) + ' ' + y.toFixed(1); }
        for (var k = 0; k < 18; k++) { var tt = k / 17, yy = 10 + tt * 170, xa = 120 + 34 * Math.sin(tt * 9 + 0.5), xb = 120 - 34 * Math.sin(tt * 9 + 0.5); r += '<path d="M' + xa.toFixed(1) + ' ' + yy.toFixed(1) + 'L' + xb.toFixed(1) + ' ' + yy.toFixed(1) + '" stroke-width=".7" stroke-dasharray="2 2"/>'; }
        return '<path d="' + a + '"/><path d="' + b + '"/>' + r; })() + '</svg>',
    mat: '<svg viewBox="0 0 220 180" fill="none" stroke="currentColor" stroke-width="1.1" style="color:var(--violet)">'
      + [[150, 26, 14], [96, 52, 10], [182, 74, 9], [130, 98, 13], [74, 120, 8], [176, 136, 12], [110, 160, 7]].map(function (c) { return '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + c[2] + '" fill="currentColor" fill-opacity=".14"/>'; }).join('')
      + '<path d="M150 26L96 52M96 52L130 98M130 98L182 74M130 98L176 136M130 98L74 120M176 136L110 160" stroke-dasharray="3 3"/>'
      + '<path d="M196 30c10 8 14 18 12 30M58 90c-8 10-8 22 0 32" /></svg>'
  };

  // 侧栏：顶部（搜索、Logo、主导航）固定，中间（项目、最近）可滚动，底部（头像、更新）始终可见
  var BASE_PROJ = ['科学研究', '生命科学-1', '通用模板', '物质科学', '生命科学-22', '生命科学', 'general'];
  var PROJECT_STATE = { names: {}, deleted: [], dirs: {}, pins: [] };
  try { var savedProjects = JSON.parse(localStorage.getItem('pm-project-state') || '{}'); if (savedProjects && typeof savedProjects === 'object') {
    PROJECT_STATE.names = savedProjects.names || {}; PROJECT_STATE.deleted = Array.isArray(savedProjects.deleted) ? savedProjects.deleted : []; PROJECT_STATE.dirs = savedProjects.dirs || {};
    PROJECT_STATE.pins = Array.isArray(savedProjects.pins) ? savedProjects.pins.filter(function (p, i, list) { return typeof p === 'string' && list.indexOf(p) === i; }) : [];
  } } catch (e) {}
  function saveProjectState() { try { localStorage.setItem('pm-project-state', JSON.stringify(PROJECT_STATE)); } catch (e) {} }
  function originalProject(name) { return BASE_PROJ.filter(function (p) { return p === name || PROJECT_STATE.names[p] === name; })[0] || ''; }
  function projectName(name) { return PROJECT_STATE.names[name] || name; }
  function projectDeleted(name) { var original = originalProject(name); return !!original && PROJECT_STATE.deleted.indexOf(original) >= 0; }
  var PROJ = BASE_PROJ.filter(function (p) { return !projectDeleted(p); }).map(projectName);
  /* 用户新建的项目存在本机（pm-projects），排在最前面 */
  var MINE = []; try { MINE = JSON.parse(localStorage.getItem('pm-projects') || '[]') || []; } catch (e) {}
  MINE.slice().reverse().forEach(function (o) { if (PROJ.indexOf(o.name) < 0) PROJ.unshift(o.name); });
  // 最近项目暂不开放；保留实现，后续启用时只需打开此开关。
  var RECENT_PROJECTS_ENABLED = false;
  var PROJECT_USE = {}; try { PROJECT_USE = JSON.parse(localStorage.getItem('pm-project-use') || '{}') || {}; } catch (e) {}
  var RECENT_PROJECTS_HIDDEN = false;
  var RECENT_PROJECTS_SELECTED = false;
  try { RECENT_PROJECTS_HIDDEN = localStorage.getItem('pm-recent-projects-hidden-v3') === '1'; } catch (e) {}
  function setRecentProjectsVisible(visible) {
    if (!RECENT_PROJECTS_ENABLED) return;
    RECENT_PROJECTS_HIDDEN = !visible;
    RECENT_PROJECTS_SELECTED = false;
    try { localStorage.setItem('pm-recent-projects-hidden-v3', visible ? '0' : '1'); } catch (e) {}
    renderRecentProjects();
  }
  function hideRecentProjectsAfterSelection() { if (!RECENT_PROJECTS_ENABLED) return; RECENT_PROJECTS_SELECTED = true; renderRecentProjects(); }
  function noteProjectUse(name) {
    if (!RECENT_PROJECTS_ENABLED) return;
    if (!name || PROJ.indexOf(name) < 0) return;
    PROJECT_USE[name] = Date.now();
    try { localStorage.setItem('pm-project-use', JSON.stringify(PROJECT_USE)); } catch (e) {}
    renderRecentProjects();
  }
  function recentProjects() {
    var items = Object.create(null), chats = g.CHAT ? g.CHAT.list() : [];
    MINE.forEach(function (p) {
      if (p && p.name && PROJ.indexOf(p.name) >= 0) items[p.name] = { name: p.name, created: Number(p.at) || 0, used: 0 };
    });
    chats.forEach(function (c) {
      if (!c || c.seed || !c.proj || !items[c.proj]) return;
      var made = parseInt(String(c.id).slice(1, 9), 36);
      if (!Number.isFinite(made) || made < 1577836800000 || made > Date.now()) return;
      items[c.proj].used = Math.max(items[c.proj].used, made);
    });
    Object.keys(items).forEach(function (name) { items[name].used = Math.max(items[name].used, Number(PROJECT_USE[name]) || 0); });
    return Object.keys(items).map(function (name) { return items[name]; }).filter(function (p) { return p.used || p.created; })
      .sort(function (a, b) { return (b.used || b.created) - (a.used || a.created) || a.name.localeCompare(b.name, 'zh-CN'); }).slice(0, 3);
  }
  function projectTime(at) {
    var delta = Math.max(0, Date.now() - at), day = 86400000;
    if (delta < 60000) return '刚刚';
    if (delta < 3600000) return Math.floor(delta / 60000) + ' 分钟前';
    if (delta < day) return Math.floor(delta / 3600000) + ' 小时前';
    if (delta < 7 * day) return Math.floor(delta / day) + ' 天前';
    var d = new Date(at); return (d.getFullYear() === new Date().getFullYear() ? '' : d.getFullYear() + ' 年 ') + (d.getMonth() + 1) + ' 月 ' + d.getDate() + ' 日';
  }
  function renderRecentProjects() {
    var section = document.getElementById('recent-projects'), list = document.getElementById('recent-project-list');
    if (!section || !list) return;
    if (!RECENT_PROJECTS_ENABLED) { section.hidden = true; if (list.innerHTML) list.innerHTML = ''; return; }
    var projects = recentProjects();
    var prompt = document.getElementById('ta');
    section.hidden = RECENT_PROJECTS_HIDDEN || RECENT_PROJECTS_SELECTED || !projects.length || !!(prompt && prompt.value.trim());
    if (section.hidden) { list.innerHTML = ''; return; }
    document.getElementById('recent-projects-title').textContent = '最近项目';
    list.innerHTML = projects.map(function (p) {
      var at = p.used || p.created, label = at ? (p.used ? '最近使用 ' : '创建于 ') + projectTime(at) : '暂无使用记录';
      return '<button type="button" class="recent-project-row" data-recent-proj="' + esc(p.name) + '" aria-label="在' + esc(p.name) + '项目中提问，' + esc(label) + '">'
        + '<span class="mi" aria-hidden="true">' + icon(p.name === 'general' ? 'globe' : 'folder') + '</span>'
        + '<span class="recent-project-name">' + esc(p.name) + '</span>'
        + (at ? '<time class="recent-project-time" datetime="' + new Date(at).toISOString() + '">' + esc(label) + '</time>' : '<span class="recent-project-time">' + esc(label) + '</span>') + '</button>';
    }).join('');
  }
  /* 项目下的会话：真实对话按创建时选的项目归入；没有真实对话的项目用占位会话示意 */
  var PROJ_PH = { '物质科学': ['钙钛矿薄膜稳定性综述', '锂电正极材料高通量筛选', '金属有机框架吸附性能对比'], '生命科学-22': ['单细胞数据质控', 'CRISPR 脱靶位点预测'], '生命科学': ['蛋白互作网络分析', '论文精读：MASA'], 'general': ['打招呼', '上海天气查询Agent'], '通用模板': ['周报模板整理'] };
  var projOpen = {}, projAll = false;
  try { projOpen = JSON.parse(localStorage.getItem('pm-proj-open') || '{}') || {}; } catch (e) {}
  /* ---------- 侧栏会话行：置顶区的任务操作从「更多」菜单进入 ----------
     真实会话用 c:id，示例会话（占位）用 p:标题 作为置顶的键 */
  var PINS = []; try { PINS = JSON.parse(localStorage.getItem('pm-pins') || '[]') || []; } catch (e) {}
  function savePins() { try { localStorage.setItem('pm-pins', JSON.stringify(PINS)); } catch (e) {} }
  function srRow(o, inPinnedList) {
    var pinned = PINS.indexOf(o.key) >= 0;
    var pinLabel = pinned ? '取消置顶' : '置顶';
    var pinButton = inPinnedList ? '' : '<button type="button" class="sr-b sr-pin" data-sr-pin aria-pressed="' + pinned + '" aria-label="' + pinLabel + '" data-tip="' + pinLabel + '">' + icon(pinned ? 'pinSolid' : 'pin') + '</button>';
    return '<div class="sr' + (pinned && !inPinnedList ? ' is-pin' : '') + '" data-key="' + esc(o.key) + '" data-title="' + esc(o.title) + '"' + (o.id ? ' data-id="' + o.id + '"' : '') + (o.proj ? ' data-sproj="' + esc(o.proj) + '"' : '') + '>'
      + '<a' + (o.cls ? ' class="' + o.cls + '"' : '') + ' href="' + (o.id ? '#chat/' + o.id : '#') + '"' + (o.id ? '' : ' data-ph="1"') + '>' + (o.icon ? icon(o.icon) : '') + '<span>' + esc(o.title) + '</span>' + (o.mark || '') + '</a>'
      + '<span class="sr-acts">' + pinButton
      + '<button type="button" class="sr-b" data-sr-more aria-haspopup="menu" aria-expanded="false" aria-label="更多操作">' + icon('tMore') + '</button></span></div>';
  }
  /* 占位会话的演示状态：让侧栏能看到「运行中」「未读」长什么样 */
  var PH_STATE = { '钙钛矿薄膜稳定性综述': 'running', '单细胞数据质控': 'unread', 'CRISPR 脱靶位点预测': 'unread' };
  function phMark(t) { var st = PH_STATE[t]; return st ? chatMark({ state: st === 'running' ? 'running' : '', unread: st === 'unread' }) : ''; }
  function chatMark(c) {
    if (c.state === 'interrupted') return '<i class="rc-mark interrupted" role="img" aria-label="任务已中断" title="任务已中断"></i>';
    if (c.state === 'confirm') return '<i class="rc-mark wait" role="img" aria-label="待确认" title="待确认"></i>';
    if (c.state === 'running') return '<i class="rc-mark run" title="运行中"></i>';
    return c.unread ? '<i class="rc-mark unread" title="未读"></i>' : '';
  }
  function pinList() {
    var cur = g.CHAT ? g.CHAT.currentId() : null, chats = g.CHAT ? g.CHAT.list() : [];
    var rows = PINS.map(function (k) {
      if (k.indexOf('c:') === 0) { var c = chats.filter(function (x) { return 'c:' + x.id === k; })[0]; return c && srRow({ key: k, id: c.id, title: c.title, proj: c.proj, icon: 'msg', mark: chatMark(c), cls: c.id === cur ? 'on' : '' }, true); }
      return srRow({ key: k, title: k.slice(2), icon: 'msg' }, true);
    }).filter(Boolean);
    return pinnedProjects().map(projectRow).join('') + rows.join('');
  }
  function refreshPins() {
    var box = document.querySelector('[data-list="pin"]'), h = document.querySelector('[data-pin-h]'); if (!box) return;
    var html = pinList(); box.innerHTML = html; box.hidden = h.hidden = !html;
  }
  function projChats(p) { return (g.CHAT ? g.CHAT.list() : []).filter(function (c) { return c.proj === p; }); }
  function pinnedProjects() { return PROJECT_STATE.pins.filter(function (p) { return PROJ.indexOf(p) >= 0; }); }
  function unpinnedProjects() { return PROJ.filter(function (p) { return PROJECT_STATE.pins.indexOf(p) < 0; }); }
  function projectLink(name) { return Array.from(document.querySelectorAll('.pj-h')).find(function (link) { return link.dataset.proj === name; }); }
  function toggleProjectPin(name, fromKeyboard) {
    if (PROJ.indexOf(name) < 0) return;
    var i = PROJECT_STATE.pins.indexOf(name);
    if (i < 0) PROJECT_STATE.pins.unshift(name); else PROJECT_STATE.pins.splice(i, 1);
    if (i >= 0 && unpinnedProjects().indexOf(name) >= 5) projAll = true;
    saveProjectState(); refreshProj();
    var link = projectLink(name);
    if (link) {
      link.scrollIntoView({ block: 'nearest' });
      if (fromKeyboard) link.focus({ preventScroll: true });
    }
    toast(i < 0 ? '已置顶项目「' + name + '」' : '已取消置顶项目「' + name + '」');
  }
  function projectRow(p) {
    var cur = g.CHAT ? g.CHAT.currentId() : null, name = esc(p);
    var pinned = PROJECT_STATE.pins.indexOf(p) >= 0;
    var chats = projChats(p), ph = PROJ_PH[originalProject(p) || p] || [], hasCur = chats.some(function (c) { return c.id === cur; });
    var open = projOpen[p] === undefined ? hasCur : projOpen[p];
    var rows = chats.map(function (c) { return srRow({ key: 'c:' + c.id, id: c.id, title: c.title, proj: p, mark: chatMark(c), cls: 'pj-c' + (c.id === cur ? ' on' : '') }); })
      .concat(ph.map(function (t) { return srRow({ key: 'p:' + t, title: t, proj: p, mark: phMark(t), cls: 'pj-c' }); }));
    return '<div class="pj' + (open ? ' open' : '') + (hasCur ? ' has-cur' : '') + (pinned ? ' is-pin' : '') + '"><div class="pj-head">'
      + '<a href="#" class="pj-h" data-proj="' + name + '" aria-expanded="' + open + '">' + icon(p === 'general' ? 'globe' : 'folder') + '<span title="' + name + '">' + name + '</span>'
      + '<i class="pj-end pj-ch" aria-hidden="true">' + icon('tChev') + '</i></a>'
      + '<div class="pj-actions"><button type="button" class="pj-more" data-pj-more aria-label="' + name + '的更多操作" aria-haspopup="menu" aria-expanded="false">' + icon('tMore') + '</button>'
      + '<button type="button" class="pj-new" data-pj-new aria-label="在「' + name + '」中新建任务" data-tip="新建任务">' + icon('compose') + '</button></div></div>'
      + (open ? '<div class="pj-l">' + (rows.length ? rows.join('') : '<span class="pj-e">还没有任务会话</span>') + '</div>' : '') + '</div>';
  }
  function projList() {
    var projects = unpinnedProjects(), show = projAll ? projects : projects.slice(0, 5);
    return show.map(projectRow).join('') + (projects.length > 5 ? '<button type="button" class="more" data-more-proj>' + (projAll ? '收起' : '展开更多') + '</button>' : '');
  }
  function refreshProj() { pjMenuClose(); var box = document.querySelector('[data-list="proj"]'); if (box) box.innerHTML = projList(); refreshPins(); }
  var pjm = null, pjRowEl = null;
  function pjMenuClose() {
    if (!pjm || pjm.hidden) return;
    pjm.hidden = true;
    if (pjRowEl) { pjRowEl.classList.remove('menu-on'); var btn = pjRowEl.querySelector('[data-pj-more]'); if (btn) btn.setAttribute('aria-expanded', 'false'); }
    pjRowEl = null;
  }
  function pjMenuOpen(btn) {
    var row = btn.closest('.pj-head'); if (!row) return;
    if (!pjm) { pjm = document.createElement('div'); pjm.className = 'sr-menu pj-menu'; pjm.setAttribute('role', 'menu'); pjm.hidden = true; document.body.appendChild(pjm); }
    pjMenuClose(); pjRowEl = row; row.classList.add('menu-on'); btn.setAttribute('aria-expanded', 'true');
    var pinned = row.parentNode.classList.contains('is-pin');
    pjm.innerHTML = '<button type="button" class="me-i" role="menuitem" data-pj-action="pin">' + icon(pinned ? 'pinSolid' : 'pin') + '<span>' + (pinned ? '取消置顶' : '置顶') + '</span></button>'
      + '<button type="button" class="me-i" role="menuitem" data-pj-action="rename">' + icon('pen') + '<span>编辑项目</span></button>'
      + '<button type="button" class="me-i" role="menuitem" data-pj-action="folder">' + icon('folderOut') + '<span>打开本地文件夹</span></button>'
      + '<i class="me-div"></i><button type="button" class="me-i is-out" role="menuitem" data-pj-action="delete">' + icon('trash') + '<span>删除项目</span></button>';
    pjm.hidden = false;
    var r = btn.getBoundingClientRect(), w = pjm.offsetWidth, h = pjm.offsetHeight;
    var right = row.getBoundingClientRect().right;
    pjm.style.left = (right + w + 16 < innerWidth ? right + 8 : Math.max(8, r.left - w - 8)) + 'px';
    pjm.style.top = Math.max(8, Math.min(innerHeight - h - 8, r.top - 6)) + 'px';
    pjm.firstElementChild.focus({ preventScroll: true });
  }
  document.addEventListener('click', function (e) {
    var act = e.target.closest('[data-pj-action]');
    if (act && pjRowEl) {
      e.preventDefault(); e.stopPropagation(); var name = pjRowEl.querySelector('[data-proj]').dataset.proj, action = act.dataset.pjAction;
      var trigger = pjRowEl.querySelector('[data-pj-more]');
      trigger.focus({ preventScroll: true }); pjMenuClose();
      if (action === 'pin') toggleProjectPin(name, e.detail === 0);
      else if (action === 'rename') newProject(name); else if (action === 'delete') confirmDeleteProject(name);
      else if (action === 'folder') toast('原型演示：在访达中打开「' + name + '」的项目文件夹');
      return;
    }
    var more = e.target.closest('[data-pj-more]');
    if (more) { e.preventDefault(); e.stopPropagation(); srClose(); if (pjm && !pjm.hidden && pjRowEl === more.closest('.pj-head')) pjMenuClose(); else pjMenuOpen(more); return; }
    if (pjm && !pjm.hidden && !e.target.closest('.pj-menu')) pjMenuClose();
  }, true);
  document.addEventListener('keydown', function (e) {
    if (!pjm || pjm.hidden) return;
    if (e.key === 'Escape') {
      pjRowEl.querySelector('[data-pj-more]').focus({ preventScroll: true });
      pjMenuClose();
    } else if (pjm.contains(e.target) && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      e.preventDefault();
      var items = Array.from(pjm.querySelectorAll('[data-pj-action]'));
      var step = e.key === 'ArrowDown' ? 1 : -1;
      items[(items.indexOf(e.target) + step + items.length) % items.length].focus();
    }
  });
  document.addEventListener('scroll', function (e) { if (pjm && !pjm.hidden && e.target.closest && e.target.closest('.side-scroll')) pjMenuClose(); }, true);
  var RECENT = ['身份确认', '打招呼', '打招呼', '上海天气查询Agent', '上海天气查询Agent', '单细胞数据质控', '论文精读：MASA'];
  function projectPlaceholder(title) { return Object.keys(PROJ_PH).some(function (p) { return PROJ_PH[p].indexOf(title) >= 0; }); }
  function list(items, open, folder) {
    var show = open ? items : items.slice(0, 5);
    return show.map(function (p) { return '<a href="#">' + (folder ? icon(p === 'general' ? 'globe' : 'folder') : '') + '<span>' + p + '</span></a>'; }).join('')
      + (items.length > 5 ? '<button type="button" class="more" data-more-list>' + (open ? '收起' : '展开更多') + '</button>' : '');
  }
  /* 最近只展示未归入项目的任务；项目任务和占位条目只在对应项目下展示。 */
  var recentOpen = false;
  function recentList(open) {
    recentOpen = open;
    var chats = g.CHAT ? g.CHAT.list() : [], cur = g.CHAT ? g.CHAT.currentId() : null;
    chats = chats.filter(function (c) { return !c.proj && PINS.indexOf('c:' + c.id) < 0; });
    var rows = chats.map(function (c) { return srRow({ key: 'c:' + c.id, id: c.id, title: c.title, proj: c.proj, mark: chatMark(c), cls: c.id === cur ? 'on' : '' }); })
      .concat(RECENT.filter(function (p, i) { return RECENT.indexOf(p) === i && PINS.indexOf('p:' + p) < 0 && !projectPlaceholder(p); }).map(function (p) { return srRow({ key: 'p:' + p, title: p, mark: phMark(p) }); }));
    var limit = Math.max(5, chats.length);
    return (open ? rows : rows.slice(0, limit)).join('')
      + (rows.length > limit ? '<button type="button" class="more" data-more-list>' + (open ? '收起' : '展开更多') + '</button>' : '');
  }
  function refreshRecent() { var box = document.querySelector('[data-list="recent"]'); if (box) box.innerHTML = recentList(recentOpen); refreshProj(); renderRecentProjects(); }
  /* 侧栏顶部与收起后的小工具条共用同一种图标按钮 */
  function sideBtn(act, ic, label) { return '<button type="button" class="side-ib" data-side="' + act + '" aria-label="' + label + '" data-tip="' + label + '">' + icon(ic) + '</button>'; }
  /* 收起导航：侧栏隐藏，左上角留下 搜索 / 展开 / 新建任务 三个图标；状态记在本机 */
  function setSide(collapsed) {
    document.documentElement.classList.toggle('side-collapsed', collapsed);
    try { localStorage.setItem('pm-side', collapsed ? 'collapsed' : 'open'); } catch (e) {}
    try { window.dispatchEvent(new Event('resize')); } catch (e) {}
    var f = document.querySelector(collapsed ? '#side-mini [data-side="expand"]' : '#side [data-side="collapse"]'); if (f && document.activeElement && document.activeElement.closest && document.activeElement.closest('[data-side]')) f.focus();
  }
  function sidebar(active) {
    active = active || 'plugin';
    var nav = [['plus', '新建任务', 'task', 'index.html#new'], ['plug', '科研插件', 'plugin', 'index.html']];
    var explore = [['tPaper', '论文工具', 'https://discovery.intern-ai.org.cn/paper'], ['app', '科研应用', 'https://discovery.intern-ai.org.cn/app']];
    return '<div class="side-head"><div class="side-top">' + sideBtn('search', 'search', '搜索') + sideBtn('collapse', 'panel', '收起导航') + '</div>'
      + '<a class="brand" href="index.html#new" data-nav="task">' + (g.LOGO_SVG || '书生·端砚') + '</a>'
      + '<nav class="nav">' + nav.map(function (n) {
        return '<a href="' + n[3] + '" data-nav="' + n[2] + '"' + (n[2] === active ? ' class="on"' : '') + '>' + icon(n[0]) + n[1] + '</a>';
      }).join('')
      + '<div class="side-explore"><button type="button" class="explore-toggle" aria-expanded="false" aria-controls="side-explore-links">' + icon('explore') + '探索更多' + icon('tChev', 'explore-chevron') + '</button>'
      + '<div class="side-fly explore-links" id="side-explore-links" hidden>' + explore.map(function (link) {
        return '<a class="me-i" href="' + link[2] + '" target="_blank" rel="noopener noreferrer" title="在新标签页打开 ' + link[1] + '">' + icon(link[0]) + '<span>' + link[1] + '</span><span class="ext" aria-label="（新标签页）">' + icon('ext') + '</span></a>';
      }).join('') + '</div></div></nav></div>'
      + '<div class="side-scroll"><h6 data-pin-h' + (pinList() ? '' : ' hidden') + '>置顶</h6><div class="list" data-list="pin"' + (pinList() ? '' : ' hidden') + '>' + pinList() + '</div><div class="side-sec"><h6>项目</h6><button type="button" class="side-ib side-add" data-new-proj data-tip="新建项目" aria-label="新建项目">' + icon('plusS') + '</button></div><div class="list" data-list="proj">' + projList() + '</div>'
      + '<h6>最近</h6><div class="list" data-list="recent">' + recentList(false) + '</div></div>'
      + '<div class="side-foot"><div class="me" id="me"><button type="button" class="avatar" id="me-btn" aria-label="账户菜单" aria-haspopup="true" aria-expanded="false">研</button>'
      + meMenu() + '</div>' + updHtml() + '</div>';
  }
  /* ---------- 更新提示：侧栏底部、头像右侧的小胶囊，书生探头提醒；点一下开始下载并显示进度，下载完变成「重启更新」 ---------- */
  var FACE_SMILE = "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"1.2 1.15 18 18\"><path fill=\"currentColor\" d=\"M11.2791 4.05704C11.4929 4.05039 12.0281 4.09952 12.2615 4.1254C13.8667 4.30347 15.5617 5.02586 16.6033 6.29337C17.4755 7.35496 17.7633 8.62463 17.7097 9.97599C17.6953 10.3366 17.6122 10.7171 17.5759 11.0678C17.615 11.0978 17.8561 11.114 17.9246 11.1352C18.4635 11.3037 18.7632 11.7511 18.9099 12.2807C19.0837 12.885 19.0078 13.5342 18.7 14.0824C18.4032 14.6039 18.0398 14.7687 17.4861 14.9203C17.3316 15.5877 16.8603 16.2842 16.365 16.7455C14.9093 18.1009 12.8119 18.6074 10.8738 18.5619C10.4598 18.5505 10.0465 18.5019 9.64136 18.4164C8.67131 18.2163 7.37848 17.6405 6.82397 16.7973C6.35172 16.8978 5.83502 16.9551 5.35718 16.8608C4.14913 16.6218 3.14157 15.4009 3.3728 14.1479C3.46681 13.6398 3.78475 13.3066 4.2019 13.0326C3.54853 11.4465 3.45573 9.8917 4.04761 8.45548L1.44604 9.82657L1.41089 7.40958L4.56323 7.46427L2.85327 6.98868L3.65991 4.9545L5.55249 6.35489C6.1468 5.84931 6.92134 5.35329 7.34155 5.11173C8.56695 4.42557 9.8778 4.1007 11.2791 4.05704ZM14.6882 7.04044C13.9444 7.09888 13.4702 7.41696 12.9216 7.84317C12.1066 8.4761 11.382 8.16914 10.5037 7.92521C10.0762 7.80658 9.43456 7.80552 8.99097 7.86661C8.16277 8.03161 7.41398 8.46214 6.83862 9.09806C5.56886 10.5025 6.54026 12.46 7.0437 13.975C7.12606 14.2228 7.2597 14.5751 7.36597 14.8051C6.41637 14.6635 5.91995 14.4155 5.45581 13.5053C5.02134 13.5286 4.64678 13.5718 4.33472 13.9145C3.63644 14.6822 4.486 15.8852 5.29761 16.143C5.54775 16.2223 5.79436 16.2528 6.05542 16.2348C6.44506 16.2259 6.78877 16.0711 7.16187 16.0102C7.22326 16.1076 7.35163 16.3244 7.41675 16.4067C7.65032 16.7543 8.30908 17.2127 8.68042 17.3861C10.7127 18.3351 13.3313 17.9584 15.2 16.7983C16.0419 16.2753 16.6979 15.4575 16.9421 14.4926C16.9576 14.4328 16.9864 14.3488 17.0085 14.2904C17.3694 14.2592 17.6949 14.2395 17.9431 13.932C18.1777 13.641 18.2966 13.1798 18.2566 12.8119C18.2001 12.2933 18.0335 11.93 17.4919 11.8022C17.4856 12.282 17.3809 12.7689 17.0388 13.1254C17.0553 12.5345 16.9955 11.9363 16.9656 11.3422C16.9013 10.0639 16.9066 8.5572 15.9978 7.54532C15.7006 7.21448 15.1286 6.997 14.6882 7.04044ZM10.1179 11.0277C10.5521 10.9268 10.9938 11.2292 11.1042 11.7035L11.3669 12.8344C11.4773 13.3089 11.2142 13.7754 10.78 13.8764C10.346 13.9771 9.90516 13.6747 9.79468 13.2006L9.53101 12.0697C9.42067 11.5953 9.6837 11.1288 10.1179 11.0277ZM14.9294 10.1781C15.338 10.0976 15.7434 10.4076 15.8347 10.8705L16.0525 11.974C16.1436 12.4369 15.8858 12.8779 15.4773 12.9584C15.0689 13.0386 14.6642 12.7278 14.573 12.265L14.3552 11.1625C14.264 10.6996 14.521 10.2588 14.9294 10.1781ZM8.44116 1.73966C8.9992 1.69108 9.60745 1.82351 10.1033 2.0795C10.8497 2.465 11.2465 2.99908 11.4998 3.78067C11.2701 3.73875 10.9117 3.73399 10.6726 3.73771C9.3776 3.75793 8.34084 4.07409 7.20386 4.65763C6.69625 4.93185 6.31432 5.22986 5.86792 5.59122C5.78955 5.65499 5.60638 5.89562 5.55151 5.90372C5.43369 5.79698 5.3462 5.20307 5.32983 5.0297C5.15248 3.14945 6.68674 1.88973 8.44116 1.73966Z\"/><path d=\"M11 15.06C12.05 16.25 13.91 15.93 14.7 14.45\" fill=\"none\" stroke=\"#1A2332\" stroke-width=\"0.9\" stroke-linecap=\"round\"/></svg>", FACE_PLAIN = "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"1.2 1.15 18 18\"><path fill=\"currentColor\" d=\"M11.2791 4.05704C11.4929 4.05039 12.0281 4.09952 12.2615 4.1254C13.8667 4.30347 15.5617 5.02586 16.6033 6.29337C17.4755 7.35496 17.7633 8.62463 17.7097 9.97599C17.6953 10.3366 17.6122 10.7171 17.5759 11.0678C17.615 11.0978 17.8561 11.114 17.9246 11.1352C18.4635 11.3037 18.7632 11.7511 18.9099 12.2807C19.0837 12.885 19.0078 13.5342 18.7 14.0824C18.4032 14.6039 18.0398 14.7687 17.4861 14.9203C17.3316 15.5877 16.8603 16.2842 16.365 16.7455C14.9093 18.1009 12.8119 18.6074 10.8738 18.5619C10.4598 18.5505 10.0465 18.5019 9.64136 18.4164C8.67131 18.2163 7.37848 17.6405 6.82397 16.7973C6.35172 16.8978 5.83502 16.9551 5.35718 16.8608C4.14913 16.6218 3.14157 15.4009 3.3728 14.1479C3.46681 13.6398 3.78475 13.3066 4.2019 13.0326C3.54853 11.4465 3.45573 9.8917 4.04761 8.45548L1.44604 9.82657L1.41089 7.40958L4.56323 7.46427L2.85327 6.98868L3.65991 4.9545L5.55249 6.35489C6.1468 5.84931 6.92134 5.35329 7.34155 5.11173C8.56695 4.42557 9.8778 4.1007 11.2791 4.05704ZM14.6882 7.04044C13.9444 7.09888 13.4702 7.41696 12.9216 7.84317C12.1066 8.4761 11.382 8.16914 10.5037 7.92521C10.0762 7.80658 9.43456 7.80552 8.99097 7.86661C8.16277 8.03161 7.41398 8.46214 6.83862 9.09806C5.56886 10.5025 6.54026 12.46 7.0437 13.975C7.12606 14.2228 7.2597 14.5751 7.36597 14.8051C6.41637 14.6635 5.91995 14.4155 5.45581 13.5053C5.02134 13.5286 4.64678 13.5718 4.33472 13.9145C3.63644 14.6822 4.486 15.8852 5.29761 16.143C5.54775 16.2223 5.79436 16.2528 6.05542 16.2348C6.44506 16.2259 6.78877 16.0711 7.16187 16.0102C7.22326 16.1076 7.35163 16.3244 7.41675 16.4067C7.65032 16.7543 8.30908 17.2127 8.68042 17.3861C10.7127 18.3351 13.3313 17.9584 15.2 16.7983C16.0419 16.2753 16.6979 15.4575 16.9421 14.4926C16.9576 14.4328 16.9864 14.3488 17.0085 14.2904C17.3694 14.2592 17.6949 14.2395 17.9431 13.932C18.1777 13.641 18.2966 13.1798 18.2566 12.8119C18.2001 12.2933 18.0335 11.93 17.4919 11.8022C17.4856 12.282 17.3809 12.7689 17.0388 13.1254C17.0553 12.5345 16.9955 11.9363 16.9656 11.3422C16.9013 10.0639 16.9066 8.5572 15.9978 7.54532C15.7006 7.21448 15.1286 6.997 14.6882 7.04044ZM10.1179 11.0277C10.5521 10.9268 10.9938 11.2292 11.1042 11.7035L11.3669 12.8344C11.4773 13.3089 11.2142 13.7754 10.78 13.8764C10.346 13.9771 9.90516 13.6747 9.79468 13.2006L9.53101 12.0697C9.42067 11.5953 9.6837 11.1288 10.1179 11.0277ZM14.9294 10.1781C15.338 10.0976 15.7434 10.4076 15.8347 10.8705L16.0525 11.974C16.1436 12.4369 15.8858 12.8779 15.4773 12.9584C15.0689 13.0386 14.6642 12.7278 14.573 12.265L14.3552 11.1625C14.264 10.6996 14.521 10.2588 14.9294 10.1781ZM8.44116 1.73966C8.9992 1.69108 9.60745 1.82351 10.1033 2.0795C10.8497 2.465 11.2465 2.99908 11.4998 3.78067C11.2701 3.73875 10.9117 3.73399 10.6726 3.73771C9.3776 3.75793 8.34084 4.07409 7.20386 4.65763C6.69625 4.93185 6.31432 5.22986 5.86792 5.59122C5.78955 5.65499 5.60638 5.89562 5.55151 5.90372C5.43369 5.79698 5.3462 5.20307 5.32983 5.0297C5.15248 3.14945 6.68674 1.88973 8.44116 1.73966Z\"/></svg>";
  /* 给书生头像加腮红和眼睛高光（坐标对应头像路径里的脸颊和眼睛位置） */
  var BLUSH = '<ellipse class="blush" cx="8.95" cy="14.3" rx="1" ry=".55"/><ellipse class="blush" cx="16.45" cy="13.2" rx=".95" ry=".52"/>'
    /* 眼睛里的高光：每只眼睛左上一大一小两点，眼神就不空了 */
    + '<circle class="glint" cx="10.18" cy="11.78" r=".36"/><circle class="glint" cx="10.78" cy="12.98" r=".14"/><circle class="glint" cx="14.95" cy="10.86" r=".34"/><circle class="glint" cx="15.5" cy="12.02" r=".13"/>';
  function blush(svg) { return String(svg).replace(/<\/svg>\s*$/, BLUSH + '</svg>'); }
  FACE_SMILE = blush(FACE_SMILE); FACE_PLAIN = blush(FACE_PLAIN);
  var UPD = { ver: '0.9.5', st: 'new', pct: 0 };
  try { if (localStorage.getItem('pm-upd-done') === UPD.ver) UPD.st = 'done'; } catch (e) {}
  function updHtml() {
    if (UPD.st === 'done') return '';
    var t = UPD.st === 'new' ? '有更新' : UPD.st === 'dl' ? '下载中 ' + UPD.pct + '%' : UPD.st === 'restart' ? '正在重启…' : '重启更新';
    var label = UPD.st === 'new' ? '有新版本 ' + UPD.ver + '，点击下载更新' : UPD.st === 'dl' ? '正在下载新版本，已完成 ' + UPD.pct + '%' : UPD.st === 'ready' ? '新版本已下载，点击重启完成更新' : '正在重启';
    return '<button type="button" class="upd" id="upd" data-st="' + UPD.st + '" aria-label="' + label + '"' + (UPD.st === 'dl' || UPD.st === 'restart' ? ' aria-busy="true"' : '') + '>'
      + (UPD.st === 'dl' ? '<span class="upd-fill" style="width:' + UPD.pct + '%"></span>' : '')
      + '<span class="upd-t" aria-live="polite">' + t + '</span></button>';
  }
  var updSubs = [];
  function updDraw() { updSubs.forEach(function (f) { try { f(UPD); } catch (e) {} }); var b = document.getElementById('upd'); if (!b) return; if (UPD.st === 'done') { b.remove(); return; } var tmp = document.createElement('div'); tmp.innerHTML = updHtml(); var nb = tmp.firstChild, focused = document.activeElement === b; b.replaceWith(nb); if (focused) nb.focus(); }
  function updClick() {
    if (UPD.st === 'new') {
      UPD.st = 'dl'; UPD.pct = 0; updDraw();
      var tm = setInterval(function () { UPD.pct = Math.min(100, UPD.pct + 3 + Math.floor(Math.random() * 7)); if (UPD.pct >= 100) { clearInterval(tm); UPD.st = 'ready'; if (g.MARKET) g.MARKET.toast('新版本已下载，重启端砚即可完成更新'); } updDraw(); }, 220);
    } else if (UPD.st === 'ready') {
      UPD.st = 'restart'; updDraw();
      setTimeout(function () { UPD.st = 'done'; try { localStorage.setItem('pm-upd-done', UPD.ver); } catch (e) {} var b = document.getElementById('upd'); if (b) { b.classList.add('is-out'); setTimeout(updDraw, 260); } if (g.MARKET) g.MARKET.toast('已更新到 ' + UPD.ver); }, 900);
    }
  }
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('#upd')) updClick(); });
  /* 给首页的更新卡片用：同一份更新状态，侧栏胶囊和卡片任一处操作，两边同步 */
  var updApi = { get: function () { return UPD; }, go: updClick, on: function (f) { updSubs.push(f); }, face: function () { return FACE_SMILE; } };

  /* 账户菜单：悬停头像展开。顶部是账户信息，然后是墨点余额、外观（明亮 / 暗黑 / 跟随系统）、常用入口，最后是退出登录 */
  function meMenu() {
    function row(ic, label, act, extra, cls) { return '<button type="button" class="me-i' + (cls ? ' ' + cls : '') + '" data-me="' + act + '">' + icon(ic) + '<span>' + label + '</span>' + (extra || '') + '</button>'; }
    return '<div class="me-menu" role="menu" aria-label="账户">'
      + '<div class="me-who"><span class="avatar lg" aria-hidden="true">研</span><div><b>研究员</b><small><button type="button" class="me-id" data-me-copy="100245" title="复制 ID" aria-label="复制 ID 100245">ID 100245' + icon('copy') + '</button></small></div></div>'
      + row('inkDrop', '墨点余额', 'ink', '<em>9,962.6</em>' + icon('ext'), 'is-ink')
      + '<div class="me-sec"><span class="me-t">外观</span><div class="theme-seg">'
      + [['light', 'sun', '明亮'], ['dark', 'moon', '暗黑'], ['system', 'monitor', '系统']].map(function (x) { return '<button type="button" data-theme-set="' + x[0] + '" aria-pressed="false" title="' + (x[0] === 'system' ? '跟随系统' : x[2]) + '">' + icon(x[1]) + '<span>' + x[2] + '</span></button>'; }).join('')
      + '</div></div><i class="me-div"></i>'
      + row('gear', '设置', 'settings') + row('compass', '新手引导', 'guide') + row('feedback', '意见反馈', 'feedback') + row('globe', '前往网页版', 'web', icon('ext')) + row('tReplay', '检查更新', 'update', '<em class="me-ver">v0.9.4</em>')
      + '<i class="me-div"></i>' + row('logout', '退出登录', 'logout', '', 'is-out')
      + '</div>';
  }
  /* 主题：选择后记住；没有选择过时跟随系统，开关高亮当前实际生效的模式 */
  var darkMq = g.matchMedia ? g.matchMedia('(prefers-color-scheme: dark)') : null;
  function themeNow() { return document.documentElement.dataset.theme || (darkMq && darkMq.matches ? 'dark' : 'light'); }
  function syncTheme() {
    var now = document.documentElement.dataset.theme || 'system';
    [].forEach.call(document.querySelectorAll('[data-theme-set]'), function (b) { var on = b.dataset.themeSet === now; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  }
  function setTheme(v) {
    if (v === 'system') { delete document.documentElement.dataset.theme; try { localStorage.removeItem('pm-theme'); } catch (e) {} }
    else { document.documentElement.dataset.theme = v; try { localStorage.setItem('pm-theme', v); } catch (e) {} }
    syncTheme();
  }
  if (darkMq && darkMq.addEventListener) darkMq.addEventListener('change', syncTheme);
  function closeMe() { var m = document.getElementById('me'); if (m) { m.classList.remove('open'); document.getElementById('me-btn').setAttribute('aria-expanded', 'false'); } }
  function setActive(view) {
    [].forEach.call(document.querySelectorAll('.side .nav [data-nav]'), function (a) { a.classList.toggle('on', a.dataset.nav === view); });
  }
  document.addEventListener('click', function (e) {
    var ts = e.target.closest('[data-theme-set]');
    if (ts) { setTheme(ts.dataset.themeSet); return; }
    var cp = e.target.closest('[data-me-copy]');
    if (cp) { var v = cp.dataset.meCopy, ok = function () { cp.classList.add('done'); cp.innerHTML = 'ID ' + v + icon('check'); if (g.MARKET) g.MARKET.toast('已复制 ID'); setTimeout(function () { cp.classList.remove('done'); cp.innerHTML = 'ID ' + v + icon('copy'); }, 1600); };
      try { navigator.clipboard.writeText(v).then(ok, ok); } catch (er) { ok(); } return; }
    var mi = e.target.closest('[data-me]');
    if (mi && mi.dataset.me === 'settings' && g.SETTINGS) { closeMe(); g.SETTINGS.open('sys'); return; }
    if (mi && mi.dataset.me === 'guide' && g.ONBOARD) { closeMe(); g.ONBOARD.start(); return; }
    if (mi && mi.dataset.me === 'feedback' && g.FEEDBACK) { closeMe(); g.FEEDBACK.open(); return; }
    if (mi) { closeMe(); if (g.MARKET) g.MARKET.toast({ ink: '原型演示：打开墨点充值与明细', settings: '原型演示：打开设置', feedback: '原型演示：打开意见反馈', web: '原型演示：在浏览器中打开网页版', update: '已是最新版本', logout: '原型演示：退出登录' }[mi.dataset.me]); return; }
    var meb = e.target.closest('#me-btn');
    if (meb) { var box2 = document.getElementById('me'), willOpen = !box2.classList.contains('open'); box2.classList.toggle('open', willOpen); meb.setAttribute('aria-expanded', willOpen); return; }
    if (!e.target.closest('#me')) closeMe();
    var pjNew = e.target.closest('[data-pj-new]');
    if (pjNew && g.TASK) { g.TASK.openInProject(pjNew.closest('.pj-head').querySelector('[data-proj]').dataset.proj); return; }
    var pj = e.target.closest('[data-proj]');
    if (pj) {
      e.preventDefault();
      var pn = pj.dataset.proj;
      projOpen[pn] = pj.getAttribute('aria-expanded') !== 'true';
      try { localStorage.setItem('pm-proj-open', JSON.stringify(projOpen)); } catch (er) {}
      refreshProj();
      if (e.detail === 0) { var link = projectLink(pn); if (link) link.focus({ preventScroll: true }); }
      return;
    }
    if (e.target.closest('[data-more-proj]')) { projAll = !projAll; refreshProj(); return; }
    if (e.target.closest('[data-new-proj]')) { e.preventDefault(); newProject(); return; }
    var m = e.target.closest('[data-more-list]');
    if (m) { var box = m.parentNode, open = m.textContent === '展开更多'; box.innerHTML = box.dataset.list === 'proj' ? list(PROJ, open, true) : recentList(open); return; }
    var ph = e.target.closest('.side .list a[href="#"]');
    if (ph) { e.preventDefault(); if (ph.dataset.ph && g.MARKET) g.MARKET.toast('原型暂无这条对话的内容'); return; }
    var sb = e.target.closest('[data-side]');
    if (sb) {
      var act = sb.dataset.side;
      if (act === 'collapse') setSide(true);
      else if (act === 'expand') setSide(false);
      else if (act === 'new' && g.onShellNav) g.onShellNav('task');
      else if (act === 'search' && g.MARKET) g.MARKET.toast('原型演示：搜索对话、项目与插件');
      return;
    }
    var n = e.target.closest('.side [data-nav]');
    if (n && g.onShellNav) { e.preventDefault(); g.onShellNav(n.dataset.nav); }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMe(); });
  /* 上传文件图标：按类型区分（文档 / PDF / 表格 / 图片 / 代码 / 结构与分子 / 演示 / 压缩包），其余用通用文件图标兜底。
     都是同一张纸（右上折角），纸面上的小图形表示类型；颜色只做轻微区分 */
  var FILE_KIND = { pdf: 'pdf', doc: 'doc', docx: 'doc', txt: 'doc', md: 'doc', rtf: 'doc', tex: 'doc',
    csv: 'sheet', tsv: 'sheet', xls: 'sheet', xlsx: 'sheet', parquet: 'sheet',
    png: 'img', jpg: 'img', jpeg: 'img', gif: 'img', webp: 'img', svg: 'img', tif: 'img', tiff: 'img', bmp: 'img',
    py: 'code', ipynb: 'code', r: 'code', js: 'code', ts: 'code', json: 'code', html: 'code', sh: 'code', m: 'code', c: 'code', cpp: 'code',
    pdb: 'mol', cif: 'mol', sdf: 'mol', mol: 'mol', mol2: 'mol', xyz: 'mol', fasta: 'mol', fa: 'mol',
    ppt: 'deck', pptx: 'deck', key: 'deck', zip: 'zip', gz: 'zip', tar: 'zip', '7z': 'zip', rar: 'zip' };
  var FILE_GLYPH = {
    pdf: '<path d="M8.5 16.5h7M8.5 13.5h7"/><path class="fill" d="M8 9.2h4.2v1.9H8z"/>',
    doc: '<path d="M8.5 11h7M8.5 14h7M8.5 17h4.5"/>',
    sheet: '<path d="M8 11h8v6.5H8zM8 14.2h8M12 11v6.5"/>',
    img: '<path d="M7.8 17.5l2.6-3.2 1.9 2.1 1.4-1.6 2.5 2.7z" class="fill"/><circle cx="10" cy="11.4" r="1.2"/>',
    code: '<path d="M10.2 11.5l-2 2.3 2 2.3M13.8 11.5l2 2.3-2 2.3"/>',
    mol: '<circle cx="9" cy="15.5" r="1.3"/><circle cx="15" cy="15.5" r="1.3"/><circle cx="12" cy="10.8" r="1.3"/><path d="M9.7 14.4l1.6-2.5M14.3 14.4l-1.6-2.5M10.3 15.5h3.4"/>',
    deck: '<path d="M8 10.8h8v5H8zM12 15.8v2M10.3 17.8h3.4"/>',
    zip: '<path d="M12 4.5v2M12 7.5v2M12 10.5v2"/><path d="M10.8 13.2h2.4v3.4h-2.4z"/>',
    file: '<path d="M8.5 12h7M8.5 15h5"/>' };
  function fileKind(ext) { return FILE_KIND[String(ext || '').toLowerCase()] || 'file'; }
  function fileIcon(ext) {
    var k = fileKind(ext);
    return '<svg class="f-ic k-' + k + '" viewBox="0 0 24 24" aria-hidden="true"><path class="pg" d="M7 2.8h7.2L19 7.6V19a2.2 2.2 0 0 1-2.2 2.2H7A2.2 2.2 0 0 1 4.8 19V5A2.2 2.2 0 0 1 7 2.8z"/><path class="pg" d="M14 2.8v4.8h4.8"/>' + FILE_GLYPH[k] + '</svg>';
  }
  function fileSize(n) { return n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB'; }
  /* 侧栏「科研插件」悬停时，右侧浮出三个快速入口：技能 / 连接器 / 智能体（带数量），点击直达对应页签。
     浮层用 fixed 定位在侧栏之外，样式与账户菜单一致；离开后稍作延迟再收起，方便鼠标移进去 */
  var fly = null, flyT = 0, exploreSwitchDelay = 420;
  function placeSideFly(panel, anchor) {
    var row = anchor.getBoundingClientRect();
    panel.style.left = (row.right + 10) + 'px';
    panel.style.top = Math.max(8, Math.min(row.top - 6, innerHeight - panel.offsetHeight - 8)) + 'px';
  }
  function flyHtml() {
    var M = g.MARKET, n = M ? [M.catalogSkills().length, M.SC.filter(function (p) { return !M.svcDown(p); }).length, M.installableAgents.length] : ['', '', ''];
    return [['skills', 'skill', '技能', n[0]], ['conn', 'mcp', '连接器', n[1]], ['agent', 'agent', '智能体', n[2]]].map(function (x) {
      return '<button type="button" class="me-i" role="menuitem" data-fly="' + x[0] + '">' + icon(toolKindIcons[x[1]]) + '<span>' + x[2] + '</span><em>' + x[3] + '</em></button>'; }).join('');
  }
  function flyShow(a) {
    clearTimeout(flyT);
    if (!fly) {
      fly = document.createElement('div'); fly.className = 'side-fly'; fly.setAttribute('role', 'menu'); fly.setAttribute('aria-label', '科研插件快速入口'); document.body.appendChild(fly);
      fly.addEventListener('mouseenter', function () { clearTimeout(flyT); });
      fly.addEventListener('mouseleave', function () { flyHide(); });
      fly.addEventListener('click', function (e) { var b = e.target.closest('[data-fly]'); if (!b) return; flyClose();
        if (g.onShellNav) g.onShellNav('plugin'); setTimeout(function () { var t = document.querySelector('#tabs [data-tab="' + b.dataset.fly + '"]'); if (t) t.click(); }, 0); });
    }
    fly.innerHTML = flyHtml();
    placeSideFly(fly, a);
    fly.classList.add('on');
  }
  function flyClose() { clearTimeout(flyT); if (fly) fly.classList.remove('on'); }
  function flyHide(delay) {
    clearTimeout(flyT);
    flyT = setTimeout(function () { if (fly && !fly.matches(':hover')) flyClose(); }, delay || 200);
  }
  document.addEventListener('mouseover', function (e) { var a = e.target.closest && e.target.closest('.side a[data-nav="plugin"]'); if (a && !a.contains(e.relatedTarget)) flyShow(a); });
  document.addEventListener('mouseout', function (e) {
    var a = e.target.closest && e.target.closest('.side a[data-nav="plugin"]');
    if (!a || a.contains(e.relatedTarget)) return;
    var overExplore = e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('.side-explore');
    flyHide(overExplore ? exploreSwitchDelay + 80 : 200);
  });
  document.addEventListener('focusin', function (e) { var a = e.target.closest && e.target.closest('.side a[data-nav="plugin"]'); if (a) flyShow(a); else if (!(fly && fly.contains(e.target))) flyClose(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') flyClose(); });

  /* 探索更多承接外链。悬停预览，点击展开后可用 Tab 进入链接。 */
  function bindExplore(side) {
    var group = side.querySelector('.side-explore');
    var toggle = group.querySelector('.explore-toggle'), links = group.querySelector('.explore-links');
    var clickedOpen = false, hoverTimer = 0, leaveTimer;
    function cancelHover() {
      clearTimeout(hoverTimer);
      hoverTimer = 0;
    }
    function close() {
      cancelHover();
      clearTimeout(leaveTimer);
      clickedOpen = false;
      links.hidden = true;
      toggle.setAttribute('aria-expanded', 'false');
    }
    function open() {
      cancelHover();
      clearTimeout(leaveTimer);
      if (!links.hidden) return;
      flyClose();
      links.hidden = false;
      placeSideFly(links, toggle);
      toggle.setAttribute('aria-expanded', 'true');
    }
    toggle.addEventListener('click', function () {
      if (clickedOpen) { close(); return; }
      open();
      clickedOpen = true;
    });
    group.addEventListener('pointerenter', function (e) {
      if (e.pointerType !== 'mouse') return;
      if (fly && fly.classList.contains('on')) {
        // 斜向移入科研插件浮层时可能经过本行。离开时取消这次切换。
        flyHide(exploreSwitchDelay + 80);
        hoverTimer = setTimeout(open, exploreSwitchDelay);
      } else open();
    });
    group.addEventListener('pointerleave', function (e) {
      if (e.pointerType !== 'mouse') return;
      cancelHover();
      if (!links.hidden && !clickedOpen && !links.contains(document.activeElement)) leaveTimer = setTimeout(close, 160);
    });
    side.querySelector('[data-nav="plugin"]').addEventListener('pointerenter', close);
    document.addEventListener('focusin', function (e) {
      if (group.contains(e.target)) clearTimeout(leaveTimer);
      else close();
    });
    document.addEventListener('pointerdown', function (e) { if (!group.contains(e.target)) close(); });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (links.contains(document.activeElement)) toggle.focus();
      close();
    });
    links.addEventListener('click', function (e) {
      if (!e.target.closest('a')) return;
      toggle.focus();
      close();
    });
    window.addEventListener('resize', close);
    window.addEventListener('hashchange', close);
  }
  /* ---------- 会话「更多」菜单：点击「···」展开，再次点击、点击外部或按 Esc 收起 ---------- */
  var srm = null, srRowEl = null;
  function toast(t) { if (g.MARKET) g.MARKET.toast(t); }
  function srItem(a, ic, label, cls, extra) { return '<button type="button" class="me-i' + (cls ? ' ' + cls : '') + '" role="menuitem" data-sr="' + a + '">' + icon(ic) + '<span>' + label + '</span>' + (extra || '') + '</button>'; }
  function srOpen(btn) {
    var row = btn.closest('.sr'); if (!row) return;
    if (!srm) {
      srm = document.createElement('div'); srm.className = 'sr-menu'; srm.setAttribute('role', 'menu'); srm.hidden = true; document.body.appendChild(srm);
      srm.addEventListener('click', srAct);
      srm.addEventListener('mouseover', function (e) { var mv = e.target.closest('[data-sr="move"]'); srm.classList.toggle('sub-on', !!mv || !!e.target.closest('.sr-sub')); });
    }
    if (srRowEl && srRowEl !== row) srClose();
    srRowEl = row; row.classList.add('menu-on'); btn.setAttribute('aria-expanded', 'true');
    var key = row.dataset.key, real = !!row.dataset.id, pinned = PINS.indexOf(key) >= 0, proj = row.dataset.sproj || '';
    var c = real && g.CHAT ? g.CHAT.list().filter(function (x) { return x.id === row.dataset.id; })[0] : null;
    var others = PROJ.filter(function (p) { return p !== proj; });
    var destinations = others.map(function (p) {
      return '<button type="button" class="me-i" role="menuitem" data-sr="to" data-p="' + esc(p) + '">' + icon(p === 'general' ? 'globe' : 'folder') + '<span>' + esc(p) + '</span></button>';
    }).join('');
    srm.innerHTML = srItem('pin', pinned ? 'pinSolid' : 'pin', pinned ? '取消置顶' : '置顶') + srItem('rename', 'pen', '重命名')
      + srItem('move', 'folderMove', '移动到项目', 'has-sub', icon('tChev'))
      + (proj ? srItem('unproj', 'folderX', '从当前项目移除') : '')
      + srItem('unread', 'mail', c && c.unread ? '标记为已读' : '标记为未读')
      + (!proj ? '<i class="me-div"></i>' + srItem('folder', 'folderOut', '打开本地文件夹') : '')
      + '<i class="me-div"></i>' + srItem('del', 'trash', '删除', 'is-out')
      + '<div class="sr-sub" role="menu" aria-label="移动到项目">' + (destinations || srItem('new-project', 'plusS', '新建项目')) + '</div>';
    srm.classList.remove('sub-on'); srm.hidden = false;
    var r = btn.getBoundingClientRect(), w = srm.offsetWidth, h = srm.offsetHeight;
    var subWidth = parseFloat(getComputedStyle(srm.querySelector('.sr-sub')).width);
    var left = r.right + 8; if (left + w > innerWidth - 8) left = Math.max(8, r.left - w - 8);
    srm.style.left = left + 'px'; srm.style.top = Math.max(8, Math.min(innerHeight - h - 8, r.top - 6)) + 'px';
    srm.classList.toggle('sub-left', left + w + subWidth + 12 > innerWidth);
  }
  function srClose() {
    if (!srm || srm.hidden) return; srm.hidden = true;
    if (srRowEl) { srRowEl.classList.remove('menu-on'); var b = srRowEl.querySelector('[data-sr-more]'); if (b) b.setAttribute('aria-expanded', 'false'); }
    srRowEl = null;
  }
  function srPin(row) {
    var k = row.dataset.key, i = PINS.indexOf(k);
    if (i >= 0) PINS.splice(i, 1); else PINS.unshift(k);
    savePins(); refreshRecent(); toast(i >= 0 ? '已取消置顶' : '已置顶');
  }
  function srRename(row) {
    var a = row.querySelector('a'), sp = a && a.querySelector('span'); if (!sp) return;
    var inp = document.createElement('input'); inp.className = 'sr-rename'; inp.value = row.dataset.title; inp.setAttribute('aria-label', '会话名称');
    sp.replaceWith(inp); row.classList.add('is-edit'); inp.focus(); inp.select();
    var done = false;
    function fin(ok) {
      if (done) return; done = true; var v = inp.value.trim();
      if (ok && v && v !== row.dataset.title) { if (row.dataset.id && g.CHAT) { g.CHAT.rename(row.dataset.id, v); toast('已重命名'); return; } toast('示例会话暂不支持重命名'); }
      refreshRecent();
    }
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); fin(true); } if (e.key === 'Escape') { e.stopPropagation(); fin(false); } });
    inp.addEventListener('blur', function () { fin(true); });
    inp.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); });
  }
  function srAct(e) {
    var b = e.target.closest('[data-sr]'); if (!b || !srRowEl) return;
    var row = srRowEl, a = b.dataset.sr, id = row.dataset.id, real = !!id && !!g.CHAT;
    if (a === 'move') { srm.classList.add('sub-on'); return; }
    if (a === 'new-project') {
      row.querySelector('[data-sr-more]').focus({ preventScroll: true });
      srClose(); newProject(); return;
    }
    if (a === 'del') {
      if (!real) { srClose(); toast('示例会话暂不支持删除'); return; }
      srClose(); deleteTask(id, row.dataset.title); return;
    }
    srClose();
    if (a === 'pin') srPin(row);
    else if (a === 'rename') srRename(row);
    else if (a === 'to') { if (!real) { toast('示例会话暂不支持移动'); return; } g.CHAT.setProj(id, b.dataset.p); toast('已移动到「' + b.dataset.p + '」'); }
    else if (a === 'unproj') { if (!real) { toast('示例会话暂不支持移除'); return; } g.CHAT.setProj(id, ''); toast('已从「' + row.dataset.sproj + '」移除'); }
    else if (a === 'folder' && !row.dataset.sproj) toast('原型演示：在访达中打开「' + row.dataset.title + '」的任务文件夹');
    else if (a === 'unread') { if (!real) { toast('示例会话暂不支持标记'); return; } var c = g.CHAT.list().filter(function (x) { return x.id === id; })[0]; g.CHAT.setUnread(id, !(c && c.unread)); toast(c && c.unread ? '已标记为已读' : '已标记为未读'); }
  }
  document.addEventListener('click', function (e) {
    var pb = e.target.closest('[data-sr-pin]'); if (pb) { e.preventDefault(); e.stopPropagation(); srPin(pb.closest('.sr')); return; }
    var mb = e.target.closest('[data-sr-more]'); if (mb) { e.preventDefault(); e.stopPropagation(); if (srm && !srm.hidden && srRowEl === mb.closest('.sr')) srClose(); else srOpen(mb); return; }
    if (srm && !srm.hidden && !e.target.closest('.sr-menu')) srClose();
  }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && srm && !srm.hidden) srClose(); });
  document.addEventListener('scroll', function (e) { if (e.target.closest && e.target.closest('.side-scroll')) srClose(); }, true);

  /* ---------- 滚动区域和文件工具栏共用页面浮层气泡，避免被抽屉边界裁切。
     工具栏优先向下显示，其余优先向上；位置始终限制在视口内。 ---------- */
  var tipf = null, tipFor = null;
  function tipShow(el) {
    if (!tipf) { tipf = document.createElement('div'); tipf.className = 'tipf'; tipf.setAttribute('role', 'tooltip'); document.body.appendChild(tipf); }
    tipFor = el; tipf.classList.toggle('is-file', el.hasAttribute('data-file-name')); tipf.textContent = el.getAttribute('data-file-name') || el.getAttribute('data-tip'); tipf.hidden = false;
    var r = el.getBoundingClientRect(), w = tipf.offsetWidth, h = tipf.offsetHeight, up = r.top - h - 6 >= 4 && (!el.closest('.cp-sub') || r.bottom + h + 6 > innerHeight - 4);
    tipf.style.left = Math.max(4, Math.min(innerWidth - w - 4, r.left + r.width / 2 - w / 2)) + 'px';
    tipf.style.top = Math.max(4, Math.min(innerHeight - h - 4, up ? r.top - h - 6 : r.bottom + 6)) + 'px';
  }
  function tipHide() { if (tipf) tipf.hidden = true; tipFor = null; }
  function tipEl(t) {
    if (!t || !t.closest || t.closest('.fcard button,.act-b[aria-expanded="true"],#b-model[aria-expanded="true"],#b-run[aria-expanded="true"]')) return null;
    return t.closest('.side-scroll [data-tip],.fcard[data-file-name],.chat .cp-sub [data-tip],.chat .act-bar [data-tip],.cmp-bar [data-tip],.ob-dot[data-tip]');
  }
  document.addEventListener('mouseover', function (e) { var el = tipEl(e.target); if (el && el !== tipFor) tipShow(el); else if (!el && tipFor) tipHide(); });
  document.addEventListener('focusin', function (e) { var el = tipEl(e.target); if (el && el.matches(':focus-visible')) tipShow(el); });
  document.addEventListener('focusout', function (e) { if (tipEl(e.target)) tipHide(); });
  document.addEventListener('click', function (e) { if (tipEl(e.target)) tipHide(); }, true);
  document.addEventListener('scroll', function () { tipHide(); }, true);
  window.addEventListener('resize', tipHide);

  /* ---------- 新建项目：与设置弹窗同一套外壳（遮罩、圆角、阴影、入场动效、标题、关闭按钮、按钮样式） ---------- */
  var np = null;
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /* 删除任务：侧栏与任务标题栏共用确认弹窗；输出文件始终保留在电脑上。 */
  var dd = null;
  function deleteTask(id, title) {
    if (!dd) {
      dd = document.createElement('div'); dd.className = 'st-wrap del-wrap'; dd.hidden = true; document.body.appendChild(dd);
      dd.addEventListener('click', function (e) {
        if (e.target.closest('[data-del-close]')) { ddClose(); return; }
        if (e.target.closest('[data-del-ok]')) {
          var k = 'c:' + dd.st.id, pi = PINS.indexOf(k);
          ddClose(); if (pi >= 0) { PINS.splice(pi, 1); savePins(); }
          if (g.CHAT) g.CHAT.remove(dd.st.id);
          toast('已删除任务，任务输出的文件仍然保留在你的电脑上');
        }
      });
      dd.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); ddClose(); } });
    }
    dd.st = { id: id, back: document.activeElement };
    dd.innerHTML = '<div class="st-scrim" data-del-close></div><div class="st-dlg np-dlg del-dlg" role="alertdialog" aria-modal="true" aria-labelledby="del-title" aria-describedby="del-q del-note">'
      + '<div class="np-h"><div><h2 id="del-title">删除任务</h2></div><button type="button" class="st-x" data-del-close aria-label="关闭">' + icon('close') + '</button></div>'
      + '<div class="del-b"><p class="del-q" id="del-q">确认删除「<b>' + esc(title) + '</b>」任务吗？</p>'
      + '<p class="del-note" id="del-note">删除任务后，任务输出的文件仍然保留在你的电脑上</p></div>'
      + '<div class="np-f"><button type="button" class="st-btn" data-del-close>取消</button><button type="button" class="st-btn is-danger is-out" data-del-ok>删除</button></div></div>';
    dd.hidden = false; setTimeout(function () { var c = dd.querySelector('.np-f [data-del-close]'); if (c) c.focus(); }, 30);
  }
  function ddClose() { if (!dd || dd.hidden) return; dd.hidden = true; var b = dd.st.back; if (b && b.focus && document.contains(b)) b.focus(); }
  function projectDirs(name) {
    var mine = MINE.filter(function (p) { return p.name === name; })[0], original = originalProject(name);
    return (mine ? mine.dirs || [] : PROJECT_STATE.dirs[original] || []).slice();
  }
  function renameProject(oldName, name, dirs, silent) {
    var i = PROJ.indexOf(oldName); if (i < 0) return;
    var original = originalProject(oldName), mine = MINE.filter(function (p) { return p.name === oldName; })[0];
    if (mine) { mine.name = name; mine.dirs = dirs.slice(); try { localStorage.setItem('pm-projects', JSON.stringify(MINE)); } catch (e) {} }
    else if (original) { PROJECT_STATE.names[original] = name; PROJECT_STATE.dirs[original] = dirs.slice(); saveProjectState(); }
    PROJ[i] = name;
    if (oldName !== name) {
      PROJECT_STATE.pins = PROJECT_STATE.pins.map(function (p) { return p === oldName ? name : p; }); saveProjectState();
      if (projOpen[oldName] !== undefined) { projOpen[name] = projOpen[oldName]; delete projOpen[oldName]; try { localStorage.setItem('pm-proj-open', JSON.stringify(projOpen)); } catch (e) {} }
      if (PROJECT_USE[oldName]) { PROJECT_USE[name] = PROJECT_USE[oldName]; delete PROJECT_USE[oldName]; try { localStorage.setItem('pm-project-use', JSON.stringify(PROJECT_USE)); } catch (e) {} }
      if (g.CHAT) g.CHAT.renameProject(oldName, name);
    }
    if (silent) return;
    refreshRecent(); document.dispatchEvent(new CustomEvent('pm-projects', { detail: { type: 'rename', oldName: oldName, name: name } }));
    toast(oldName === name ? '项目设置已保存' : '项目已重命名为「' + name + '」');
  }
  function migrateExampleProjectName() {
    var oldName = '科学研究', name = '示例项目';
    if (projectName(oldName) !== oldName || projectDeleted(oldName) || PROJ.indexOf(name) >= 0 || MINE.some(function (p) { return p.name === oldName; })) return;
    renameProject(oldName, name, projectDirs(oldName), true);
  }
  function removeProject(name) {
    var i = PROJ.indexOf(name); if (i < 0) return;
    var original = originalProject(name), placeholders = PROJ_PH[original || name] || [];
    if (original && !MINE.some(function (p) { return p.name === name; })) { if (PROJECT_STATE.deleted.indexOf(original) < 0) PROJECT_STATE.deleted.push(original); saveProjectState(); }
    else { MINE = MINE.filter(function (p) { return p.name !== name; }); try { localStorage.setItem('pm-projects', JSON.stringify(MINE)); } catch (e) {} }
    PROJ.splice(i, 1); delete projOpen[name]; try { localStorage.setItem('pm-proj-open', JSON.stringify(projOpen)); } catch (e) {}
    PROJECT_STATE.pins = PROJECT_STATE.pins.filter(function (p) { return p !== name; }); saveProjectState();
    delete PROJECT_USE[name]; try { localStorage.setItem('pm-project-use', JSON.stringify(PROJECT_USE)); } catch (e) {}
    var removed = g.CHAT ? g.CHAT.removeProject(name) : [];
    PINS = PINS.filter(function (k) { return removed.indexOf(k.slice(2)) < 0 && (k.indexOf('p:') !== 0 || placeholders.indexOf(k.slice(2)) < 0); }); savePins();
    refreshRecent(); document.dispatchEvent(new CustomEvent('pm-projects', { detail: { type: 'delete', name: name } }));
    toast('已删除项目「' + name + '」，本机文件仍保留');
  }
  var pd = null;
  function confirmDeleteProject(name) {
    if (!pd) {
      pd = document.createElement('div'); pd.className = 'st-wrap proj-del-wrap'; pd.hidden = true; document.body.appendChild(pd);
      pd.addEventListener('click', function (e) {
        if (e.target.closest('[data-pdel-close]')) { closeDeleteProject(); return; }
        if (e.target.closest('[data-pdel-ok]')) { var name = pd.st.name; closeDeleteProject(); removeProject(name); }
      });
      pd.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') { e.stopPropagation(); closeDeleteProject(); }
        if (e.key === 'Tab') { var f = [].filter.call(pd.querySelectorAll('button'), function (b) { return b.offsetParent; });
          if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
          else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); } }
      });
    }
    pd.st = { name: name, back: document.activeElement };
    pd.innerHTML = '<div class="st-scrim" data-pdel-close></div><div class="st-dlg np-dlg proj-del-dlg" role="alertdialog" aria-modal="true" aria-labelledby="pdel-title" aria-describedby="pdel-text">'
      + '<div class="np-h"><div><h2 id="pdel-title">删除项目「' + esc(name) + '」？</h2></div><button type="button" class="st-x" data-pdel-close aria-label="关闭">' + icon('close') + '</button></div>'
      + '<div class="proj-del-b" id="pdel-text">仅删除项目中的任务，文件还会保留在电脑上。</div>'
      + '<div class="np-f"><button type="button" class="st-btn" data-pdel-close>取消</button><button type="button" class="st-btn is-danger is-out" data-pdel-ok>删除</button></div></div>';
    pd.hidden = false; setTimeout(function () { var b = pd.querySelector('.np-f [data-pdel-close]'); if (b) b.focus(); }, 30);
  }
  function closeDeleteProject() { if (!pd || pd.hidden) return; pd.hidden = true; var b = pd.st.back; if (b && b.focus && document.contains(b)) b.focus(); }
  function newProject(editName) {
    if (!np) {
      np = document.createElement('div'); np.className = 'st-wrap np-wrap'; np.hidden = true; document.body.appendChild(np);
      np.addEventListener('click', npClick); np.addEventListener('input', npInput); np.addEventListener('keydown', npKey);
      np.addEventListener('dragover', function (e) { if (e.target.closest('.np-folders')) { e.preventDefault(); np.querySelector('.np-folders').classList.add('is-over'); } });
      np.addEventListener('dragleave', function (e) { var d = e.target.closest('.np-folders'); if (d && !d.contains(e.relatedTarget)) d.classList.remove('is-over'); });
      np.addEventListener('drop', npDrop);
    }
    var editing = typeof editName === 'string' && !!editName;
    np.st = { name: editing ? editName : '', original: editing ? editName : '', dirs: editing ? projectDirs(editName) : [], err: '', back: document.activeElement };
    np.st.primary = np.st.dirs[0] || '';
    np.innerHTML = '<div class="st-scrim" data-np-close></div><div class="st-dlg np-dlg" role="dialog" aria-modal="true" aria-labelledby="np-title" aria-describedby="np-sub">'
      + '<div class="np-h"><div><h2 id="np-title">' + (editing ? '编辑项目' : '新建项目') + '</h2><p id="np-sub">' + (editing ? '修改项目名称和关联的本机文件夹。' : '项目把相关的研究任务、文件和产物放在一起。') + '</p></div><button type="button" class="st-x" data-np-close aria-label="关闭">' + icon('close') + '</button></div>'
      + '<div class="np-b"><label class="np-l" for="np-name">项目名称<i aria-hidden="true">*</i></label>'
      + '<div class="np-in">' + icon('folder') + '<input id="np-name" type="text" maxlength="40" value="' + esc(np.st.name) + '" placeholder="例如：南海海洋热浪研究" autocomplete="off" aria-required="true" aria-invalid="false" aria-describedby="np-err"></div>'
      + '<p class="np-err" id="np-err" role="alert"></p>'
      + '<div class="np-folders-head"><div class="np-l" id="np-folders-label">源文件夹<span>可选</span></div><span class="np-location">' + icon('laptop') + '此电脑</span></div>'
      + '<div class="np-folders"><div class="np-dirs" role="list" aria-labelledby="np-folders-label"></div>'
      + '<button type="button" class="np-drop" data-np-pick>' + icon('folderPlus') + '<b>添加文件夹</b><small>点击选择，或把文件夹拖到这里；可以添加多个</small></button></div>'
      + '<p class="np-hint">任务会读写这些文件夹里的文件。之后移除关联，不会删除本地文件。</p></div>'
      + '<div class="np-f"><button type="button" class="st-btn" data-np-close>取消</button><button type="button" class="st-btn is-pri" data-np-ok disabled>' + (editing ? '保存修改' : '新建项目') + '</button></div></div>';
    npDirs(); npCheck(false);
    np.hidden = false; setTimeout(function () { var i = document.getElementById('np-name'); if (i) i.focus(); }, 30);
  }
  function npClose() { if (!np) return; np.hidden = true; if (np.st.back && np.st.back.focus) np.st.back.focus(); }
  function npDirs() {
    np.querySelector('.np-folders').classList.toggle('has-dirs', np.st.dirs.length > 0);
    np.querySelector('.np-dirs').innerHTML = np.st.dirs.map(function (d, i) {
      var label = g.LOCAL_FILES ? g.LOCAL_FILES.label(d) : d;
      return '<div class="np-dir" role="listitem" data-np-dir="' + i + '">' + icon('folder') + '<span class="np-dir-name" title="' + esc(label) + '">' + esc(label) + '</span>'
        + (d === np.st.primary ? '<span class="np-primary" aria-label="主要文件夹">主要</span>' : '<button type="button" class="np-set-primary" data-np-primary="' + i + '" aria-label="将 ' + esc(label) + ' 设为主要文件夹">设为主要</button>')
        + '<button type="button" class="st-x" data-np-rm="' + i + '" aria-label="移除文件夹 ' + esc(label) + '">' + icon('close') + '</button></div>';
    }).join('');
  }
  function npCheck(show) {
    var v = np.st.name.trim(), err = !v ? '请输入项目名称' : v !== np.st.original && PROJ.indexOf(v) >= 0 ? '已有同名项目，换一个名称' : '';
    np.querySelector('[data-np-ok]').disabled = !!err || !!np.st.pending;
    var showErr = show && err, box = np.querySelector('.np-in'), inp = document.getElementById('np-name');
    np.querySelector('.np-err').textContent = showErr ? err : ''; box.classList.toggle('is-err', !!showErr); inp.setAttribute('aria-invalid', !!showErr);
    return !err && !np.st.pending;
  }
  function npInput(e) { if (e.target.id === 'np-name') { np.st.name = e.target.value; npCheck(e.target.value.trim() !== np.st.original && PROJ.indexOf(e.target.value.trim()) >= 0); } }
  function npKey(e) {
    if (e.key === 'Escape') { e.stopPropagation(); npClose(); return; }
    if (e.key === 'Enter' && e.target.id === 'np-name') { e.preventDefault(); npCreate(); return; }
    if (e.key === 'Tab') { var f = [].filter.call(np.querySelectorAll('button:not([disabled]),input'), function (x) { return x.offsetParent; }); if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); } }
  }
  /* 选择或拖入真实目录，保留目录层级与本地预览引用。 */
  function npAddDir(d) {
    if (np.st.dirs.indexOf(d) < 0) { np.st.dirs.push(d); if (!np.st.primary) np.st.primary = d; }
    npDirs();
  }
  function npRead(promise) {
    var state = np.st; state.pending = (state.pending || 0) + 1; npCheck(false);
    // 读取可以并行，列表按添加顺序接收，避免较小的文件夹先读完而被误设为主要。
    var result = Promise.resolve(promise).then(function (ref) { return { ref: ref }; }, function () { return { failed: true }; });
    state.readQueue = (state.readQueue || Promise.resolve()).then(function () { return result; }).then(function (item) {
      if (np.st !== state || np.hidden) return;
      if (item.failed) toast('文件夹读取失败，请重新选择'); else if (item.ref) npAddDir(item.ref);
    }).finally(function () { state.pending--; if (np.st === state && !np.hidden) npCheck(false); });
  }
  function npDrop(e) {
    var d = e.target.closest('.np-folders'); if (!d) return; e.preventDefault(); d.classList.remove('is-over');
    [].forEach.call(e.dataTransfer.items || [], function (it) { var en = it.webkitGetAsEntry && it.webkitGetAsEntry(); if (en && en.isDirectory) { npRead(g.LOCAL_FILES.fromEntry(en)); } });
  }
  function npClick(e) {
    if (e.target.closest('[data-np-close]')) { npClose(); return; }
    var primary = e.target.closest('[data-np-primary]');
    if (primary) {
      var index = +primary.dataset.npPrimary; np.st.primary = np.st.dirs[index]; npDirs();
      np.querySelector('[data-np-rm="' + index + '"]').focus({ preventScroll: true }); return;
    }
    var rm = e.target.closest('[data-np-rm]'); if (rm) {
      var index = +rm.dataset.npRm, removed = np.st.dirs.splice(index, 1)[0];
      if (removed === np.st.primary) np.st.primary = np.st.dirs[0] || '';
      npDirs(); var next = np.querySelector('[data-np-rm="' + Math.min(index, np.st.dirs.length - 1) + '"]') || np.querySelector('[data-np-pick]'); next.focus({ preventScroll: true }); return;
    }
    if (e.target.closest('[data-np-pick]')) { npRead(g.LOCAL_FILES.choose()); return; }
    if (e.target.closest('[data-np-ok]')) npCreate();
  }
  function npCreate() {
    if (!npCheck(true)) { document.getElementById('np-name').focus(); return; }
    var name = np.st.name.trim();
    // 与现有项目配置兼容：保存时把主要文件夹放在首位，重新打开时由首项恢复。
    var dirs = np.st.dirs.slice(), primary = dirs.indexOf(np.st.primary);
    if (primary > 0) dirs.unshift(dirs.splice(primary, 1)[0]);
    if (np.st.original) { renameProject(np.st.original, name, dirs); npClose(); return; }
    MINE.unshift({ name: name, dirs: dirs, at: Date.now() }); try { localStorage.setItem('pm-projects', JSON.stringify(MINE)); } catch (er) {}
    PROJ.unshift(name); projOpen[name] = true; refreshRecent();
    document.dispatchEvent(new CustomEvent('pm-projects', { detail: { name: name } }));
    npClose(); if (g.MARKET) g.MARKET.toast('已新建项目「' + name + '」');
  }
  g.SHELL = { showTooltip: tipShow, refreshTooltip: function (previous, next) { if (tipFor && (tipFor === previous || tipFor === next)) { if (next && next.isConnected) tipShow(next); else tipHide(); } }, hideTooltip: tipHide, deleteTask: deleteTask, syncTheme: function () { syncTheme(); }, fileIcon: fileIcon, fileKind: fileKind, fileSize: fileSize, icon: icon, toolKindIcons: toolKindIcons, ART: ART, sidebar: sidebar, setActive: setActive, refreshRecent: refreshRecent, renderRecentProjects: renderRecentProjects, setRecentProjectsVisible: setRecentProjectsVisible, hideRecentProjectsAfterSelection: hideRecentProjectsAfterSelection, recentProjectsHidden: function () { return RECENT_PROJECTS_ENABLED && (RECENT_PROJECTS_HIDDEN || RECENT_PROJECTS_SELECTED); }, noteProjectUse: noteProjectUse, projects: function () { return PROJ.slice(); }, projectName: projectName, projectDirs: projectDirs, projectDirs: projectDirs, projectDeleted: projectDeleted, newProject: newProject, update: updApi, blush: blush };
  g.SHELL.migrateExampleProjectName = migrateExampleProjectName;
  var side = document.getElementById('side');
  if (side) {
    side.innerHTML = sidebar(side.dataset.active);
    var sideScroll = side.querySelector('.side-scroll');
    sideScroll.addEventListener('scroll', function () {
      side.classList.toggle('is-list-scrolled', sideScroll.scrollTop > 0);
    }, { passive: true });
    bindExplore(side);
    syncTheme();
  }
  var mini = document.getElementById('side-mini'); if (mini) mini.innerHTML = sideBtn('search', 'search', '搜索') + sideBtn('expand', 'panel', '展开导航') + sideBtn('new', 'plus', '新建任务');
})(window);
