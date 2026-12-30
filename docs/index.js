(() => {
  "use strict";

  const THEME_KEY = "lin-doc-theme";
  const LANG = document.documentElement.dataset.defaultLang === "zh" ? "zh" : "en";
  const BASE = document.documentElement.dataset.base || "./";

  const HERO_SNIPPETS = {
    apple: {
      tag: LANG === "zh" ? "x86Sim · xtool · 0 Apple 下载" : "x86Sim · xtool · 0 Apple downloads",
      hint: LANG === "zh" ? "对比 Oakbox 与 simbox" : "Compare vs simbox",
      href: BASE + "vs/simbox/",
      code: LANG === "zh"
        ? `# 1. 审计宿主机 KVM / Vulkan / cgroup v2 就绪度
$ oakbox host tune --profile macos26-x64 --json

# 2. 只读规划 iPhone 模拟器（绝不下载 Apple 软件）
$ oakbox setup iphone --dry-run --json

# 3. 在 Linux 上创建并运行 SwiftUI 应用（xtool）
$ oakbox new HelloOak --dir ./apps --json
$ oakbox run ./apps/HelloOak --device iphone --dry-run --json`
        : `# 1. Audit host KVM / Vulkan / cgroup v2 readiness
$ oakbox host tune --profile macos26-x64 --json

# 2. Plan iPhone simulator setup (0 Apple downloads)
$ oakbox setup iphone --dry-run --json

# 3. Scaffold & run a SwiftUI app on Linux (xtool)
$ oakbox new HelloOak --dir ./apps --json
$ oakbox run ./apps/HelloOak --device iphone --dry-run --json`
    },
    vm: {
      tag: "vmm@0.2.0 QMP/QCOW2 · ssh@0.2.0 MuxPool",
      hint: LANG === "zh" ? "浏览 API 参考" : "Browse API Docs",
      href: BASE + "api/",
      code: LANG === "zh"
        ? `# 查看内置 VM 规格预设（macos26/27, linux-kvm）
$ oakbox profiles --json

# 创建、挂起与唤醒 macOS KVM 虚拟机（QMP + QCOW2）
$ oakbox vm create --name mac26 --profile macos26-x64 --json
$ oakbox vm standby --name mac26 --json
$ oakbox vm wake --name mac26 --json

# 查看 cgroup v2 温池（TurboPool）状态
$ oakbox turbo status --json`
        : `# List built-in VM profiles (macos26/27, linux-kvm)
$ oakbox profiles --json

# Create, standby & wake a macOS KVM VM (QMP + QCOW2)
$ oakbox vm create --name mac26 --profile macos26-x64 --json
$ oakbox vm standby --name mac26 --json
$ oakbox vm wake --name mac26 --json

# Inspect cgroup v2 warm pool (TurboPool) status
$ oakbox turbo status --json`
    },
    mcp: {
      tag: "stdio · JSON-RPC 2.0 · 19 MCP Tools",
      hint: LANG === "zh" ? "查看 MCP 实战指南" : "MCP Loop Guide",
      href: BASE + "guides/mcp-verification-loop/",
      code: LANG === "zh"
        ? `{
  // 通过 stdio JSON-RPC 接入 Claude Code / Codex / Cursor
  "mcpServers": {
    "oakbox": {
      "command": "oakbox",
      "args": ["mcp"]
    }
  }
}

# 离线演示：重复扣款复现 + 缩减 + 二分定位
# $ oakbox demo --json
# $ oakbox snap ./app-data && oakbox verify oakbox.oakspec ./after`
        : `{
  // Register stdio JSON-RPC in Claude Code / Codex / Cursor
  "mcpServers": {
    "oakbox": {
      "command": "oakbox",
      "args": ["mcp"]
    }
  }
}

# Offline demo: duplicate-charge repro + shrink + bisect
# $ oakbox demo --json
# $ oakbox snap ./app-data && oakbox verify oakbox.oakspec ./after`
    }
  };

  const LOOP_STEPS = [
    {
      num: "1",
      mcp: "world_snap",
      cli: "oakbox snap --src ./app-data --out ./worlds/base",
      titleZh: "捕获内容寻址世界基线",
      descZh: "对 SQLite3 数据库、WAL 边车、XML/bplist00 plist 与静态产物计算规范化 BLAKE3 + SHA-256 双哈希并生成不可变 <digest>.oakworld 快照。并行实验前可配合 world_fork 分叉。",
      titleEn: "Capture Content-Addressed Baseline",
      descEn: "Hash SQLite3 databases, WAL sidecars, XML/bplist00 plists, and artifacts with canonical BLAKE3 + SHA-256 into an immutable <digest>.oakworld snapshot. Pair with world_fork for parallel runs."
    },
    {
      num: "2",
      mcp: "fault_arm",
      cli: "oakbox chaos --target http://127.0.0.1:8080 --drop-after-commit",
      titleZh: "注入确定性网络与提交后故障",
      descZh: "通过本地回环 FaultProxy 装载 drop_after_commit、delay_ms、inject_status、reset_tcp 或离线规则；可结合原子 CAS 栅栏推进 VirtualClock (clock_advance) 并从 fault_events 读取 4,096 事件环形缓冲。",
      titleEn: "Arm Deterministic Network & Post-Commit Faults",
      descEn: "Arm drop_after_commit, delay_ms, inject_status, reset_tcp, or offline rules in the loopback FaultProxy. Pair with CAS-fenced VirtualClock (clock_advance) and fault_events cursor polling."
    },
    {
      num: "3",
      mcp: "oakbox_diff",
      cli: "oakbox diff --a ./worlds/base --b ./worlds/after --json",
      titleZh: "结构化二进制状态差异对比",
      descZh: "纯 Lin 直接解析 SQLite3+WAL 数据页、XML 与二进制 bplist00 以及 PNG 图像，输出按表、行、键与像素比例归类的结构化差异，而非不可读的二进制 diff。",
      titleEn: "Inspect Structural State Divergence",
      descEn: "Pure-Lin parsing of SQLite3+WAL pages, XML/bplist00 plists, and PNG images emits structured table/row/key/pixel deltas instead of opaque binary diffs."
    },
    {
      num: "4",
      mcp: "oakbox_shrink",
      cli: "oakbox shrink --trace ./run.oaktrace --oracle ./oakbox.oakspec",
      titleZh: "Delta Debugging 缩减失败轨迹",
      descZh: "在保留不变量失败的前提下，对录制的 .oaktrace 执行二分剔除，自动产出 1-最小可复现序列，帮助开发者与 Agent 聚焦核心触发步骤。",
      titleEn: "Delta-Debug Failing Trace to 1-Minimal",
      descEn: "Iteratively removes irrelevant events from a recorded .oaktrace while preserving the spec failure, yielding a deterministic 1-minimal reproducer."
    },
    {
      num: "5",
      mcp: "oakbox_bisect",
      cli: "oakbox bisect --history ./history.json --spec ./oakbox.oakspec",
      titleZh: "锁定历史清单上二分定位回归",
      descZh: "在带有 SHA-256 校验和边车的历史清单上执行二分查找，精确定位从 baseline 通过到 buggy 失败的引入边界；校验和不匹配立即 fail-closed。",
      titleEn: "Binary-Search Pinned History for Regression",
      descEn: "Binary-searches a SHA-256-pinned history manifest to pinpoint the exact baseline -> buggy boundary, failing closed on any checksum mismatch."
    },
    {
      num: "6",
      mcp: "oakbox_verify",
      cli: "oakbox verify --world ./worlds/fixed --spec ./oakbox.oakspec",
      titleZh: "对照锁定规格复验 10 类不变量",
      descZh: "修复幂等性或并发重试问题后，对照 SHA-256 锁定的 .oakspec 校验全部 10 类不变量（含 SQLite 行数/查询、JSON 字段、prefs、HTTP 至多一次、PNG 最大差异率等）。",
      titleEn: "Re-Check All 10 SHA-256-Pinned Invariants",
      descEn: "After fixing the bug, evaluate all 10 invariants (SQLite row/query, JSON field, prefs, HTTP at-most-once, PNG max diff ratio, and more) against the pinned .oakspec."
    }
  ];

  const MCP_TOOLS = [
    { name: "oakbox_discover", cat: "world", mode: "read-only",
      en: "Discover active worlds, pinned specs, driver availability, and oakbox version/capabilities.",
      zh: "探测当前工作区世界快照、已锁定 .oakspec、宿主机驱动可用性与版本能力。" },
    { name: "world_snap", cat: "world", mode: "write",
      en: "Capture a canonical BLAKE3 + SHA-256 content-addressed <digest>.oakworld snapshot.",
      zh: "生成 BLAKE3 + SHA-256 双哈希内容寻址的 <digest>.oakworld 快照。" },
    { name: "world_fork", cat: "world", mode: "write",
      en: "Fork an isolated child world from a parent snapshot digest for parallel experiments.",
      zh: "从父快照摘要分叉出隔离的子世界，用于并行故障与修复实验。" },
    { name: "fault_arm", cat: "world", mode: "fault",
      en: "Arm deterministic HTTP/TCP rules (e.g. drop_after_commit, delay_ms, inject_status, reset_tcp, offline).",
      zh: "装载确定性 HTTP/TCP 故障规则（drop_after_commit、delay_ms、inject_status、reset_tcp、offline 等）。" },
    { name: "clock_advance", cat: "world", mode: "fenced",
      en: "Advance VirtualClock with atomic CAS expected-epoch fencing (rejects stale ticks).",
      zh: "以原子 CAS 预期时间栅栏推进 VirtualClock（拒绝陈旧推进请求）。" },
    { name: "fault_events", cat: "world", mode: "read-only",
      en: "Poll the 4,096-event FaultEngine ring buffer with cursor-gap detection and Redactor scrubbing.",
      zh: "按游标读取 4,096 容量 FaultEngine 环形缓冲区事件（含丢失游标检测与脱敏）。" },
    { name: "fault_replay", cat: "world", mode: "replay",
      en: "Serve recorded HTTP exchanges offline from a cassette file via loopback ReplayServer.",
      zh: "通过本地回环 ReplayServer 从磁带文件离线回放已录制的 HTTP 交互。" },
    { name: "fault_stop", cat: "world", mode: "control",
      en: "Disarm active fault rules and cleanly shut down loopback proxy/replay listeners.",
      zh: "解除当前故障规则并优雅停止回环代理与回放监听。" },
    { name: "oakbox_diff", cat: "verify", mode: "read-only",
      en: "Structurally diff two worlds across files, SQLite3+WAL tables, XML/bplist00 plists, and PNGs.",
      zh: "对两个世界执行文件、SQLite3+WAL 表、XML/bplist00 plist 与 PNG 像素级结构化差异对比。" },
    { name: "oakbox_verify", cat: "verify", mode: "oracle",
      en: "Evaluate all 10 invariants against a SHA-256-pinned .oakspec (fail-closed if pin mismatches).",
      zh: "对照 SHA-256 锁定的 .oakspec 校验 10 类不变量（校验和不匹配即 fail-closed）。" },
    { name: "oakbox_equiv", cat: "verify", mode: "oracle",
      en: "Run differential equivalence checks comparing two command/state outcomes under a shared world.",
      zh: "在同一初始世界下执行差分等价性校验，对比两个实现的状态输出。" },
    { name: "oakbox_shrink", cat: "verify", mode: "minimize",
      en: "Delta-debug a failing .oaktrace against an oracle to produce a 1-minimal reproducer.",
      zh: "借助 Delta Debugging 与断言预言机将失败的 .oaktrace 缩减为 1-最小复现。" },
    { name: "oakbox_bisect", cat: "verify", mode: "bisect",
      en: "Binary-search a SHA-256-pinned history file to pinpoint the exact baseline -> buggy boundary.",
      zh: "在 SHA-256 锁定的历史清单上二分定位精确的 baseline -> buggy 引入边界。" },
    { name: "driver_route", cat: "driver", mode: "policy",
      en: "Route any of the 13 kernel StepKinds with immutable Apple-hardware guardrails enforced.",
      zh: "对 13 种内核 StepKind 执行节点路由，强制实施不可绕过的 Apple 硬件合规护栏。" },
    { name: "driver_devices", cat: "driver", mode: "read-only",
      en: "Probe host toolchains (local, adb, xcrun simctl, hdc, qemu) and list discovered targets.",
      zh: "探测宿主机工具链（local、adb、xcrun simctl、hdc、qemu）并列出可用设备目标。" },
    { name: "driver_capture", cat: "driver", mode: "lease",
      en: "Capture a driver snapshot under a fenced FileJournal lease bound to immutable deviceId.",
      zh: "在绑定不可变 deviceId 的 FileJournal 栅栏租约下捕获驱动快照。" },
    { name: "driver_restore", cat: "driver", mode: "offline-lease",
      en: "Restore a snapshot under an offline-restore lease (requires stopped + cleared runtime).",
      zh: "在离线恢复租约（要求目标已停止且已清理）下安全恢复驱动快照。" },
    { name: "driver_teardown", cat: "driver", mode: "lease",
      en: "Cleanly stop an active target and release/advance its FileJournal lease generation.",
      zh: "安全停止目标实例并释放/推进其 FileJournal 租约代次。" },
    {
      name: "driver_reconcile",
      cat: "driver",
      mode: "journal",
      en: "Reconcile stale or crashed lease records from the CRC32+SHA-256 append-only FileJournal.",
      zh: "从只追加 CRC32+SHA-256 FileJournal 中审计并恢复过期或崩溃残留租约。"
    }
  ];

  // Small helper to create inline SVG icons using <symbol> defs when present, or inline paths for subpages
  function makeCopyIcon(cls) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "icon " + cls);
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute(
      "d",
      cls === "icon-tick"
        ? "m4 12 5 5 11-11"
        : "M9 10a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H10a1 1 0 0 1-1-1ZM5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"
    );
    svg.appendChild(path);
    return svg;
  }

  // Toast helper
  let toastTimer = 0;
  function showToast(msg) {
    let el = document.getElementById("toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "toast";
      el.className = "toast";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 1800);
  }

  async function copyText(text, trigger, customToast) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch {}
      ta.remove();
    }
    if (trigger) {
      trigger.classList.add("copied");
      setTimeout(() => trigger.classList.remove("copied"), 1400);
    }
    showToast(customToast || (LANG === "zh" ? "已复制到剪贴板" : "Copied to clipboard"));
  }

  // Theme toggle
  const themeBtn = document.getElementById("themeBtn");
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const cur = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
      const next = cur === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem(THEME_KEY, next); } catch {}
    });
  }

  // Seamless language switcher preserving hash (works from /, /en/, /zh/, /vs/*/, /guides/*/)
  const langBtn = document.getElementById("langBtn");
  if (langBtn) {
    langBtn.addEventListener("click", (e) => {
      const targetHref = langBtn.getAttribute("data-lang-target") || langBtn.getAttribute("href") || (LANG === "zh" ? BASE + "en/" : BASE);
      if (langBtn.tagName === "A") {
        e.preventDefault();
      }
      const hash = window.location.hash || "";
      window.location.href = targetHref + hash;
    });
  }

  // Mobile menu
  const menuBtn = document.getElementById("menuBtn");
  const mainNav = document.getElementById("mainNav");
  if (menuBtn && mainNav) {
    menuBtn.addEventListener("click", () => {
      const open = mainNav.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });
    mainNav.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        mainNav.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Global [data-copy] buttons
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", () => copyText(btn.getAttribute("data-copy") || "", btn));
  });

  // Auto-enhance subpage <pre class="subpage-pre"> blocks with one-click copy
  document.querySelectorAll("pre.subpage-pre").forEach((pre) => {
    if (pre.parentElement && pre.parentElement.classList.contains("subpage-pre-wrap")) return;
    const wrap = document.createElement("div");
    wrap.className = "subpage-pre-wrap";
    pre.parentNode.insertBefore(wrap, pre);
    wrap.appendChild(pre);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "subpage-copy-btn";
    btn.setAttribute("aria-label", LANG === "zh" ? "复制代码片段" : "Copy snippet");
    btn.append(makeCopyIcon("icon-copy"), makeCopyIcon("icon-tick"));
    const span = document.createElement("span");
    span.textContent = LANG === "zh" ? "复制" : "Copy";
    btn.appendChild(span);
    btn.addEventListener("click", () => copyText((pre.textContent || "").trimEnd(), btn));
    wrap.appendChild(btn);
  });

  // Hero code tabs
  const heroTabs = document.getElementById("heroTabs");
  const heroCode = document.getElementById("heroCode");
  const heroFootTag = document.getElementById("heroFootTag");
  const heroFootHint = document.getElementById("heroFootHint");
  const heroFootLink = document.getElementById("heroFootLink");
  const heroCopyBtn = document.getElementById("heroCopyBtn");
  let activeTab = "apple";

  function renderHeroTab(key) {
    const item = HERO_SNIPPETS[key] || HERO_SNIPPETS.apple;
    activeTab = key;
    if (heroCode) {
      const codeEl = heroCode.querySelector("code");
      if (codeEl) codeEl.textContent = item.code;
    }
    if (heroFootTag) heroFootTag.textContent = item.tag;
    if (heroFootHint) heroFootHint.textContent = item.hint;
    if (heroFootLink) heroFootLink.setAttribute("href", item.href);
    if (heroTabs) {
      heroTabs.querySelectorAll("[data-hero-tab]").forEach((btn) => {
        const isActive = btn.getAttribute("data-hero-tab") === key;
        btn.classList.toggle("active", isActive);
        btn.setAttribute("aria-selected", String(isActive));
      });
    }
  }

  if (heroTabs) {
    heroTabs.querySelectorAll("[data-hero-tab]").forEach((btn) => {
      btn.addEventListener("click", () => renderHeroTab(btn.getAttribute("data-hero-tab") || "apple"));
    });
    renderHeroTab("apple");
  }
  if (heroCopyBtn) {
    heroCopyBtn.addEventListener("click", () => {
      const item = HERO_SNIPPETS[activeTab] || HERO_SNIPPETS.apple;
      copyText(item.code, heroCopyBtn);
    });
  }

  // Interactive 6-step verification loop cards
  const loopCards = document.querySelectorAll("[data-loop-step]");
  const loopDetail = document.getElementById("loopDetail");

  function renderLoopDetail(index) {
    const step = LOOP_STEPS[index] || LOOP_STEPS[0];
    loopCards.forEach((card, i) => {
      const active = i === index;
      card.classList.toggle("active", active);
      card.setAttribute("aria-pressed", String(active));
    });
    if (!loopDetail) return;

    loopDetail.innerHTML = "";

    const meta = document.createElement("div");
    meta.className = "loop-detail-meta";
    const badge = document.createElement("span");
    badge.className = "loop-detail-badge";
    badge.textContent = (LANG === "zh" ? "步骤 " : "Step ") + step.num + " / 6 · " + step.mcp;
    const title = document.createElement("h3");
    title.className = "loop-detail-title";
    title.textContent = LANG === "zh" ? step.titleZh : step.titleEn;
    const desc = document.createElement("p");
    desc.className = "loop-detail-desc";
    desc.textContent = LANG === "zh" ? step.descZh : step.descEn;
    meta.append(badge, title, desc);

    const pairs = document.createElement("div");
    pairs.className = "loop-detail-pairs";

    function createMapBox(labelText, labelCls, codeText) {
      const box = document.createElement("div");
      box.className = "mapping-box";
      const main = document.createElement("div");
      main.className = "map-main";
      const lbl = document.createElement("span");
      lbl.className = "map-label " + labelCls;
      lbl.textContent = labelText;
      const code = document.createElement("code");
      code.textContent = codeText;
      main.append(lbl, code);
      const copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = "map-copy";
      copyBtn.append(makeCopyIcon("icon-copy"), makeCopyIcon("icon-tick"));
      const txt = document.createElement("span");
      txt.textContent = LANG === "zh" ? "复制" : "Copy";
      copyBtn.appendChild(txt);
      copyBtn.addEventListener("click", () => copyText(codeText, copyBtn));
      box.append(main, copyBtn);
      return box;
    }

    pairs.append(
      createMapBox(LANG === "zh" ? "MCP 工具" : "MCP Tool", "mcp", step.mcp),
      createMapBox(LANG === "zh" ? "对应 CLI 命令" : "CLI Equivalent", "cli", step.cli)
    );

    loopDetail.append(meta, pairs);
  }

  if (loopCards.length) {
    loopCards.forEach((card, idx) => {
      card.addEventListener("click", () => renderLoopDetail(idx));
    });
    renderLoopDetail(0);
  }

  // Interactive 19 MCP tools table — defaults to "world" (8 rows) to stay calm and scannable
  const toolsBody = document.getElementById("mcpToolsBody");
  const toolsCount = document.getElementById("mcpToolsCount");
  const toolsSearch = document.getElementById("mcpSearch");
  const filterChips = document.querySelectorAll("[data-tool-cat]");
  let activeCat = "world";

  function renderTools() {
    if (!toolsBody) return;
    const q = (toolsSearch ? toolsSearch.value : "").trim().toLowerCase();
    const filtered = MCP_TOOLS.filter((t) => {
      if (!q && activeCat !== "all" && t.cat !== activeCat) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.mode.toLowerCase().includes(q) ||
        t.en.toLowerCase().includes(q) ||
        t.zh.toLowerCase().includes(q)
      );
    });

    toolsBody.innerHTML = "";
    if (!filtered.length) {
      const tr = document.createElement("tr");
      const td = document.createElement("td");
      td.colSpan = 3;
      td.style.textAlign = "center";
      td.style.color = "var(--muted)";
      td.textContent = LANG === "zh" ? "没有匹配的 MCP 工具。" : "No MCP tools match your filter.";
      tr.appendChild(td);
      toolsBody.appendChild(tr);
    } else {
      filtered.forEach((t) => {
        const tr = document.createElement("tr");

        const tdName = document.createElement("td");
        const copyBtn = document.createElement("button");
        copyBtn.type = "button";
        copyBtn.className = "tool-copy-btn";
        copyBtn.title = LANG === "zh" ? `点击复制 ${t.name}` : `Copy ${t.name}`;
        copyBtn.setAttribute("aria-label", copyBtn.title);
        const code = document.createElement("code");
        code.className = "tool-code";
        code.textContent = t.name;
        copyBtn.append(code, makeCopyIcon("icon-copy"), makeCopyIcon("icon-tick"));
        copyBtn.addEventListener("click", () =>
          copyText(
            t.name,
            copyBtn,
            LANG === "zh" ? `已复制工具名 ${t.name}` : `Copied ${t.name}`
          )
        );
        tdName.appendChild(copyBtn);

        const tdMode = document.createElement("td");
        const modeCode = document.createElement("code");
        modeCode.textContent = t.mode;
        tdMode.appendChild(modeCode);

        const tdDesc = document.createElement("td");
        tdDesc.textContent = LANG === "zh" ? t.zh : t.en;

        tr.append(tdName, tdMode, tdDesc);
        toolsBody.appendChild(tr);
      });
    }

    if (toolsCount) {
      const scopeHint = q
        ? (LANG === "zh" ? `匹配到 ${filtered.length} 个工具` : `${filtered.length} matching tools`)
        : (LANG === "zh"
          ? `当前显示 ${filtered.length} / ${MCP_TOOLS.length} 个工具`
          : `Showing ${filtered.length} of ${MCP_TOOLS.length} tools`);
      toolsCount.textContent = LANG === "zh"
        ? `${scopeHint} · 点击任意工具名即可复制`
        : `${scopeHint} · Click any tool name to copy`;
    }
  }

  filterChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      activeCat = chip.getAttribute("data-tool-cat") || "all";
      filterChips.forEach((c) => {
        const active = c === chip;
        c.classList.toggle("active", active);
        c.setAttribute("aria-pressed", String(active));
      });
      renderTools();
    });
  });

  if (toolsSearch) {
    toolsSearch.addEventListener("input", renderTools);
  }
  renderTools();
})();
