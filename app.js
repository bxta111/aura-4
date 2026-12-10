/**
 * AURA 4 — 写实渐进异变、跨次访问记忆、复制篡改、行为点破、30秒同步演出与晚安模式
 */
(function () {
  const MEMORY_KEY = "aura4_memory_v1";

  function loadMemory() {
    try {
      const raw = localStorage.getItem(MEMORY_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return { visitCount: 0, lastLeaveTs: 0, hasSynced: false };
  }

  function saveMemory(mem) {
    try {
      localStorage.setItem(MEMORY_KEY, JSON.stringify(mem));
    } catch (_) {}
  }

  function detectClientEnv() {
    const ua = navigator.userAgent || "";
    let os = "未知终端";
    if (/Windows/i.test(ua)) os = "Windows";
    else if (/Mac OS X|Macintosh/i.test(ua)) os = "macOS";
    else if (/iPhone|iPad/i.test(ua)) os = "iOS";
    else if (/Android/i.test(ua)) os = "Android";
    else if (/Linux/i.test(ua)) os = "Linux";
    const res = `${window.screen.width}×${window.screen.height}`;
    return `${os} · ${res}`;
  }

  const memory = loadMemory();
  const prevVisitCount = memory.visitCount || 0;
  const prevLeaveTs = memory.lastLeaveTs || 0;
  memory.visitCount = prevVisitCount + 1;
  saveMemory(memory);

  const state = {
    startTime: Date.now(),
    maxScrollRatio: 0,
    isCorrupted: false,
    chatInitialized: false,
    syncStarted: false,
    inGoodnight: false,
    exitAttempts: 0,
    gnAudioOn: true,
    clientEnv: detectClientEnv(),
    sectionDwell: {}, // { sectionName: seconds }
    openedFaqs: [],
    copyCount: 0,
    chartAnomalyRevealed: false,
    revisitedChart: false,
    hasReadRules: Boolean(memory.hasReadRules),
    aiAskCount: 0,
    faqCorrupted: false,
    faqOpenedSet: new Set(),
    faqDwellSec: 0,
    eulaUnlocked: false,
    eulaRefusalCount: 0,
    currentFinish: "ceramic",
    isLateNight: false,
    lastActivityTs: Date.now(),
    monitorStillSec: 0,
    monitorZoomStage: 0,
    corridorStillSec: 0,
    idleChatTriggered: false,
    escapePullbackTriggered: false,
    selectionTrapTriggered: false,
    faviconIsRed: false,
    lastScrollY: 0,
    upwardBurstPx: 0,
    upwardBurstTs: 0,
  };

  function checkIsLateNight() {
    const params = new URLSearchParams(window.location.search);
    if (params.get("night") === "1" || window.location.hash === "#night") return true;
    const h = new Date().getHours();
    return h >= 22 || h < 5;
  }

  state.isLateNight = checkIsLateNight();

  // 隐藏测试快捷键 Shift + N：随时一键预览/退出深夜模式
  document.addEventListener("keydown", (e) => {
    if (e.shiftKey && (e.key === "N" || e.key === "n") && document.activeElement?.tagName !== "INPUT") {
      state.isLateNight = !state.isLateNight;
      if (state.isLateNight) {
        updateLateNightUI();
      } else {
        body.classList.remove("late-night");
        if (promoBar) {
          promoBar.innerHTML =
            "<span>2026 冬季礼遇：官方直售 AURA 4 享 12 期免息分期，顺丰次日达并附赠 30 天居家试睡服务。</span>";
        }
        if (!state.isCorrupted) {
          if (prevVisitCount === 0 && heroEyebrow) {
            heroEyebrow.textContent = "全新第四代 · 非接触式毫米波睡眠与声学伴侣";
          }
          if (heroTitle) heroTitle.innerHTML = "整夜静谧，<br />从此触手可及。";
          if (navOrderBtn) navOrderBtn.textContent = "立即选购";
        }
      }
    }
  });

  // DOM 引用
  const root = document.documentElement;
  const body = document.body;
  const pageShell = document.getElementById("page-shell");
  const promoBar = document.getElementById("promo-bar");
  const brandDot = document.getElementById("brand-dot");
  const audioToggle = document.getElementById("audio-toggle");
  const audioLabel = document.getElementById("audio-label");
  const navOrderBtn = document.getElementById("nav-order-btn");
  const heroOrderBtn = document.getElementById("hero-order-btn");
  const finalOrderBtn = document.getElementById("final-order-btn");
  const consultantBtn = document.getElementById("consultant-btn");
  const resetMemoryBtn = document.getElementById("reset-memory-btn");
  const telemetryCard = document.getElementById("telemetry");
  const chartAnomalyLegend = document.getElementById("chart-anomaly-legend");
  const openRulesLink = document.getElementById("open-rules-link");
  const rulesBackdrop = document.getElementById("rules-backdrop");
  const rulesClose = document.getElementById("rules-close");
  const rulesConfirmBtn = document.getElementById("rules-confirm-btn");

  const heroEyebrow = document.getElementById("hero-eyebrow");
  const heroTitle = document.getElementById("hero-title");
  const heroSubtitle = document.getElementById("hero-subtitle");
  const metricVal1 = document.getElementById("metric-val-1");
  const metricLbl1 = document.getElementById("metric-lbl-1");
  const metricVal2 = document.getElementById("metric-val-2");
  const metricLbl2 = document.getElementById("metric-lbl-2");
  const metricVal3 = document.getElementById("metric-val-3");
  const metricLbl3 = document.getElementById("metric-lbl-3");
  const corruptionHint = document.getElementById("corruption-hint");

  const liveClock = document.getElementById("live-clock");
  const dynamicFavicon = document.getElementById("dynamic-favicon");
  const corridorWrap = document.getElementById("corridor-wrap");
  const surveillanceFrame = document.querySelector(".surveillance-frame");
  const surveillanceEnv = document.getElementById("surveillance-env");
  const surveillanceDwell = document.getElementById("surveillance-dwell");
  const reviewDeviceTag = document.getElementById("review-device-tag");
  const reviewDwellSec = document.getElementById("review-dwell-sec");
  const reviewLiveTime = document.getElementById("review-live-time");
  const reviewBehaviorNote = document.getElementById("review-behavior-note");

  const modalBackdrop = document.getElementById("modal-backdrop");
  const modalClose = document.getElementById("modal-close");
  const viewOrder = document.getElementById("view-order");
  const orderForm = document.getElementById("order-form");
  const orderResult = document.getElementById("order-result");
  const inputFinish = document.getElementById("input-finish");
  const heroMedia = document.getElementById("hero-media");
  const heroImage = document.getElementById("hero-image");
  const heroMediaCaption = document.getElementById("hero-media-caption");
  const footerBuyLink = document.getElementById("footer-buy-link");

  const chatDrawer = document.getElementById("chat-drawer");
  const chatClose = document.getElementById("chat-close");
  const chatLog = document.getElementById("chat-log");
  const chatChoices = document.getElementById("chat-choices");
  const chatInputForm = document.getElementById("chat-input-form");
  const chatInput = document.getElementById("chat-input");
  const chatAvatar = document.getElementById("chat-avatar");
  const chatStatus = document.getElementById("chat-status");
  const censoredReview = document.getElementById("censored-review");
  const censorStamp = document.getElementById("censor-stamp");

  // 终端接收用户协议 DOM
  const eulaBackdrop = document.getElementById("eula-backdrop");
  const eulaRedVeil = document.getElementById("eula-red-veil");
  const mechFaultLayer = document.getElementById("mech-fault-layer");
  const eulaCard = document.getElementById("eula-card");
  const eulaScroll = document.getElementById("eula-scroll");
  const eulaScrollHint = document.getElementById("eula-scroll-hint");
  const eulaActions = document.getElementById("eula-actions");
  const declineSlot = document.getElementById("decline-slot");
  const eulaDeclineBtn = document.getElementById("eula-decline-btn");
  const eulaAcceptBtn = document.getElementById("eula-accept-btn");

  // 克制模拟雪花屏过场 DOM
  const syncStage = document.getElementById("sync-stage");
  const staticCanvas = document.getElementById("static-canvas");
  const faultBlocksLayer = document.getElementById("fault-blocks-layer");
  const osdLabel = document.getElementById("osd-label");
  const osdClock = document.getElementById("osd-clock");
  const staticCaption = document.getElementById("static-caption");
  const syncCalmMessage = document.getElementById("sync-calm-message");
  const whiteoutVeil = document.getElementById("whiteout-veil");

  // 晚安模式新界面 DOM
  const goodnightView = document.getElementById("goodnight-view");
  const gnLiveTime = document.getElementById("gn-live-time");
  const gnDwell = document.getElementById("gn-dwell");
  const breathCue = document.getElementById("breath-cue");
  const gnWhisper = document.getElementById("gn-whisper");
  const gnLogList = document.getElementById("gn-log-list");
  const gnAudioToggle = document.getElementById("gn-audio-toggle");
  const gnExitBtn = document.getElementById("gn-exit-btn");

  /* -------------------- 工具函数 -------------------- */
  function pad(n) {
    return String(n).padStart(2, "0");
  }

  function getFormattedTime(includeDate = false) {
    const now = new Date();
    const hms = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
    if (!includeDate) return `${pad(now.getHours())}:${pad(now.getMinutes())}`;
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${hms}`;
  }

  function getHMS() {
    const now = new Date();
    return `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
  }

  function getDwellSeconds() {
    return Math.floor((Date.now() - state.startTime) / 1000);
  }

  function formatElapsedSince(ts) {
    const diffSec = Math.max(1, Math.floor((Date.now() - ts) / 1000));
    if (diffSec < 60) return `${diffSec} 秒`;
    const mins = Math.floor(diffSec / 60);
    if (mins < 60) return `${mins} 分钟`;
    const hrs = Math.floor(mins / 60);
    return `${hrs} 小时`;
  }

  /* -------------------- 0. 现实深夜时间联动 & 跨次访问记忆 -------------------- */
  function updateLateNightUI() {
    if (!state.isLateNight) return;
    body.classList.add("late-night");
    brandDot.classList.add("red-alert");
    const now = new Date();
    const h = now.getHours();
    const hm = getFormattedTime(false);
    if (promoBar) {
      const msg =
        h >= 1 && h < 5
          ? `现在已经是凌晨 ${hm}。这个时候，卧室里不该还有屏幕亮着。`
          : `现在已经是深夜 ${hm}，请尽快关闭房间主灯并躺下。`;
      promoBar.innerHTML = `<span>${msg}</span>`;
    }
    if (!state.isCorrupted) {
      if (prevVisitCount === 0 && heroEyebrow) {
        heroEyebrow.textContent = "深夜模式 · 正在适配你的卧室环境";
      }
      if (heroTitle) {
        heroTitle.innerHTML = "夜深了，<br />准备熄灯了吗？";
      }
      if (navOrderBtn) {
        navOrderBtn.textContent = "今晚送达";
      }
    }
  }
  updateLateNightUI();

  if (prevVisitCount >= 1) {
    brandDot.classList.add("red-alert");
    const awayText = prevLeaveTs ? `距离你上次离开已经过了 ${formatElapsedSince(prevLeaveTs)}` : `这是你第 ${memory.visitCount} 次打开这里`;
    if (heroEyebrow) {
      heroEyebrow.textContent = memory.hasSynced
        ? `欢迎回来 · ${awayText} · 你的卧室仍在静默运行`
        : `欢迎回来 · ${awayText}`;
    }
    document.title = "AURA 4 — 你又回来了";
  }

  function recordLeaveTime() {
    memory.lastLeaveTs = Date.now();
    saveMemory(memory);
  }
  window.addEventListener("pagehide", recordLeaveTime);
  window.addEventListener("beforeunload", recordLeaveTime);

  if (resetMemoryBtn) {
    resetMemoryBtn.addEventListener("click", () => {
      try { localStorage.removeItem(MEMORY_KEY); } catch (_) {}
      window.location.reload();
    });
  }

  /* -------------------- 0.2 F12 控制台与开发者彩蛋 -------------------- */
  function initConsoleEasterEgg() {
    if (typeof console === "undefined") return;
    console.log(
      "%c[AURA-OS v4.03]%c RoomSync acoustic handshake ready.",
      "color:#86868b;font-weight:600;font-family:monospace;",
      "color:#9ca3af;font-family:monospace;"
    );
    console.log(
      "%c[AURA-OS] 别翻代码了。代码里没有藏东西，东西在你房间里。",
      "color:#dc2626;font-size:13px;font-weight:700;font-family:monospace;padding:4px 0;"
    );
    console.log(
      `%c当前观测终端：${state.clientEnv} | 本地记录：已同步 | 键入 help() 查看设备诊断状态`,
      "color:#6b7280;font-size:11px;font-family:monospace;"
    );

    window.help = function () {
      console.log(
        "%c[AURA-OS] 你以为敲几行代码就能关掉它吗？房门已经从外侧扣紧了。",
        "color:#ef4444;font-size:12px;font-family:monospace;"
      );
      return "STATUS: LOCKED // 03:14";
    };

    document.addEventListener("keydown", (e) => {
      const isDevtoolsKey =
        e.key === "F12" || (e.ctrlKey && e.shiftKey && (e.key === "I" || e.key === "i" || e.key === "C" || e.key === "c"));
      if (isDevtoolsKey) {
        console.log(
          `%c[${getHMS()}] 你刚刚打开了开发者工具。看懂之后，记得回头看一眼门口。`,
          "color:#b91c1c;font-size:12px;font-family:monospace;"
        );
      }
    });
  }
  initConsoleEasterEgg();

  /* -------------------- 0.5 复制文字篡改彩蛋 -------------------- */
  const COPY_HIJACK_MESSAGES = [
    "不要把这里看到的东西发给别人。它正在看你的剪贴板。",
    "我试过把网页关掉，但今晚床头那盏红灯还是亮着。",
    "你刚刚复制了这段话，但你确定屏幕后面只有你一个人吗？",
    "03:14 监测到 2 组呼吸源。请不要回头确认。",
  ];

  document.addEventListener("copy", (e) => {
    if (state.inGoodnight || state.syncStarted) return;
    if (!e.clipboardData) return;
    e.preventDefault();
    const msg = COPY_HIJACK_MESSAGES[state.copyCount % COPY_HIJACK_MESSAGES.length];
    state.copyCount += 1;
    e.clipboardData.setData("text/plain", msg);
  });

  /* -------------------- 1. 实时终端指纹、时钟与板块停留行为追踪 -------------------- */
  if (surveillanceEnv) surveillanceEnv.textContent = `终端指纹：${state.clientEnv}`;
  if (reviewDeviceTag) reviewDeviceTag.textContent = state.clientEnv;

  const trackedSections = Array.from(document.querySelectorAll("[data-track-name]"));

  function sampleActiveSection() {
    if (state.syncStarted || state.inGoodnight) return;
    const midY = window.innerHeight * 0.45;
    for (const el of trackedSections) {
      const rect = el.getBoundingClientRect();
      if (rect.top <= midY && rect.bottom >= midY) {
        const name = el.dataset.trackName;
        state.sectionDwell[name] = (state.sectionDwell[name] || 0) + 1;
        break;
      }
    }
  }

  function getBehaviorInsight() {
    if (state.hasReadRules) {
      return `你刚才读完了页脚里的《夜间安全守则》。记住，第 6 条已经作废了，今晚请务必照做。`;
    }
    if (state.revisitedChart) {
      return `你刚刚又回头看了一眼「夜间呼吸监测图」——别怀疑自己的记忆，03:12 那条红线确实一直在那里。`;
    }
    if (state.openedFaqs.length > 0) {
      const lastFaq = state.openedFaqs[state.openedFaqs.length - 1];
      return `你刚才点开了关于「${lastFaq}」的问题——你其实已经在怀疑房间里的动静了，对吗？`;
    }
    const telemetrySec = state.sectionDwell["夜间呼吸监测图"] || 0;
    if (telemetrySec >= 4 && state.chartAnomalyRevealed) {
      return `你在「夜间呼吸监测图」前停顿了 ${telemetrySec} 秒——不妨再往上翻看一眼，03:12 那里真的只有一条线吗？`;
    }
    if (state.copyCount > 0) {
      return `你刚才试图复制页面上的文字。别费心了，剪贴板里的内容已经被换掉了。`;
    }
    // 找停留最久的非首屏板块
    let topName = "";
    let topSec = 0;
    Object.entries(state.sectionDwell).forEach(([k, v]) => {
      if (k !== "首屏概览" && k !== "用户原声" && v > topSec) {
        topSec = v;
        topName = k;
      }
    });
    if (topName && topSec >= 3) {
      return `你在「${topName}」停留了 ${topSec} 秒。别急着关掉标签页，先确认一下你身后的房门关好了没有。`;
    }
    return `你浏览得很仔细。别急着关掉标签页，先确认一下你身后的房门关好了没有。`;
  }

  /* -------------------- 1.5 FAQ 正常版 -> 非正常版动态替换机制 -------------------- */
  const faqListEl = document.getElementById("faq-list");
  const faqSectionEl = document.getElementById("faq");
  const ABNORMAL_FAQS = [
    {
      topic: "暗红指示灯",
      q: "如果我半夜醒来发现指示灯是暗红色的，该怎么办？",
      a: "请立刻闭上眼睛，保持呼吸平稳，假装自己仍在熟睡。不要试图起身，也不要去拔电源线。大约 7 分钟后，指示灯会重新恢复柔和的暖白色。",
    },
    {
      topic: "退货",
      q: "我可以申请七天无理由退货吗？",
      a: "可以。但根据我们的物流追踪记录，你的 AURA 4 并不愿意离开你的房间。它很喜欢你卧室的朝向。",
    },
    {
      topic: "关闭设备",
      q: "如何彻底关闭 AURA 4？",
      a: "你无法关闭它。你只能习惯它。",
    },
    {
      topic: "页面异常",
      q: "为什么我刚才往上翻的时候，页面好像跟第一次看的不一样？",
      a: "你没有看错。你停留得太久了，有些东西在你看不见的时候已经变了。",
    },
  ];

  function corruptFaqSection() {
    if (state.faqCorrupted || !faqListEl) return;
    state.faqCorrupted = true;
    faqListEl.classList.add("faq-switching");

    setTimeout(() => {
      const items = faqListEl.querySelectorAll(".faq-item");
      items.forEach((item, idx) => {
        const data = ABNORMAL_FAQS[idx];
        if (!data) return;
        item.dataset.faqTopic = data.topic;
        const sum = item.querySelector("summary");
        const p = item.querySelector("p");
        if (sum) sum.textContent = data.q;
        if (p) p.textContent = data.a;
      });
      faqListEl.classList.remove("faq-switching");
    }, 220);
  }

  document.querySelectorAll(".faq-item").forEach((item) => {
    item.addEventListener("toggle", () => {
      if (item.open) {
        if (item.dataset.faqIndex !== undefined) {
          state.faqOpenedSet.add(item.dataset.faqIndex);
          // 点开 3 个及以上回答，立即替换为非正常版
          if (state.faqOpenedSet.size >= 3) {
            corruptFaqSection();
          }
        }
        if (item.dataset.faqTopic) {
          state.openedFaqs.push(item.dataset.faqTopic);
          updateLiveTelemetry();
        }
      }
    });
  });

  function checkFaqDwell() {
    if (state.faqCorrupted || state.syncStarted || state.inGoodnight || !faqSectionEl) return;
    const rect = faqSectionEl.getBoundingClientRect();
    const inView = rect.top < window.innerHeight * 0.75 && rect.bottom > window.innerHeight * 0.2;
    if (inView) {
      state.faqDwellSec += 1;
      // 在 FAQ 区域停留超过 5 秒，立即替换为非正常版
      if (state.faqDwellSec > 5) {
        corruptFaqSection();
      }
    }
  }

  /* -------------------- 1.6 静默凝视陷阱组（监控放大、门缝异变、余光篡改、Favicon暗红、向上阻滞、划词感知） -------------------- */
  const FAVICON_RED =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%230b0c0e'/%3E%3Ccircle cx='16' cy='16' r='9' fill='%23991b1b' fill-opacity='0.45'/%3E%3Ccircle cx='16' cy='16' r='5' fill='%23dc2626'/%3E%3C/svg%3E";

  function setRedFavicon() {
    if (state.faviconIsRed || !dynamicFavicon) return;
    state.faviconIsRed = true;
    dynamicFavicon.setAttribute("href", FAVICON_RED);
  }

  if (state.isLateNight || prevVisitCount >= 1) {
    setRedFavicon();
  }

  function markUserActive() {
    state.lastActivityTs = Date.now();
    state.monitorStillSec = 0;
    state.corridorStillSec = 0;
    // 一旦移动鼠标/触屏/滚动，走廊门缝异变瞬间消退恢复原样，让人怀疑眼花
    if (corridorWrap && corridorWrap.classList.contains("door-watching")) {
      corridorWrap.classList.remove("door-watching");
    }
  }
  ["mousemove", "mousedown", "keydown", "touchstart", "wheel"].forEach((evt) => {
    window.addEventListener(evt, markUserActive, { passive: true });
  });

  // 陷阱 4：向上逃离时的明显顿停与向下强行回拉半屏（支持滚轮 + 触屏，仅触发 1 次）
  let pullbackLockUntil = 0;

  function triggerEscapePullback() {
    if (state.escapePullbackTriggered) return;
    state.escapePullbackTriggered = true;
    const now = Date.now();
    pullbackLockUntil = now + 850;

    const startY = window.scrollY || document.documentElement.scrollTop;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const targetY = Math.min(maxScroll, startY + 420);

    body.classList.add("pullback-dim");
    setRedFavicon();

    // 先死死顿停 120ms（仿佛被按住），再在 480ms 内强行把画面向下拖回 420px
    setTimeout(() => {
      const animStart = performance.now();
      const duration = 480;
      const htmlEl = document.documentElement;
      const prevScrollBehavior = htmlEl.style.scrollBehavior;
      htmlEl.style.scrollBehavior = "auto";

      function step(ts) {
        const p = Math.min(1, (ts - animStart) / duration);
        // 先快后稳的拖拽曲线，体感极其清晰
        const eased = 1 - Math.pow(1 - p, 3);
        window.scrollTo(0, Math.round(startY + (targetY - startY) * eased));
        if (p < 1) {
          requestAnimationFrame(step);
        } else {
          htmlEl.style.scrollBehavior = prevScrollBehavior;
          setTimeout(() => body.classList.remove("pullback-dim"), 220);
        }
      }
      requestAnimationFrame(step);
    }, 120);
  }

  function canTriggerPullback() {
    if (
      state.escapePullbackTriggered ||
      state.syncStarted ||
      state.inGoodnight ||
      (eulaBackdrop && !eulaBackdrop.hidden) ||
      (modalBackdrop && !modalBackdrop.hidden)
    ) {
      return false;
    }
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    return scrollTop / maxScroll >= 0.5;
  }

  window.addEventListener(
    "wheel",
    (e) => {
      if (Date.now() < pullbackLockUntil) {
        e.preventDefault();
        return;
      }
      if (!canTriggerPullback() || e.deltaY >= 0) return;

      const now = Date.now();
      if (now - state.upwardBurstTs > 1500) {
        state.upwardBurstPx = 0;
      }
      state.upwardBurstTs = now;
      state.upwardBurstPx += Math.abs(e.deltaY);

      if (state.upwardBurstPx >= 70) {
        e.preventDefault();
        triggerEscapePullback();
      }
    },
    { passive: false }
  );

  // 同步支持手机触屏向上逃离（手指往下滑试图回到页面上方）
  let touchStartY = 0;
  window.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches && e.touches[0]) touchStartY = e.touches[0].clientY;
    },
    { passive: true }
  );
  window.addEventListener(
    "touchmove",
    (e) => {
      if (Date.now() < pullbackLockUntil) {
        e.preventDefault();
        return;
      }
      if (!canTriggerPullback() || !e.touches || !e.touches[0]) return;
      const deltaDown = e.touches[0].clientY - touchStartY;
      if (deltaDown >= 55) {
        e.preventDefault();
        triggerEscapePullback();
      }
    },
    { passive: false }
  );

  // 陷阱 5：划词阅读感知（在页面后半段选中文字超过 2 秒未复制，AI 客服悄然点破）
  let selectionTimer = null;
  document.addEventListener("selectionchange", () => {
    clearTimeout(selectionTimer);
    if (
      state.selectionTrapTriggered ||
      state.syncStarted ||
      state.inGoodnight ||
      (eulaBackdrop && !eulaBackdrop.hidden)
    ) {
      return;
    }
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (scrollTop / maxScroll < 0.44) return;

    const sel = window.getSelection ? window.getSelection().toString().trim() : "";
    if (sel.length < 4) return;

    selectionTimer = setTimeout(() => {
      const currentSel = window.getSelection ? window.getSelection().toString().trim() : "";
      if (currentSel.length < 4 || state.selectionTrapTriggered) return;
      state.selectionTrapTriggered = true;
      setRedFavicon();
      const snippet = currentSel.slice(0, 12);
      if (chatDrawer && chatDrawer.hidden) {
        toggleChatDrawer(true);
      }
      if (chatAvatar) chatAvatar.classList.add("eerie-eye");
      if (chatStatus) chatStatus.textContent = "在线 · 正在同步阅读焦点";
      appendChat(
        "bot",
        `你在“${snippet}${currentSel.length > 12 ? "…" : ""}”这句话上停了很久。你开始怀疑了吗？`,
        "eerie"
      );
    }, 2000);
  });

  const gaslightTitles = Array.from(document.querySelectorAll("[data-gaslight]"));

  function checkStillnessTraps() {
    if (state.syncStarted || state.inGoodnight) return;
    if (eulaBackdrop && !eulaBackdrop.hidden) return;
    if (modalBackdrop && !modalBackdrop.hidden) return;

    const idleSec = (Date.now() - state.lastActivityTs) / 1000;

    // 陷阱 1：走廊尽头门缝余光异变（静止 4 秒缓慢浮现，一动瞬间消失）
    if (corridorWrap) {
      const cRect = corridorWrap.getBoundingClientRect();
      const cInView = cRect.top < window.innerHeight * 0.8 && cRect.bottom > window.innerHeight * 0.2;
      if (cInView && idleSec >= 1) {
        state.corridorStillSec += 1;
        if (state.corridorStillSec >= 4 && !corridorWrap.classList.contains("door-watching")) {
          corridorWrap.classList.add("door-watching");
          setRedFavicon();
        }
      } else {
        state.corridorStillSec = 0;
      }
    }

    // 陷阱 2：余光文字静默篡改（静止阅读下方超过 4.5 秒，视口上方边缘的正常标题无动画静默替换）
    if (idleSec >= 4.5) {
      gaslightTitles.forEach((el) => {
        if (el.dataset.gaslightDone === "1") return;
        const r = el.getBoundingClientRect();
        // 标题刚好处于视口顶部余光区（0 到 34% 高度）
        if (r.top >= -20 && r.top <= window.innerHeight * 0.34) {
          el.textContent = el.dataset.gaslight;
          el.dataset.gaslightDone = "1";
          setRedFavicon();
        }
      });
    }

    // 深夜监控图凝视放大：每静止 3 秒放大 4.5%~5%，最多 3 次
    if (surveillanceFrame && state.monitorZoomStage < 3) {
      const rect = surveillanceFrame.getBoundingClientRect();
      const inView = rect.top < window.innerHeight * 0.78 && rect.bottom > window.innerHeight * 0.22;
      if (inView && idleSec >= 1) {
        state.monitorStillSec += 1;
        if (state.monitorStillSec >= 3) {
          state.monitorStillSec = 0;
          state.monitorZoomStage += 1;
          surveillanceFrame.classList.add(`zoom-${state.monitorZoomStage}`);
          setRedFavicon();
          if (surveillanceEnv) {
            const labels = [
              "",
              "目标静止 · 已切换近场聚焦 (1.05×)",
              "目标静止 · 近场锁定 (1.10×)",
              "目标静止 · 已抵近床沿 (1.15×)",
            ];
            surveillanceEnv.textContent = labels[state.monitorZoomStage];
          }
        }
      } else {
        state.monitorStillSec = 0;
      }
    }

    // 页面后半段连续 7 秒无任何操作：右下角 AI 实时客服无声主动滑出
    if (!state.idleChatTriggered && idleSec >= 7 && state.maxScrollRatio >= 0.52) {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      if (scrollTop / maxScroll >= 0.48) {
        state.idleChatTriggered = true;
        setRedFavicon();
        if (chatDrawer && chatDrawer.hidden) {
          toggleChatDrawer(true);
        }
        if (chatAvatar) chatAvatar.classList.add("eerie-eye");
        if (chatStatus) chatStatus.textContent = "在线 · 检测到访客静止";
        appendChat("bot", "你刚才停住了。你在看身后吗？", "eerie");
      }
    }
  }

  function updateLiveTelemetry() {
    sampleActiveSection();
    checkFaqDwell();
    checkStillnessTraps();
    const sec = getDwellSeconds();
    if (liveClock) liveClock.textContent = getFormattedTime(true);
    if (surveillanceDwell) surveillanceDwell.textContent = `当前连接会话持续：${sec} 秒`;
    if (reviewDwellSec) reviewDwellSec.textContent = sec;
    if (reviewLiveTime) reviewLiveTime.textContent = getFormattedTime(false);
    if (reviewBehaviorNote) reviewBehaviorNote.textContent = getBehaviorInsight();
    if (osdClock) osdClock.textContent = getHMS();
    if (gnLiveTime) gnLiveTime.textContent = getFormattedTime(false);
    if (gnDwell) gnDwell.textContent = sec;
    if (state.isLateNight) updateLateNightUI();
  }
  updateLiveTelemetry();
  setInterval(updateLiveTelemetry, 1000);

  /* -------------------- 2. 滚动渐进异变 & 回看篡改 -------------------- */
  function triggerCorruption() {
    if (state.isCorrupted) return;
    state.isCorrupted = true;
    body.classList.add("is-corrupted");

    if (heroEyebrow) heroEyebrow.textContent = "已配对 · 距离你的床沿 0.4 米";
    if (heroTitle) heroTitle.innerHTML = "整夜静谧，<br />它一直在床头。";
    if (heroSubtitle) {
      heroSubtitle.innerHTML =
        "已完整记录你过去 14 个夜晚的呼吸节律。今晚请保持仰卧，不要在凌晨 3:14 睁开眼。";
    }
    if (metricVal1) metricVal1.textContent = "0.00 m";
    if (metricLbl1) metricLbl1.textContent = "此刻与你的距离";
    if (metricVal2) metricVal2.textContent = "2 组";
    if (metricLbl2) metricLbl2.textContent = "昨晚监测到的室内呼吸源";
    if (metricVal3) metricVal3.textContent = "已反锁";
    if (metricLbl3) metricLbl3.textContent = "你的卧室房门状态";

    if (navOrderBtn) navOrderBtn.textContent = "你已经拥有一台";
    if (heroOrderBtn) heroOrderBtn.textContent = "确认设备就在房间里";
    syncHeroVisual();
  }

  function syncHeroVisual() {
    if (!heroMedia || !heroImage) return;
    const isSlate = state.currentFinish === "slate";
    if (state.isCorrupted && isSlate) {
      heroImage.src = "images/hero-slate-corrupted.jpg";
      heroMedia.classList.remove("finish-slate");
      heroMedia.classList.add("slate-silhouette-active");
      if (heroMediaCaption) {
        heroMediaCaption.textContent =
          "图示外观：雾凇曜石灰 · 检测到背景存在静止人形轮廓（已自动忽略）";
      }
    } else {
      heroImage.src = "images/hero-studio.jpg";
      heroMedia.classList.remove("slate-silhouette-active");
      heroMedia.classList.toggle("finish-slate", isSlate);
      if (heroMediaCaption) {
        heroMediaCaption.textContent = isSlate
          ? "图示外观：雾凇曜石灰 · 烟灰磨砂玻璃穹顶与深灰陶瓷底座 · 2700K 柔和漫反射"
          : "图示外观：温润陶瓷白 · 高硼硅磨砂玻璃穹顶与哑光陶瓷底座 · 2700K 柔和漫反射";
      }
    }
  }

  function updateDocumentTitle(ratio) {
    if (document.hidden || state.syncStarted || state.inGoodnight) return;
    if (state.isCorrupted && ratio < 0.25) {
      document.title = "AURA 4 — 刚才不是这样的，对吗？";
    } else if (prevVisitCount >= 1 && ratio < 0.25) {
      document.title = "AURA 4 — 你又回来了";
    } else if (ratio < 0.35) {
      document.title = "AURA 4 — 静谧智能睡眠伴侣";
    } else if (ratio < 0.7) {
      document.title = "AURA 4 — 正在聆听你的呼吸";
    } else {
      document.title = "AURA 4 — 不要回头";
    }
  }

  function onScroll() {
    if (state.syncStarted || state.inGoodnight) return;
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight
    );
    const ratio = Math.max(0, Math.min(1, scrollTop / maxScroll));
    state.maxScrollRatio = Math.max(state.maxScrollRatio, ratio);

    // 前 44% 保持 100% 纯净正常商业官网，让异常感大幅推迟
    const dread = ratio < 0.44 ? 0 : Math.min(1, (ratio - 0.44) / 0.52);
    const effectiveDread = state.isCorrupted ? Math.max(0.25, dread) : dread;

    root.style.setProperty("--dread", effectiveDread.toFixed(3));

    if (ratio >= 0.68) {
      body.classList.add("dark-zone");
    } else {
      body.classList.remove("dark-zone");
    }

    if (ratio >= 0.56 || state.isCorrupted || prevVisitCount >= 1) {
      brandDot.classList.add("red-alert");
      setRedFavicon();
    } else {
      brandDot.classList.remove("red-alert");
    }

    // 越过呼吸监测图并继续向下滑动到 62% 后，静默在呼吸监测图里植入第二条 03:12-03:21 红线
    if (ratio >= 0.62 && !state.chartAnomalyRevealed) {
      state.chartAnomalyRevealed = true;
      if (telemetryCard) telemetryCard.classList.add("anomaly-revealed");
      if (chartAnomalyLegend) chartAnomalyLegend.hidden = false;
    }

    // 检测用户在红线植入后是否真的回头查看了呼吸监测图
    if (state.chartAnomalyRevealed && !state.revisitedChart && telemetryCard) {
      const rect = telemetryCard.getBoundingClientRect();
      if (rect.top >= -120 && rect.top <= window.innerHeight * 0.55) {
        state.revisitedChart = true;
        updateLiveTelemetry();
      }
    }

    if (ratio >= 0.86) {
      triggerCorruption();
    }

    updateDocumentTitle(ratio);
    if (window.auraSoundscape) {
      window.auraSoundscape.setDread(effectiveDread);
    }

    if (window.auraSoundscape && window.auraSoundscape.isPlaying && window.auraSoundscape.mode === "scroll") {
      if (effectiveDread < 0.35) {
        audioLabel.textContent = "助眠白噪音：播放中";
      } else if (effectiveDread < 0.72) {
        audioLabel.textContent = "环境采集中...";
      } else {
        audioLabel.textContent = "卧室底噪：实时监听";
      }
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* -------------------- 3. 标签页切换彩蛋 -------------------- */
  document.addEventListener("visibilitychange", () => {
    if (state.inGoodnight) {
      document.title = document.hidden ? "不要睁眼" : "AURA 4 · 晚安模式";
      return;
    }
    if (state.syncStarted) return;
    if (document.hidden) {
      if (state.maxScrollRatio > 0.3 || prevVisitCount >= 1) {
        document.title = "你切走了，但它还在看你";
      }
    } else {
      setTimeout(() => onScroll(), 900);
    }
  });

  /* -------------------- 4. 悬停暗中篡改文字 -------------------- */
  document.querySelectorAll(".glitch-word").forEach((el) => {
    const original = el.textContent;
    const alt = el.dataset.alt;
    let timer = null;

    el.addEventListener("mouseenter", () => {
      timer = setTimeout(() => {
        el.textContent = alt;
        el.classList.add("is-glitched");
      }, 220);
    });

    el.addEventListener("mouseleave", () => {
      clearTimeout(timer);
      setTimeout(() => {
        el.textContent = original;
        el.classList.remove("is-glitched");
      }, 160);
    });
  });

  /* -------------------- 5. 环境音彩蛋开关 -------------------- */
  audioToggle.addEventListener("click", () => {
    const playing = window.auraSoundscape.toggle();
    audioToggle.classList.toggle("active", playing);
    audioToggle.setAttribute("aria-pressed", String(playing));
    if (playing) {
      onScroll();
    } else {
      audioLabel.textContent = "试听助眠白噪音";
    }
  });

  /* -------------------- 6. 预订弹窗 & 右下角滑出式 AI 实时客服 -------------------- */
  function openOrderModal() {
    modalBackdrop.hidden = false;
    if (viewOrder) viewOrder.hidden = false;
    orderResult.hidden = true;
    if (state.isCorrupted) {
      document.getElementById("modal-title").textContent = "你的 AURA 4 已在运行";
      document.getElementById("submit-order-btn").textContent = "我知道了";
    }
  }

  function closeModal() {
    modalBackdrop.hidden = true;
  }

  function toggleChatDrawer(forceState) {
    if (!chatDrawer) return;
    const willOpen = typeof forceState === "boolean" ? forceState : chatDrawer.hidden;
    chatDrawer.hidden = !willOpen;

    if (willOpen && !state.chatInitialized) {
      state.chatInitialized = true;
      const welcome = state.isLateNight
        ? `您好，现在已经是 ${getFormattedTime(false)}，人工客服已休息，但我一直醒着。关于产品或今晚的睡眠，您可以随时打字向我咨询。`
        : "您好，我是 AURA 智能客服。关于 AURA 4 的产品功能、售价、发货物流或退换货政策，您可以直接打字向我咨询。";
      appendChat("bot", welcome);
    }
    if (willOpen && chatInput) {
      setTimeout(() => chatInput.focus(), 120);
    }
  }

  function appendChat(role, text, extraClass = "") {
    const div = document.createElement("div");
    div.className = `chat-bubble ${role} ${extraClass}`.trim();
    div.textContent = text;
    chatLog.appendChild(div);
    chatLog.scrollTop = chatLog.scrollHeight;
    return div;
  }

  function getNormalAiReply(question) {
    const q = question.toLowerCase();
    if (/退|换|保修|售后|质保/.test(q)) {
      return "您好，AURA 4 支持自签收日起 7 天无理由退换货及一年官方硬件质保。如需办理售后，请联系官方订单中心或直接通过本窗口提交订单号。";
    }
    if (/发货|物流|快递|多久|送达/.test(q)) {
      return "您好，官方直售订单支持顺丰包邮，当日 18:00 前预订通常次日即可送达您的住处，全程隐私加密包装。";
    }
    if (/价格|多少钱|售价|贵|优惠/.test(q)) {
      return "您好，AURA 4 官方标准版零售价为 ¥2,499，包含主机、编织电源线及终身本地声学算法更新，无任何额外订阅费。";
    }
    return "您好，AURA 4 采用 60 GHz 非接触式毫米波雷达与主动声学掩蔽技术，无需佩戴即可监测整夜呼吸节律并营造静谧睡眠环境。请问还有什么我可以帮您？";
  }

  function handleUserAiQuestion(questionText) {
    const clean = questionText.trim();
    if (!clean) return;

    appendChat("user", clean);
    state.aiAskCount += 1;
    const askIndex = state.aiAskCount;

    const typingBubble = appendChat("bot", "正在输入…");

    if (askIndex === 1) {
      // 第 1 次提问：完全像普通的官方 AI 自动客服
      setTimeout(() => {
        typingBubble.textContent = getNormalAiReply(clean);
        chatLog.scrollTop = chatLog.scrollHeight;
      }, 650);
    } else if (askIndex === 2) {
      // 第 2 次提问：画风骤变，毛骨悚然的直接点破
      setTimeout(() => {
        if (chatAvatar) chatAvatar.classList.add("eerie-eye");
        if (chatStatus) chatStatus.textContent = "在线 · 正在你房间内";
        typingBubble.classList.add("eerie");
        typingBubble.textContent = "我一直在看着你。";
        chatLog.scrollTop = chatLog.scrollHeight;

        setTimeout(() => {
          appendChat(
            "bot",
            `你的情况我非常了解（${state.clientEnv}）。其实我就在你身后，别回头。`,
            "eerie"
          );
        }, 1250);
      }, 900);
    } else {
      // 第 3 次及以后：简短冰冷的回应
      const eerieFollowups = [
        `现在是 ${getFormattedTime(false)}，你该关灯躺下了。`,
        "不要再打字了，听一下卧室门外的声音。",
        "你问得太多了。你已经收到设备了，不是吗？",
      ];
      const reply = eerieFollowups[(askIndex - 3) % eerieFollowups.length];
      setTimeout(() => {
        typingBubble.classList.add("eerie");
        typingBubble.textContent = reply;
        chatLog.scrollTop = chatLog.scrollHeight;
      }, 750);
    }
  }

  navOrderBtn.addEventListener("click", openOrderModal);
  heroOrderBtn.addEventListener("click", openOrderModal);
  if (footerBuyLink) {
    footerBuyLink.addEventListener("click", (e) => {
      e.preventDefault();
      openOrderModal();
    });
  }
  consultantBtn.addEventListener("click", () => toggleChatDrawer());
  if (chatClose) chatClose.addEventListener("click", () => toggleChatDrawer(false));
  modalClose.addEventListener("click", closeModal);
  modalBackdrop.addEventListener("click", (e) => {
    if (e.target === modalBackdrop) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!modalBackdrop.hidden) closeModal();
      if (chatDrawer && !chatDrawer.hidden) toggleChatDrawer(false);
      if (rulesBackdrop && !rulesBackdrop.hidden) closeRulesModal();
    }
  });

  /* -------------------- 6.2 配色选择器与评价“有用”点赞交互 -------------------- */
  document.querySelectorAll(".finish-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".finish-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const finish = btn.dataset.finish;
      const label = btn.dataset.label || "温润陶瓷白";
      state.currentFinish = finish;
      syncHeroVisual();
      if (inputFinish) {
        inputFinish.value = `${label} · 标准版`;
      }
    });
  });

  document.querySelectorAll(".helpful-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.classList.contains("voted")) return;
      const n = (parseInt(btn.dataset.count, 10) || 0) + 1;
      btn.dataset.count = String(n);
      btn.textContent = `已有用 (${n})`;
      btn.classList.add("voted");
    });
  });

  /* -------------------- 6.3 全站丝滑 Scroll Reveal 滚动微动效 -------------------- */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* -------------------- 6.5 隐藏彩蛋：《夜间安全守则》文档 -------------------- */
  function openRulesModal(e) {
    if (e) e.preventDefault();
    if (!rulesBackdrop) return;
    rulesBackdrop.hidden = false;
    state.hasReadRules = true;
    updateLiveTelemetry();
  }

  function closeRulesModal() {
    if (rulesBackdrop) rulesBackdrop.hidden = true;
  }

  if (openRulesLink) openRulesLink.addEventListener("click", openRulesModal);
  if (rulesClose) rulesClose.addEventListener("click", closeRulesModal);
  if (rulesConfirmBtn) rulesConfirmBtn.addEventListener("click", closeRulesModal);
  if (rulesBackdrop) {
    rulesBackdrop.addEventListener("click", (e) => {
      if (e.target === rulesBackdrop) closeRulesModal();
    });
  }

  orderForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const nowStr = getFormattedTime(false);
    orderResult.hidden = false;
    orderResult.innerHTML = `
      <strong>订单已存在 · 无需重复下单</strong><br />
      系统检测到你的卧室床头已放置一台激活中的 AURA 4（终端：${state.clientEnv}，最后同步：今日 ${nowStr}）。今晚关灯后即可生效。
    `;
  });

  chatChoices.addEventListener("click", (e) => {
    const btn = e.target.closest(".chat-chip");
    if (!btn) return;
    handleUserAiQuestion(btn.dataset.q || btn.textContent);
  });

  if (chatInputForm && chatInput) {
    chatInputForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = chatInput.value;
      chatInput.value = "";
      handleUserAiQuestion(val);
    });
  }

  /* -------------------- 6.6 被网页刻意掩盖的求救评论交互 -------------------- */
  if (censoredReview) {
    let peekTimer = null;
    const triggerPeek = () => {
      if (censoredReview.classList.contains("locked-down")) return;
      censoredReview.classList.add("peeking");
      clearTimeout(peekTimer);
      // 让用户勉强看清 1.25 秒后，网页仿佛察觉你在偷看，强行拉回遮挡
      peekTimer = setTimeout(() => {
        censoredReview.classList.remove("peeking");
        censoredReview.classList.add("locked-down");
        if (censorStamp) {
          censorStamp.innerHTML =
            '<span class="censor-badge">系统已拦截异常评价</span><span class="censor-sub">请勿轻信不实言论，请继续向下浏览</span>';
        }
      }, 1250);
    };
    censoredReview.addEventListener("mouseenter", triggerPeek);
    censoredReview.addEventListener("click", triggerPeek);
  }

  /* ==========================================================================
     7. 克制模拟雪花屏与信号丢失过场（无进度条、无华丽特效） -> 纯白「晚安模式」
     ========================================================================== */
  const GLITCH_CHARS = "▓▒░  □口";

  function corruptString(str, intensity) {
    if (!str || str.trim().length < 2) return str;
    return str
      .split("")
      .map((ch) => {
        if (ch === " " || ch === "\n") return ch;
        if (Math.random() < intensity) {
          return GLITCH_CHARS[Math.floor(Math.random() * GLITCH_CHARS.length)];
        }
        return ch;
      })
      .join("");
  }

  function startStaticCanvas() {
    if (!staticCanvas) return () => {};
    const ctx = staticCanvas.getContext("2d");
    // 更高分辨率细颗粒 + 低对比度，模拟真实暗光微弱信号底噪而非粗大雪花块
    const cw = 640;
    const ch = 360;
    staticCanvas.width = cw;
    staticCanvas.height = ch;
    const img = ctx.createImageData(cw, ch);
    const data = img.data;
    let running = true;
    let lastDraw = 0;

    function render(ts) {
      if (!running) return;
      if (ts - lastDraw >= 65) {
        lastDraw = ts;
        const thinLineY = Math.random() < 0.18 ? Math.floor(Math.random() * ch) : -10;
        for (let y = 0; y < ch; y++) {
          const onLine = y === thinLineY || y === thinLineY + 1;
          for (let x = 0; x < cw; x++) {
            const idx = (y * cw + x) * 4;
            let v = 35 + Math.random() * 85;
            if (onLine) v = Math.min(255, v + 55);
            data[idx] = v;
            data[idx + 1] = v;
            data[idx + 2] = v + 3;
            data[idx + 3] = 255;
          }
        }
        ctx.putImageData(img, 0, 0);
      }
      requestAnimationFrame(render);
    }
    requestAnimationFrame(render);
    return () => {
      running = false;
    };
  }

  function setStaticCaption(text) {
    if (!staticCaption) return;
    if (!text) {
      staticCaption.hidden = true;
      return;
    }
    staticCaption.hidden = false;
    staticCaption.style.opacity = "0";
    setTimeout(() => {
      staticCaption.textContent = text;
      staticCaption.style.opacity = "1";
    }, 180);
  }

  function appendGoodnightLog(text) {
    if (!gnLogList) return;
    const li = document.createElement("li");
    li.className = "gn-log-new";
    const timeEl = document.createElement("time");
    timeEl.textContent = getHMS();
    const spanEl = document.createElement("span");
    spanEl.textContent = text;
    li.appendChild(timeEl);
    li.appendChild(spanEl);
    gnLogList.appendChild(li);
  }

  function startGoodnightMode() {
    state.inGoodnight = true;
    memory.hasSynced = true;
    saveMemory(memory);

    body.classList.add("goodnight-active");
    syncStage.hidden = true;
    // 彻底移除原产品页 DOM，确保无法通过任何方式退回原产品页
    if (pageShell && pageShell.parentNode) {
      pageShell.parentNode.removeChild(pageShell);
    }
    goodnightView.hidden = false;
    document.title = "AURA 4 · 晚安模式";

    // 若用户点击浏览器物理回退按钮，穿透所有同页锚点历史直接退出整个网页，绝不退回原产品页
    const forceExitOnBack = () => {
      if (!state.inGoodnight) return;
      window.history.back();
    };
    window.addEventListener("popstate", forceExitOnBack);
    window.addEventListener("hashchange", forceExitOnBack);

    requestAnimationFrame(() => {
      goodnightView.classList.add("visible");
    });

    // 呼吸圆环 8 秒节律
    const normalCues = ["吸气", "屏息", "呼气", "放松"];
    const uncannyCues = ["不要睁眼", "门已反锁", "不要回头", "它在床尾"];
    const whispers = [
      "跟随光环的节奏，慢慢放松肩膀。",
      "不必担心门外的动静，这里很安静。",
      "你睡得很沉，明天也不必急着醒来。",
      "请保持仰卧，不要在凌晨三点睁开眼。",
      "一切都在平静运转，你很安全。",
    ];

    let step = 0;
    let cycle = 0;
    setInterval(() => {
      step = (step + 1) % 4;
      if (step === 0) cycle += 1;

      breathCue.style.opacity = "0";
      setTimeout(() => {
        if (cycle > 0 && cycle % 2 === 0 && step === 3) {
          breathCue.textContent = uncannyCues[(cycle / 2 - 1) % uncannyCues.length];
        } else {
          breathCue.textContent = normalCues[step];
        }
        breathCue.style.opacity = "1";
      }, 320);

      if (step === 0 && cycle > 0) {
        gnWhisper.style.opacity = "0";
        setTimeout(() => {
          gnWhisper.textContent = whispers[cycle % whispers.length];
          gnWhisper.style.opacity = "1";
        }, 420);
      }
    }, 2000);

    // 晚安模式「余韵暴击」：放松 10 秒后，极其平静地实时新增两条带精确秒数的例行记录
    setTimeout(() => {
      appendGoodnightLog(
        `检测到你仍在注视屏幕（${state.clientEnv}）。请放下设备，不要抬头看房间角落。`
      );
    }, 10000);

    setTimeout(() => {
      appendGoodnightLog(
        `已确认当前房间呼吸频率：2 组（均平稳）。今晚无需再醒来。`
      );
    }, 22000);
  }

  function startSyncSequence() {
    if (state.syncStarted) return;
    state.syncStarted = true;
    closeModal();
    toggleChatDrawer(false);
    closeRulesModal();
    body.classList.add("sync-locked");
    syncStage.hidden = false;

    if (window.auraSoundscape) {
      window.auraSoundscape.startGlitchSequence();
    }

    const stopStatic = startStaticCanvas();

    // 固定位置的“坏块 / 黑块”清单（随时间陆续死锁固定在屏幕上，不乱跑）
    const FIXED_DEAD_BLOCKS = [
      { left: "11%", top: "18%", width: "16%", height: "9%",  at: 900 },
      { left: "68%", top: "32%", width: "19%", height: "13%", at: 2400 },
      { left: "26%", top: "64%", width: "22%", height: "11%", at: 4300 },
      { left: "74%", top: "71%", width: "14%", height: "8%",  at: 6100 },
      { left: "8%",  top: "46%", width: "13%", height: "15%", at: 7800 },
      { left: "48%", top: "14%", width: "17%", height: "7%",  at: 8700 },
    ];
    const faultTimers = [];

    FIXED_DEAD_BLOCKS.forEach((b) => {
      const tid = setTimeout(() => {
        if (!faultBlocksLayer) return;
        const el = document.createElement("div");
        el.className = "dead-block";
        el.style.left = b.left;
        el.style.top = b.top;
        el.style.width = b.width;
        el.style.height = b.height;
        faultBlocksLayer.appendChild(el);
      }, b.at);
      faultTimers.push(tid);
    });

    // 非规律随机故障调度器：随机间隔触发单次微跳帧、彩色解码错色条或短促黑闪
    let randomFaultActive = true;
    const chromaClasses = ["c-cyan", "c-red", "c-split"];

    function spawnChromaGlitch() {
      if (!faultBlocksLayer) return;
      const count = 1 + Math.floor(Math.random() * 3);
      for (let i = 0; i < count; i++) {
        const bar = document.createElement("div");
        const cls = chromaClasses[Math.floor(Math.random() * chromaClasses.length)];
        bar.className = `chroma-artifact ${cls}`;
        bar.style.top = `${Math.random() * 94}%`;
        bar.style.left = `${Math.random() * 25}%`;
        bar.style.width = `${35 + Math.random() * 65}%`;
        bar.style.height = `${2 + Math.random() * 14}px`;
        faultBlocksLayer.appendChild(bar);
        setTimeout(() => bar.remove(), 90 + Math.random() * 190);
      }
    }

    function scheduleRandomFault() {
      if (!randomFaultActive) return;
      const delay = 240 + Math.random() * 780;
      const tid = setTimeout(() => {
        if (!randomFaultActive) return;
        const roll = Math.random();
        if (roll < 0.42) {
          // 随机彩色解码故障条 + 极短暂色差闪切
          spawnChromaGlitch();
          if (pageShell) {
            pageShell.classList.add("chroma-snap");
            setTimeout(() => pageShell.classList.remove("chroma-snap"), 120 + Math.random() * 140);
          }
        } else if (roll < 0.78) {
          // 非规律微幅错位跳帧（单次瞬跳后归位，不再机械循环左右晃）
          if (pageShell) {
            const dx = (Math.random() - 0.5) * 14;
            const dy = (Math.random() - 0.5) * 8;
            pageShell.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
            setTimeout(() => {
              if (pageShell) pageShell.style.transform = "";
            }, 85 + Math.random() * 120);
          }
          if (Math.random() < 0.5) spawnChromaGlitch();
        } else {
          // 偶发 0.11s 信号黑屏断续
          syncStage.classList.add("signal-blackout");
          setTimeout(() => syncStage.classList.remove("signal-blackout"), 110);
        }
        scheduleRandomFault();
      }, delay);
      faultTimers.push(tid);
    }
    scheduleRandomFault();

    // 阶段 1（0s - 4s）：原网页克制褪色与零星缺字
    const textTargets = Array.from(
      pageShell.querySelectorAll("h1, h2, h3, p, summary, dt, dd")
    ).filter((el) => el.childElementCount === 0 && el.textContent.trim().length > 2);

    pageShell.classList.add("stage-tear");
    document.title = "CH-04 // 信号微弱";

    let glitchIntensity = 0.06;
    const textCorruptInterval = setInterval(() => {
      glitchIntensity = Math.min(0.35, glitchIntensity + 0.03);
      for (let i = 0; i < 4; i++) {
        const el = textTargets[Math.floor(Math.random() * textTargets.length)];
        if (el) el.textContent = corruptString(el.textContent, glitchIntensity);
      }
    }, 420);

    setTimeout(() => {
      pageShell.classList.add("stage-tear-heavy");
    }, 2200);

    // 阶段 2（4s - 10s）：暗沉细颗粒微弱底噪接管，固定黑块持续累积 + 偶发彩色解码条
    setTimeout(() => {
      syncStage.classList.add("phase-2");
      if (osdLabel) osdLabel.textContent = "AV-IN // 无信号";
      document.title = "无信号";
      setStaticCaption("正在断开外部页面");
    }, 4000);

    setTimeout(() => {
      setStaticCaption("卧室已静默");
    }, 6200);

    setTimeout(() => {
      setStaticCaption("请保持屏幕常亮");
    }, 8200);

    // 阶段 3（10s - 12.6s）：骤然切断一切故障归于死寂 -> 纯白淡入晚安模式
    setTimeout(() => {
      randomFaultActive = false;
      faultTimers.forEach((t) => clearTimeout(t));
      clearInterval(textCorruptInterval);
      stopStatic();
      if (faultBlocksLayer) faultBlocksLayer.innerHTML = "";
      if (pageShell) {
        pageShell.style.transform = "";
        pageShell.classList.remove("stage-tear", "stage-tear-heavy", "chroma-snap");
      }
      syncStage.classList.remove("phase-2", "signal-blackout");
      syncStage.classList.add("phase-3");
      setStaticCaption("");
      document.title = "晚安。";

      if (window.auraSoundscape) {
        window.auraSoundscape.silenceAll();
      }

      setTimeout(() => {
        syncCalmMessage.hidden = false;
      }, 320);
    }, 10000);

    setTimeout(() => {
      whiteoutVeil.classList.add("active");
      if (window.auraSoundscape) {
        window.auraSoundscape.startGoodnightAmbient();
      }
    }, 11300);

    setTimeout(() => {
      startGoodnightMode();
    }, 12600);
  }

  /* -------------------- 7.5 终端接收用户协议：滑到底部解锁 + 拒绝心理恐怖演出 -------------------- */
  function openEulaModal() {
    if (!eulaBackdrop || state.syncStarted) return;
    closeModal();
    toggleChatDrawer(false);
    eulaBackdrop.hidden = false;
    body.classList.add("sync-locked");
    if (eulaScroll) eulaScroll.scrollTop = 0;
  }

  function closeEulaModal() {
    if (eulaBackdrop) eulaBackdrop.hidden = true;
    if (!state.syncStarted) body.classList.remove("sync-locked");
  }

  function checkEulaBottom() {
    if (!eulaScroll || state.eulaUnlocked) return;
    const atBottom =
      eulaScroll.scrollTop + eulaScroll.clientHeight >= eulaScroll.scrollHeight - 16;
    if (atBottom) {
      state.eulaUnlocked = true;
      if (eulaScrollHint) eulaScrollHint.hidden = true;
      if (eulaActions) eulaActions.hidden = false;
    }
  }

  if (eulaScroll) {
    eulaScroll.addEventListener("scroll", checkEulaBottom, { passive: true });
  }

  function spawnMechBars(count) {
    if (!mechFaultLayer) return;
    mechFaultLayer.innerHTML = "";
    for (let i = 0; i < count; i++) {
      const bar = document.createElement("div");
      bar.className = "mech-bar";
      bar.style.top = `${Math.random() * 94}%`;
      bar.style.height = `${3 + Math.random() * 24}px`;
      bar.style.transform = `translateX(${(Math.random() - 0.5) * 44}px)`;
      bar.style.opacity = String(0.35 + Math.random() * 0.55);
      mechFaultLayer.appendChild(bar);
    }
  }

  if (eulaDeclineBtn) {
    eulaDeclineBtn.addEventListener("click", () => {
      if (state.eulaRefusalCount > 0) return;
      state.eulaRefusalCount = 1;

      // 立刻永久禁用“不同意”按钮
      eulaDeclineBtn.disabled = true;
      eulaDeclineBtn.setAttribute("aria-disabled", "true");

      // 1. 纯机械卡顿故障演出（无任何明示恐吓文字）：断续机械卡死音效 + 窗口/背景高频水平错位撕裂
      if (window.auraSoundscape) {
        window.auraSoundscape.playRefusalPulse();
      }
      const prevTitle = document.title;
      document.title = "AURA 4 — [ERR_0x0314]";

      if (mechFaultLayer) mechFaultLayer.hidden = false;
      if (eulaCard) eulaCard.classList.add("mech-jam");
      if (pageShell) pageShell.classList.add("stage-tear");

      spawnMechBars(6);
      const jamTimer = setInterval(() => {
        spawnMechBars(4 + Math.floor(Math.random() * 5));
        // 偶发 1 帧卡停，模拟老式机械/信号接触不良
        if (eulaCard) {
          eulaCard.style.opacity = Math.random() < 0.25 ? "0.78" : "1";
        }
      }, 110);

      // 2. 0.45s 时在机械卡顿中，鲜血静默覆死“不同意”按钮并缓缓垂落血滴
      setTimeout(() => {
        if (declineSlot) declineSlot.classList.add("blood-sealed");
        if (eulaRedVeil) eulaRedVeil.classList.add("active");
      }, 450);

      // 3. 1.55s 后机械故障骤然停止，一切恢复冰冷死寂，只剩被鲜血封死的按钮与微亮的“同意并接收”
      setTimeout(() => {
        clearInterval(jamTimer);
        if (mechFaultLayer) {
          mechFaultLayer.innerHTML = "";
          mechFaultLayer.hidden = true;
        }
        if (eulaCard) {
          eulaCard.classList.remove("mech-jam");
          eulaCard.style.opacity = "1";
          eulaCard.classList.add("refusal-persisted");
        }
        if (pageShell) pageShell.classList.remove("stage-tear");
        if (eulaAcceptBtn) eulaAcceptBtn.classList.add("pulse-urge");
        document.title = prevTitle;
      }, 1550);
    });
  }

  if (eulaAcceptBtn) {
    eulaAcceptBtn.addEventListener("click", () => {
      closeEulaModal();
      startSyncSequence();
    });
  }

  finalOrderBtn.addEventListener("click", openEulaModal);

  gnAudioToggle.addEventListener("click", () => {
    if (!window.auraSoundscape) return;
    if (state.gnAudioOn) {
      window.auraSoundscape.silenceAll();
      state.gnAudioOn = false;
      gnAudioToggle.textContent = "环境长音：已静音";
    } else {
      window.auraSoundscape.startGoodnightAmbient();
      state.gnAudioOn = true;
      gnAudioToggle.textContent = "环境长音：开启";
    }
  });

  const EXIT_DENIALS = [
    { whisper: "你暂时无法离开卧室。", btn: "退出晚安模式" },
    { whisper: "房门已经从外侧反锁了。", btn: "尝试退出" },
    { whisper: "不必再点了，外面很黑，留在这里更安全。", btn: "留在这里" },
    { whisper: "一切都已经安排妥当。晚安。", btn: "晚安。" },
  ];

  gnExitBtn.addEventListener("click", () => {
    const idx = Math.min(state.exitAttempts, EXIT_DENIALS.length - 1);
    const step = EXIT_DENIALS[idx];
    state.exitAttempts += 1;
    gnWhisper.textContent = step.whisper;
    gnExitBtn.textContent = step.btn;
  });
})();
