const app = document.querySelector("#app");
const toastElement = document.querySelector("#toast");
const APPEARANCE_KEY = "ielts-coach-appearance";
const LOCAL_MODE = Boolean(window.__IELTS_LOCAL_MODE__);

const state = {
  user: null,
  system: null,
  route: [],
  authMode: "login",
  practice: null,
  practiceTimer: null,
  adminFilter: "all",
  navigationId: 0,
  coachPrompt: "",
  appearance: { theme: "light", fontSize: "standard" },
};

function loadAppearance() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(APPEARANCE_KEY) || "{}");
    state.appearance = {
      theme: saved.theme === "dark" ? "dark" : "light",
      fontSize: saved.fontSize === "large" ? "large" : "standard",
    };
  } catch {
    state.appearance = { theme: "light", fontSize: "standard" };
  }
  applyAppearance();
}

function applyAppearance() {
  document.documentElement.dataset.theme = state.appearance.theme;
  document.documentElement.dataset.fontSize = state.appearance.fontSize;
}

function saveAppearance() {
  applyAppearance();
  try {
    window.localStorage.setItem(APPEARANCE_KEY, JSON.stringify(state.appearance));
  } catch {
    // 浏览器的隐私模式可能禁用本地存储，当前页面内仍继续生效。
  }
}

loadAppearance();

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function studentTaskTitle(value) {
  return String(value ?? "")
    .replace(/方法卡[：:]\s*[A-Z]\d{2}\b/g, "方法卡")
    .replace(/\b[A-Z]\d{2}\b\s*[·:：]?\s*/g, "")
    .trim();
}

function synonymParts(note) {
  const value = String(note || "").trim();
  const labeled = value.match(/^(?:对应|同义替换|替换)\s*[：:]?\s*(.+?)(?:[；;]\s*(.+))?$/);
  if (labeled) return { counterpart: labeled[1].trim(), reminder: labeled[2]?.trim() || "" };
  const paired = value.match(/^(.+?)\s*(?:——|↔|→|=)\s*(.+?)(?:[；;]\s*(.+))?$/);
  if (paired) {
    return { counterpart: paired[2].trim(), reminder: paired[3]?.trim() || "" };
  }
  if (value && !/[；;。]/.test(value) && value.length <= 80) {
    return { counterpart: value, reminder: "" };
  }
  return { counterpart: "", reminder: value };
}

function parseRoute() {
  const hash = window.location.hash.replace(/^#\/?/, "");
  return hash ? hash.split("/").filter(Boolean) : ["overview"];
}

function navigate(path) {
  const normalized = path.startsWith("#") ? path : `#/${path.replace(/^\/+/, "")}`;
  if (window.location.hash === normalized) {
    renderCurrentRoute();
  } else {
    window.location.hash = normalized;
  }
}

function showToast(message, type = "success") {
  toastElement.textContent = message;
  toastElement.className = `toast show${type === "error" ? " error" : ""}`;
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => {
    toastElement.className = "toast";
  }, 3200);
}

async function api(path, options = {}) {
  const requestOptions = {
    method: options.method || "GET",
    credentials: "same-origin",
    headers: { ...(options.headers || {}) },
  };
  if (options.body !== undefined) {
    requestOptions.headers["Content-Type"] = "application/json";
    requestOptions.body = JSON.stringify(options.body);
  }
  const response = await fetch(path, requestOptions);
  let payload = {};
  try {
    payload = await response.json();
  } catch {
    payload = {};
  }
  if (!response.ok || payload.ok === false) {
    if (response.status === 401 && !options.silentAuth && !path.startsWith("/api/auth/")) {
      state.user = null;
      renderAuth();
    }
    throw new Error(payload.error || "请求失败，请稍后再试。");
  }
  return payload;
}

function formatDate(value, options = {}) {
  if (!value) return "未设置";
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? new Date(`${value}T12:00:00`)
    : new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("zh-CN", {
    month: "short",
    day: "numeric",
    ...options,
  }).format(date);
}

function formatDuration(seconds) {
  const total = Math.max(0, Number(seconds) || 0);
  const minutes = Math.floor(total / 60);
  const remain = total % 60;
  return `${String(minutes).padStart(2, "0")}:${String(remain).padStart(2, "0")}`;
}

function initials(name) {
  return String(name || "学").trim().slice(0, 1);
}

function loadingHtml(label = "正在准备学习内容…") {
  return `<div class="loading"><div class="loading-line"></div><span>${escapeHtml(label)}</span></div>`;
}

function setView(html) {
  const view = document.querySelector("#view");
  if (view) {
    view.innerHTML = html;
  } else {
    app.innerHTML = html;
  }
}

function stopPracticeTimer() {
  if (state.practiceTimer) {
    window.clearInterval(state.practiceTimer);
    state.practiceTimer = null;
  }
}

function renderAuth(errorMessage = "") {
  stopPracticeTimer();
  const isLogin = state.authMode === "login";
  app.innerHTML = `
    <div class="auth-shell">
      <section class="auth-brand" aria-label="产品介绍">
        <div class="brand-lockup">
          <div class="brand-mark">RC</div>
          <div>IELTS Reading Coach<small>雅思阅读 AI 教练</small></div>
        </div>
        <div class="auth-brand-copy">
          <p class="eyebrow">Evidence-led coaching</p>
          <h1>不是多讲一道题，<br />是找到为什么错。</h1>
          <p>从真实作答出发，定位证据、判断错因、积累语言，再用同类题验证是否真正进步。</p>
        </div>
        <div class="auth-loop" aria-label="学习闭环">
          <span>复盘</span><span>方法</span><span>下一步</span><span>积累</span><span>再验证</span>
        </div>
      </section>
      <section class="auth-panel">
        <div class="auth-form-wrap">
          <h2>${isLogin ? "回到学习工作台" : "建立学习档案"}</h2>
          <p>${isLogin ? "继续你的阅读复盘、个人笔记与学习地图。" : "先建立账号，再从真实做题过程或当前学习困惑开始。"}</p>
          <div class="auth-tabs" role="tablist">
            <button class="auth-tab ${isLogin ? "active" : ""}" data-action="auth-tab" data-mode="login" role="tab">登录</button>
            <button class="auth-tab ${!isLogin ? "active" : ""}" data-action="auth-tab" data-mode="register" role="tab">注册</button>
          </div>
          <form data-form="auth">
            ${
              isLogin
                ? ""
                : `<div class="field"><label for="displayName">怎么称呼你</label><input id="displayName" name="displayName" autocomplete="name" required minlength="2" /></div>`
            }
            <div class="field"><label for="email">邮箱</label><input id="email" name="email" type="email" autocomplete="email" required /></div>
            <div class="field">
              <label for="password">密码</label>
              <input id="password" name="password" type="password" autocomplete="${isLogin ? "current-password" : "new-password"}" required minlength="${isLogin ? 1 : 8}" />
              ${isLogin ? "" : `<span class="field-note">至少 8 位。</span>`}
            </div>
            <p class="form-error" id="auth-error">${escapeHtml(errorMessage)}</p>
            <button class="btn btn-primary btn-block" type="submit">${isLogin ? "登录" : "创建账号"}</button>
          </form>
          <div class="demo-strip">
            <p>本地原型已准备学生演示账号，可直接查看四个主模块：</p>
            <div class="demo-buttons">
              <button class="btn btn-small" type="button" data-action="demo-login" data-demo="student">进入学生学习端</button>
            </div>
          </div>
        </div>
      </section>
    </div>
  `;
}

async function loadSystem() {
  state.system = await api("/api/system/status");
}

function navItems() {
  const items = [
    ["overview", "学习总览"],
    ["coach", "学习教练"],
    ["review", "学习复盘"],
    ["vocabulary", "单词本"],
    ["synonyms", "同义替换本"],
    ["settings", "设置与隐私"],
  ];
  return items;
}

function renderShell() {
  const active = state.route[0];
  const nav = navItems()
    .map(
      ([key, label]) =>
        `<a class="nav-link ${active === key ? "active" : ""}" href="#/${key}">${label}</a>`,
    )
    .join("");
  const userMeta = LOCAL_MODE
    ? "<span>记录保存在当前浏览器</span>"
    : `<span>${escapeHtml(state.user.email)}</span>`;
  app.innerHTML = `
    <div class="app-shell">
      <aside class="sidebar">
        <div class="brand-lockup">
          <div class="brand-mark">RC</div>
          <div>阅读教练<small>IELTS Reading Coach</small></div>
        </div>
        <nav class="side-nav" aria-label="主导航">${nav}</nav>
        <div class="sidebar-footer">
          <div class="sidebar-user">
            <div class="avatar">${escapeHtml(initials(state.user.displayName))}</div>
            <div><strong>${escapeHtml(state.user.displayName)}</strong>${userMeta}</div>
          </div>
          ${LOCAL_MODE ? "" : `<button class="side-logout" data-action="logout">退出登录</button>`}
        </div>
      </aside>
      <main class="main-area"><div id="view"></div></main>
    </div>
  `;
}

function pageHeading(eyebrow, title, description, actions = "") {
  return `
    <header class="page-heading">
      <div>
        <p class="eyebrow">${escapeHtml(eyebrow)}</p>
        <h1>${escapeHtml(title)}</h1>
        <p>${escapeHtml(description)}</p>
      </div>
      ${actions ? `<div class="page-heading-actions">${actions}</div>` : ""}
    </header>
  `;
}

function renderOnboarding(errorMessage = "") {
  stopPracticeTimer();
  const today = new Date().toISOString().slice(0, 10);
  app.innerHTML = `
    <div class="onboarding-shell">
      <header class="onboarding-header">
        <div class="brand-lockup">
          <div class="brand-mark">RC</div>
          <div>阅读教练<small>IELTS Reading Coach</small></div>
        </div>
        <button class="side-logout" data-action="logout">退出登录</button>
      </header>
      <main class="onboarding-main">
        <section class="onboarding-intro">
          <p class="eyebrow">Profile Setup</p>
          <h1>${escapeHtml(state.user.displayName)}，先确认你的备考目标</h1>
          <p>这两项信息会成为你的个人学习背景：学习总览据此显示目标，学习教练据此理解剩余备考时间。之后你仍可以在对话中告诉教练情况发生变化。</p>
          <div class="onboarding-steps" aria-label="建档步骤">
            <span class="active">1 · 备考目标</span>
            <span>2 · 开始学习</span>
          </div>
        </section>
        <section class="onboarding-form-panel">
          <div class="onboarding-progress"><span>账号已建立</span><strong>还差一步</strong></div>
          <h2>目标分数与考试日期</h2>
          <form data-form="onboarding">
            <div class="field">
              <label for="onboardingTarget">目标考试分数</label>
              <input id="onboardingTarget" name="targetScore" type="number" min="4" max="9" step="0.5" value="7" required />
              <span class="field-note">雅思阅读单项目标，填写 4 至 9 分。</span>
            </div>
            <div class="field">
              <label for="onboardingExamDate">计划考试日期</label>
              <input id="onboardingExamDate" name="examDate" type="date" min="${today}" required />
              <span class="field-note">先填目前计划参加的考试；如果日期改变，直接告诉学习教练。</span>
            </div>
            <p class="form-error" id="onboarding-error">${escapeHtml(errorMessage)}</p>
            <button class="btn btn-primary btn-block" type="submit">完成建档，进入学习总览</button>
          </form>
          <p class="onboarding-privacy">这些信息只用于生成你的个人学习背景，不会进入其他学生的题库。</p>
        </section>
      </main>
    </div>
  `;
}

function taskDueLabel(task) {
  if (task.status === "completed") return "已完成";
  const today = new Date().toISOString().slice(0, 10);
  if (task.due_date < today) return "已逾期";
  if (task.due_date === today) return "今天";
  return formatDate(task.due_date);
}

function taskRows(tasks) {
  if (!tasks.length) return `<div class="empty-state"><strong>还没有训练任务</strong>完成一次练习后，系统会根据错因安排下一步。</div>`;
  return `<div class="task-list">${tasks
    .map(
      (task) => `
        <div class="task-row ${task.status === "completed" ? "completed" : ""}">
          <input class="task-check" type="checkbox" aria-label="完成任务：${escapeHtml(studentTaskTitle(task.title))}" data-action="toggle-task" data-task-id="${task.id}" data-status="${task.status}" ${task.status === "completed" ? "checked" : ""} />
          <div>
            <h3>${escapeHtml(studentTaskTitle(task.title))}</h3>
            <p>${escapeHtml(task.description)}</p>
          </div>
          <span class="due-label">${escapeHtml(taskDueLabel(task))}</span>
        </div>`,
    )
    .join("")}</div>`;
}

async function renderDashboard() {
  const data = await api("/api/learning-overview");
  const profile = data.profile;
  const maxIssue = Math.max(1, ...data.issueCounts.map((item) => item.count));
  const issues = data.issueCounts.length
    ? `<div class="weak-list">${data.issueCounts
        .map(
          (item) => `
            <div class="weak-row">
              <span class="weak-label">${escapeHtml(item.label)}</span><span class="weak-count">${item.count} 道</span>
              <progress class="bar-progress" max="${maxIssue}" value="${item.count}"></progress>
            </div>`,
        )
        .join("")}</div>`
    : `<div class="empty-state"><strong>还没有形成复盘画像</strong>导入一道错题，教练会通过对话逐步确认问题。</div>`;
  const recentCases = data.recentCases.length
    ? `<div class="review-list">${data.recentCases
        .map(
          (item) => `
            <a class="review-row" href="#/review/${item.id}">
              <div><h3>${escapeHtml(item.title)}</h3><p>${formatDate(item.updatedAt, { hour: "2-digit", minute: "2-digit" })}</p></div>
              <span class="result-tag">${escapeHtml(item.issueLabel || "正在澄清")}</span>
            </a>`,
        )
        .join("")}</div>`
    : `<div class="empty-state"><strong>还没有复盘记录</strong><a class="text-link" href="#/review">导入第一道错题</a></div>`;
  const actions = data.coach?.plan?.tasks?.length
    ? data.coach.plan.tasks
        .slice(0, 4)
        .map(
          (task) => `
            <div class="plain-row"><span class="status-dot correct">✓</span><div><h3>${escapeHtml(studentTaskTitle(task.title))}</h3><p>${escapeHtml(task.description)}</p></div></div>`,
        )
        .join("")
    : `<div class="empty-state"><strong>还没有下一步安排</strong><a class="text-link" href="#/coach">和教练从现在的真实情况聊起</a></div>`;
  setView(`
    <div class="page">
      ${pageHeading(
        "Learning Overview",
        `${state.user.displayName}的学习总览`,
        `${profile.targetScore != null ? `目标 ${profile.targetScore} 分` : "目标待确认"} · ${profile.examDate ? `${formatDate(profile.examDate, { year: "numeric" })} 考试` : "考试时间待确认"}`,
        `<a class="btn btn-primary" href="#/review">导入一道错题复盘</a>`,
      )}
      <section class="stats-strip" aria-label="复盘成果">
        <div class="stat-block"><span class="stat-label">已复盘题目</span><strong class="stat-value">${data.stats.reviewCount}</strong><span class="stat-note">其中 ${data.stats.analyzedCount} 道形成问题假设</span></div>
        <div class="stat-block"><span class="stat-label">识别的问题类型</span><strong class="stat-value">${data.stats.issueTypeCount}</strong><span class="stat-note">来自真实对话，不凭错答直接贴标签</span></div>
        <div class="stat-block"><span class="stat-label">单词本</span><strong class="stat-value">${data.stats.vocabularyCount}</strong><span class="stat-note">从错题中确认的生词与答案表达</span></div>
        <div class="stat-block"><span class="stat-label">同义替换本</span><strong class="stat-value">${data.stats.synonymCount}</strong><span class="stat-note">题干与原文之间的改写积累</span></div>
      </section>
      <div class="dashboard-grid">
        <section class="section">
          <div class="section-head"><h2>最近复盘</h2><a href="#/review">查看全部</a></div>
          ${recentCases}
        </section>
        <section class="section dashboard-issues" data-section="recurring-issues">
          <div class="section-head"><h2>反复出现的问题</h2></div>
          ${issues}
        </section>
        <section class="section dashboard-actions" data-section="next-actions">
          <div class="section-head"><h2>下一步行动</h2><a href="#/coach">回到教练</a></div>
          <div class="task-list">${actions}</div>
        </section>
        <section class="section dashboard-evidence" data-section="evidence-sources">
          <div class="section-head"><h2>证据来源</h2></div>
          <div class="task-list">
            <div class="plain-row"><span class="status-dot correct">${data.stats.historyCount}</span><div><h3>历史错题记录</h3><p>来自你实际使用的真题材料，只用于个人分析。</p></div></div>
            <div class="plain-row"><span class="status-dot correct">${data.stats.reviewCount}</span><div><h3>主动复盘记录</h3><p>通过对话确认做题过程、问题假设和下一步。</p></div></div>
            <div class="plain-row"><span class="status-dot correct">${data.stats.vocabularyCount + data.stats.synonymCount}</span><div><h3>个人语言积累</h3><p>从真实错误中沉淀单词和同义替换。</p></div></div>
          </div>
        </section>
      </div>
    </div>
  `);
}

function notebookItemsHtml(entries, kind) {
  const items = entries.filter((item) => item.kind === kind);
  if (!items.length) return `<div class="empty-state compact"><strong>这里还是空的</strong>${kind === "vocabulary" ? "复盘时确认的生词会记在这里。" : "题干与原文的同义改写会记在这里。"}</div>`;
  return `<div class="notebook-list">${items
    .map((item) => {
      if (kind !== "synonym") {
        return `
          <div class="notebook-entry">
            <strong>${escapeHtml(item.term)}</strong>
            <p>${escapeHtml(item.note || "")}</p>
            <button class="text-button" data-action="delete-notebook" data-entry-id="${item.id}" aria-label="删除${escapeHtml(item.term)}">删除</button>
          </div>`;
      }
      const pair = synonymParts(item.note);
      const pairHtml = pair.counterpart
        ? `<div class="synonym-pair">
            <strong>${escapeHtml(item.term)}</strong>
            <span class="synonym-separator">——</span>
            <strong>${escapeHtml(pair.counterpart)}</strong>
          </div>`
        : `<strong>${escapeHtml(item.term)}</strong>`;
      return `
        <div class="notebook-entry synonym-entry">
          ${pairHtml}
          ${pair.reminder ? `<p>${escapeHtml(pair.reminder)}</p>` : ""}
          <button class="text-button" data-action="delete-notebook" data-entry-id="${item.id}" aria-label="删除${escapeHtml(item.term)}">删除</button>
        </div>`;
    })
    .join("")}</div>`;
}

async function renderNotebookPage(kind) {
  const data = await api("/api/notebooks");
  const isVocabulary = kind === "vocabulary";
  const entries = data.entries.filter((item) => item.kind === kind);
  const title = isVocabulary ? "单词本" : "同义替换本";
  const description = isVocabulary
    ? "只收录复盘里真正影响理解的生词、答案表达和关键搭配，不把每个不认识的词都变成负担。"
    : "保存题干与原文之间承担相同信息的改写表达，复习时连同证据句一起回忆。";
  setView(`
    <div class="page">
      ${pageHeading(
        isVocabulary ? "Vocabulary" : "Paraphrase Archive",
        title,
        description,
      )}
      <div class="notebook-page-layout">
        <section class="notebook-create-panel">
          <p class="eyebrow">Add Entry</p>
          <h2>${isVocabulary ? "记录一个值得掌握的单词" : "记录一组同义改写"}</h2>
          <form data-form="notebook-page-add" data-kind="${kind}">
            <div class="field">
              <label for="notebookPageTerm">${isVocabulary ? "单词或关键表达" : "左侧表达"}</label>
              <input id="notebookPageTerm" name="term" required maxlength="160" placeholder="${isVocabulary ? "例如：resemble" : "输入第一个表达"}" />
            </div>
            <div class="field">
              <label for="notebookPageNote">${isVocabulary ? "词义、原句或提醒" : "右侧对应表达（可另附提醒）"}</label>
              <textarea id="notebookPageNote" name="note" rows="5" maxlength="1200" placeholder="${isVocabulary ? "结合当时的原文证据记，不只抄中文释义。" : "输入同义或原文对应表达"}"></textarea>
            </div>
            <button class="btn btn-primary" type="submit">加入${title}</button>
          </form>
        </section>
        <section class="notebook-page-list">
          <div class="section-head"><h2>已积累的内容</h2><span>${entries.length} 条</span></div>
          ${notebookItemsHtml(data.entries, kind)}
        </section>
      </div>
    </div>
  `);
}

async function renderReviewLibrary() {
  const data = await api("/api/review-cases");
  const cases = data.cases.length
    ? `<div class="review-list">${data.cases
        .map(
          (item) => `
            <a class="review-row" href="#/review/${item.id}">
              <div><h3>${escapeHtml(item.title)}</h3><p>${formatDate(item.updatedAt, { hour: "2-digit", minute: "2-digit" })} · ${item.messageCount} 条对话</p></div>
              <span class="result-tag">${escapeHtml(item.issueLabel || "正在澄清")}</span>
            </a>`,
        )
        .join("")}</div>`
    : `<div class="empty-state"><strong>还没有复盘</strong>导入一道你实际做错的题，教练会先问当时的做题过程。</div>`;
  setView(`
    <div class="page">
      ${pageHeading(
        "Reading Review",
        "学习复盘",
        "从一道真实错题出发，通过对话确认问题，不把错误答案直接归成粗心。",
      )}
      <div class="review-library-grid">
        <section class="review-source-panel">
          <p class="eyebrow">New Review</p>
          <h2>导入一道错题</h2>
          <form data-form="review-create">
            <div class="field-row">
              <div class="field"><label for="reviewTitle">便于识别的标题</label><input id="reviewTitle" name="title" placeholder="例如：C13T2P1 选择题 Q3" /></div>
              <div class="field"><label for="reviewType">题型</label><select id="reviewType" name="questionType">
                <option value="" selected>自动识别题型（推荐）</option>
                <option value="tfng">TRUE / FALSE / NOT GIVEN</option>
                <option value="ynng">YES / NO / NOT GIVEN</option>
                <option value="sentence_completion">句子/摘要/表格填空</option>
                <option value="mcq_single">单项选择题</option>
                <option value="mcq_multiple">多项选择题</option>
                <option value="matching_information">段落信息匹配</option>
                <option value="matching_headings">标题匹配</option>
                <option value="matching_features">人物/特征匹配</option>
                <option value="matching_sentence_endings">句子结尾匹配</option>
                <option value="short_answer">简答题</option>
                <option value="other">其他</option>
              </select></div>
            </div>
            <div class="field"><label for="reviewPassage">原文</label><textarea id="reviewPassage" name="passage" rows="8" required placeholder="粘贴包含证据句的原文或段落"></textarea></div>
            <div class="field"><label for="reviewPrompt">题目与错误选项</label><textarea id="reviewPrompt" name="prompt" rows="5" required placeholder="粘贴题干和选项"></textarea></div>
            <div class="field"><label for="reviewOptions">选项列表（可选，每行一个）</label><textarea id="reviewOptions" name="options" rows="3"></textarea></div>
            <div class="field-row">
              <div class="field"><label for="reviewUser">我的答案</label><input id="reviewUser" name="userAnswer" required /></div>
              <div class="field"><label for="reviewCorrect">正确答案</label><input id="reviewCorrect" name="correctAnswer" required /></div>
            </div>
            <div class="field"><label for="reviewThought">我当时是怎么想的（可选）</label><textarea id="reviewThought" name="initialThought" rows="3" placeholder="例如：找到了一个替换词就选了，没有看完限定。"></textarea></div>
            <p class="form-error" id="review-create-error"></p>
            <button class="btn btn-primary" type="submit">开始复盘</button>
          </form>
        </section>
        <div class="review-library-side">
          <section>
            <div class="section-head"><h2>最近复盘</h2><span>${data.cases.length} 道</span></div>
            ${cases}
          </section>
        </div>
      </div>
    </div>
  `);
}

async function renderReviewCase(caseId) {
  const data = await api(`/api/review-cases/${caseId}`);
  const item = data.reviewCase;
  const suggestions = [...item.messages]
    .reverse()
    .flatMap((message) =>
      (message.metadata?.suggestions || []).map((suggestion) => ({ ...suggestion, messageId: message.id })),
    )
    .filter(
      (suggestion, index, all) =>
        all.findIndex((other) => other.kind === suggestion.kind && other.term === suggestion.term) === index,
    );
  const messages = item.messages
    .map(
      (message) => `
        <article class="chat-message ${message.role}">
          <span class="chat-role">${message.role === "assistant" ? "阅读教练" : "你"}</span>
          <p>${escapeHtml(message.content)}</p>
          ${
            message.metadata?.selfCheck
              ? `<div class="self-check"><strong>下一次自查</strong><p>${escapeHtml(message.metadata.selfCheck)}</p></div>`
              : ""
          }
        </article>`,
    )
    .join("");
  const suggestionHtml = suggestions.length
    ? `<section class="notebook-suggestions"><h3>从这次复盘沉淀</h3>${suggestions
        .map(
          (suggestion) => `
            <button class="suggestion-card" data-action="save-suggestion" data-kind="${escapeHtml(suggestion.kind)}" data-term="${escapeHtml(suggestion.term)}" data-note="${escapeHtml(suggestion.note)}" data-case-id="${item.id}">
              <span>${suggestion.kind === "vocabulary" ? "单词本" : "同义替换本"}</span>
              <strong>${escapeHtml(suggestion.term)}</strong>
              <p>${escapeHtml(suggestion.note)}</p>
            </button>`,
        )
        .join("")}</section>`
    : "";
  setView(`
    <div class="page">
      ${pageHeading(
        "Review Conversation",
        item.title,
        `${item.state?.typeLabel || item.typeLabel || "阅读题"} · ${item.issueLabel || "正在通过对话确认问题"}`,
        `<a class="btn" href="#/review">返回复盘列表</a>`,
      )}
      <div class="review-case-layout">
        <aside class="review-source-pane">
          <div class="answer-compare">
            <div class="answer-box wrong-answer"><strong>我的答案</strong><br>${escapeHtml(item.userAnswer)}</div>
            <div class="answer-box correct-answer"><strong>正确答案</strong><br>${escapeHtml(item.correctAnswer)}</div>
          </div>
          <div class="review-prompt-block"><h2>题目</h2><p>${escapeHtml(item.prompt)}</p></div>
          ${item.options.length ? `<ol class="review-options">${item.options.map((option) => `<li>${escapeHtml(option)}</li>`).join("")}</ol>` : ""}
          <details class="review-passage"><summary>查看原文</summary><p>${escapeHtml(item.passage)}</p></details>
          ${item.initialThought ? `<div class="saved-reflection"><strong>我当时的想法</strong><p>${escapeHtml(item.initialThought)}</p></div>` : ""}
        </aside>
        <section class="review-conversation">
          <div class="chat-thread">${messages}</div>
          ${suggestionHtml}
          <form class="chat-form" data-form="review-message" data-case-id="${item.id}">
            <label for="reviewMessage"><strong>补充你当时的真实过程或下一步</strong></label>
            <textarea id="reviewMessage" name="message" rows="4" required placeholder="例如：我定位到了，但这个动词替换没看出来。"></textarea>
            <p class="form-error" id="review-message-error"></p>
            <button class="btn btn-primary" type="submit">继续对话</button>
          </form>
          <details class="manual-notebook">
            <summary>直接写入单词本或同义替换本</summary>
            <form data-form="notebook-add" data-case-id="${item.id}">
              <div class="field-row">
                <div class="field"><label for="notebookKind">本子</label><select id="notebookKind" name="kind"><option value="vocabulary">单词本</option><option value="synonym">同义替换本</option></select></div>
                <div class="field"><label for="notebookTerm">单词或原文表达</label><input id="notebookTerm" name="term" required /></div>
              </div>
              <div class="field"><label for="notebookNote">词义、对应表达或提醒</label><textarea id="notebookNote" name="note" rows="2"></textarea></div>
              <button class="btn btn-small" type="submit">写入本子</button>
            </form>
          </details>
        </section>
      </div>
    </div>
  `);
}

function coachPlanHtml(plan) {
  const legacyNotice =
    Number(plan.planVersion || 1) < 2
      ? `<div class="coach-legacy-note"><strong>这是上一版计划</strong><p>点击右上角“情况有变化，重新评估”，会按每天 30 分钟词汇和碎片复习的新规则重新生成。</p></div>`
      : "";
  const taskTypeLabels = {
    vocabulary: "词汇",
    fragment_review: "碎片",
    method: "方法",
    diagnostic: "基线",
    targeted_drill: "做题",
    retest: "复测",
    review: "复盘",
  };
  const week = (plan.planWeek || [])
    .map(
      (day) => `
        <article class="coach-day">
          <header class="coach-day-head">
            <div>
              <span class="coach-day-number">${escapeHtml(day.label)}</span>
              <h3>${escapeHtml(day.focus)}</h3>
            </div>
            <span class="coach-day-time">${Number(day.minutes) || 0} 分钟</span>
          </header>
          <div class="coach-day-tasks">
            ${(day.tasks || [])
              .map(
                (task) => `
                  <div class="coach-day-task">
                    <span class="coach-task-kind">${escapeHtml(taskTypeLabels[task.type] || "任务")}</span>
                    <div class="coach-day-task-copy">
                      <h4>${escapeHtml(studentTaskTitle(task.title))}</h4>
                      <p>${escapeHtml(task.description)}</p>
                      ${task.acceptance ? `<p class="coach-acceptance">验收：${escapeHtml(task.acceptance)}</p>` : ""}
                    </div>
                    <span class="coach-task-minutes">${escapeHtml(task.timeLabel || `${Number(task.minutes) || 0} 分钟`)}</span>
                  </div>`,
              )
              .join("")}
          </div>
          <p class="coach-day-review"><strong>当天收口</strong>${escapeHtml(day.review)}</p>
        </article>`,
    )
    .join("");
  const legacyTasks = (plan.tasks || [])
    .map(
      (task, index) => `
        <div class="coach-task">
          <span class="coach-step-number">${index + 1}</span>
          <div><h3>${escapeHtml(studentTaskTitle(task.title))}</h3><p>${escapeHtml(task.description)}</p></div>
        </div>`,
    )
    .join("");
  const options = (plan.priorityOptions || []).length
    ? `<div class="coach-priority-options">
        <span class="coach-priority-options-label">同时看到的候选题型</span>
        ${plan.priorityOptions.map((item) => `<span>${escapeHtml(item)}</span>`).join("")}
      </div>`
    : "";
  const weekMeta = [
    plan.examTimeline ? `考试时间：${plan.examTimeline}` : "",
    plan.weeklyHours ? `每周投入：${plan.weeklyHours} 小时` : "",
    plan.weekMinutes ? `本周安排：${plan.weekMinutes} 分钟` : "",
  ].filter(Boolean);
  return `
    <section class="coach-plan">
      ${legacyNotice}
      <div class="coach-diagnosis">
        <p class="eyebrow">Current Priority</p>
        <h2>本周第一优先级：${escapeHtml(plan.priority)}</h2>
        <p>${escapeHtml(plan.diagnosis)}</p>
      </div>
      <section class="coach-priority-decision">
        <p class="eyebrow">Agreed Priority</p>
        <h2>${escapeHtml(plan.priorityDecisionText || `本周先练${plan.priority}`)}</h2>
        <p>${escapeHtml(plan.priorityReason || plan.diagnosis)}</p>
        ${plan.priorityEvidence ? `<p class="coach-evidence"><strong>判断依据</strong>${escapeHtml(plan.priorityEvidence)}</p>` : ""}
        ${options}
        ${plan.maintenanceLabel ? `<p class="coach-maintenance">主线是${escapeHtml(plan.priority)}；${escapeHtml(plan.maintenanceLabel)}只在轻量日少量轮换，不抢主线时间。</p>` : ""}
      </section>
      ${
        plan.planWeek?.length
          ? `<section class="coach-week-panel">
              <div class="section-head">
                <div><p class="eyebrow">Seven-day Plan</p><h2>未来七天怎么学</h2></div>
                ${weekMeta.length ? `<div class="coach-week-meta">${weekMeta.map((item) => `<span>${escapeHtml(item)}</span>`).join("")}</div>` : ""}
              </div>
              <p class="coach-week-overview">${escapeHtml(plan.weeklyOverview || "")}</p>
              <div class="coach-week">${week}</div>
            </section>`
          : `<section class="coach-panel"><p class="eyebrow">Next Actions</p><h2>这一轮要完成的事</h2><div class="coach-task-list">${legacyTasks}</div></section>`
      }
      <div class="coach-grid">
        <section class="coach-panel">
          <p class="eyebrow">Method</p>
          <h2>${escapeHtml(plan.priority)}的做题方法</h2>
          <p class="coach-focus">${escapeHtml(plan.method.focus)}</p>
          <ol class="method-steps">${plan.method.steps.map((step) => `<li>${escapeHtml(step)}</li>`).join("")}</ol>
          <div class="self-check"><strong>完成前自查</strong><p>${escapeHtml(plan.method.check)}</p></div>
        </section>
      </div>
      ${plan.successCriteria ? `<section class="coach-success"><strong>七天后怎样判断计划有效</strong><p>${escapeHtml(plan.successCriteria)}</p></section>` : ""}
    </section>
  `;
}

async function renderCoach() {
  const data = await api("/api/coach");
  if (!data.hasSession) {
    setView(`
      <div class="page">
        ${pageHeading(
          "Guided Coaching",
          "学习教练",
          "不用先给自己选一个阶段标签。按真实经历说你现在的情况，教练会从中判断阶段和优先级。",
        )}
        <section class="coach-entry">
          <div>
            <p class="eyebrow">Start With Evidence</p>
            <h2>先说真实情况，再一起形成计划</h2>
            <p>你可以一次说很多：为什么开始学、之前考过没有、下次什么时候考、最近卡在哪里。教练会补问缺失的信息，不会要求你用固定阶段名称回答。</p>
            ${
              data.history.total
                ? `<p class="history-signal">已读取 ${data.history.total} 条历史错题，主要涉及：${Object.entries(data.history.byType)
                    .map(([type, count]) => `${escapeHtml(type)} ${count} 条`)
                    .join("、")}</p>`
                : ""
            }
          </div>
          <button class="btn btn-primary" data-action="coach-start">开始这一轮教练对话</button>
        </section>
      </div>
    `);
    return;
  }
  const session = data.session;
  if (session.plan) {
    setView(`
      <div class="page">
        ${pageHeading(
          "Personal Learning Map",
          "你的阅读学习地图",
          `${session.state.stage || "待确认阶段"} · 目标 ${session.state.targetScore ?? "未设置"} 分 · 每周 ${session.state.weeklyHours ?? "待确认"} 小时`,
          `<button class="btn" data-action="coach-start">情况有变化，重新评估</button>`,
        )}
        ${coachPlanHtml(session.plan)}
      </div>
    `);
    return;
  }
  const prompt = state.coachPrompt || data.reply;
  const understood = [
    session.state.stage ? `当前判断：${session.state.stage}` : "",
    session.state.currentScore ? `当前约 ${session.state.currentScore} 分` : "",
    session.state.targetScore ? `目标 ${session.state.targetScore} 分` : "",
    session.state.examLabel || session.state.timeline || session.state.examText
      ? `时间：${session.state.examLabel || session.state.timeline || session.state.examText}`
      : "",
  ].filter(Boolean);
  setView(`
    <div class="page">
      ${pageHeading(
        "Guided Coaching",
        "先了解你，再给建议",
        understood.length ? understood.join(" · ") : "按自然表达描述你的情况",
      )}
      <section class="coach-dialogue">
        ${understood.length ? `<div class="understood-strip">${understood.map((item) => `<span>${escapeHtml(item)}</span>`).join("")}</div>` : ""}
        <div class="coach-question">
          <span class="coach-step-number">问</span>
          <p>${escapeHtml(prompt || "请告诉我你目前的真实情况。")}</p>
        </div>
        <form data-form="coach-message" data-session-id="${session.id}">
          <label class="sr-only" for="coachMessage">回答教练的问题</label>
          <textarea id="coachMessage" name="message" rows="5" required placeholder="写下你现在的真实情况"></textarea>
          <p class="form-error" id="coach-error"></p>
          <button class="btn btn-primary" type="submit">继续</button>
        </form>
        ${
          data.history.total
            ? `<p class="source-line">教练同时参考了你的 ${data.history.total} 条历史记录；自评只用于补充，不替代答题证据。</p>`
            : `<p class="source-line">目前没有历史作答。分数不确定时，计划会先安排一次基线诊断。</p>`
        }
      </section>
    </div>
  `);
}

async function renderHistory() {
  const data = await api("/api/history");
  const typeRows = Object.entries(data.profile.byType)
    .sort((a, b) => b[1] - a[1])
    .map(
      ([type, count]) =>
        `<div class="history-stat-row"><span>${escapeHtml(type)}</span><strong>${count}</strong><span>条错题记录</span></div>`,
    )
    .join("");
  const flagLabels = {
    no_passage_excerpt: "只有答案句，没有完整文章",
    missing_correct_answer: "缺少正确答案",
    missing_prompt: "缺少题干",
    embedded_option_marker_conflict: "题干中的对错标记与答案列不一致",
  };
  const quality = Object.entries(data.qualityCounts)
    .map(([flag, count]) => `<span class="quality-flag">${escapeHtml(flagLabels[flag] || flag)} · ${count}</span>`)
    .join("");
  const rows = data.records
    .slice(0, 60)
    .map(
      (record) => `
        <tr>
          <td>${escapeHtml(record.occurredOn || "日期未定")}</td>
          <td>${escapeHtml(record.sourceType)}</td>
          <td>${escapeHtml(record.rawType)}</td>
          <td class="history-prompt">${escapeHtml(record.prompt)}</td>
          <td>${escapeHtml(record.userAnswer)}</td>
          <td>${escapeHtml(record.correctAnswer)}</td>
          <td>${record.qualityFlags.length ? `${record.qualityFlags.length} 项清洗标记` : "可用"}</td>
        </tr>`,
    )
    .join("");
  setView(`
    <div class="page">
      ${pageHeading(
        "Evidence Archive",
        "历史答题记录",
        "把来自不同网站的错题答案统一成可追责的证据；清洗标记保留在记录上，不悄悄改掉冲突。",
      )}
      <section class="stats-strip">
        <div class="stat-block"><span class="stat-label">记录总数</span><strong class="stat-value">${data.total}</strong><span class="stat-note">自动去重后的记录</span></div>
        <div class="stat-block"><span class="stat-label">来源数</span><strong class="stat-value">${Object.keys(data.sourceCounts).length}</strong><span class="stat-note">${Object.entries(data.sourceCounts).map(([key, count]) => `${escapeHtml(key)} ${count}`).join(" · ") || "尚无记录"}</span></div>
        <div class="stat-block"><span class="stat-label">最主要题型</span><strong class="stat-value stat-value-text">${escapeHtml(data.profile.topType || "待诊断")}</strong><span class="stat-note">仅按现有记录统计</span></div>
        <div class="stat-block"><span class="stat-label">主要问题线索</span><strong class="stat-value stat-value-text">${escapeHtml(data.profile.topError || "暂无")}</strong><span class="stat-note">不等于整体正确率</span></div>
      </section>
      <div class="history-layout">
        <section>
          <h2>题型分布</h2>
          <div class="history-stats">${typeRows || `<div class="empty-state">还没有历史记录。</div>`}</div>
          ${quality ? `<div class="quality-flags"><strong>数据质量提醒</strong><div>${quality}</div></div>` : ""}
        </section>
        <section class="history-import">
          <h2>导入网站记录</h2>
          <form data-form="history-import">
            <div class="field"><label for="historySource">来源</label><input id="historySource" name="sourceType" value="idictation" required /></div>
            <div class="field"><label for="historyJson">记录 JSON 或记录数组</label><textarea id="historyJson" name="recordsJson" rows="8" placeholder='[{"occurredOn":"2026-12-20","prompt":"...","questionType":"填空题","userAnswer":"...","correctAnswer":"...","isCorrect":false}]' required></textarea></div>
            <p class="form-error" id="history-error"></p>
            <button class="btn btn-primary" type="submit">清洗并导入</button>
          </form>
        </section>
      </div>
      <section class="history-table-section">
        <h2>最近记录</h2>
        ${
          rows
            ? `<div class="table-wrap"><table class="history-table"><thead><tr><th>日期</th><th>来源</th><th>题型</th><th>题目</th><th>我的答案</th><th>正确答案</th><th>质量</th></tr></thead><tbody>${rows}</tbody></table></div>`
            : `<div class="empty-state"><strong>还没有可用的历史记录</strong>导入后，教练才会根据真实错题调整优先级。</div>`
        }
      </section>
    </div>
  `);
}

async function renderPracticeLibrary() {
  const data = await api("/api/practice-sets");
  setView(`
    <div class="page">
      ${pageHeading("Practice Studio", "训练与诊断", "选择一组材料，完成作答后查看逐题证据、错因和下一步训练。")}
      <section class="practice-grid">
        ${data.sets
          .map(
            (set, index) => `
            <article class="practice-card">
              <div class="meta"><span>组卷 ${String(index + 1).padStart(2, "0")}</span><span>${set.question_count} 题</span></div>
              <h2>${escapeHtml(set.title)}</h2>
              <p>${escapeHtml(set.description)}</p>
              <button class="btn btn-dark" data-action="start-practice" data-set-id="${set.id}">进入练习</button>
            </article>`,
          )
          .join("")}
      </section>
    </div>
  `);
}

function importExample() {
  const passage =
    "The River School garden was planted beside a concrete courtyard. The garden reduced the measured temperature by 4 degrees Celsius on hot afternoons. It also collected rainwater in two tanks, but it did not install solar panels. Pupils use the tanks to water the vegetables each morning.";
  return {
    title: "The River School Garden",
    source: "原创学习示例",
    licenseNote: "原创文本，允许用于本地产品测试。",
    passage,
    groups: [
      {
        title: "句子填空",
        subtype: "sentence_completion",
        instructions:
          "Complete the sentence. Choose NO MORE THAN ONE WORD from the passage.",
        questions: [
          {
            prompt: "The garden reduced the temperature by 4 ______ Celsius.",
            answer: "degrees",
            maxWords: 1,
            evidenceLocation: "第 2 句",
            evidenceQuote:
              "The garden reduced the measured temperature by 4 degrees Celsius on hot afternoons.",
            ruleText: "4 与 Celsius 之间需要单位名词 degrees。",
            explanation: "题干改变了动词形式，但数字、单位与原文关系一致。",
          },
        ],
      },
      {
        title: "TRUE / FALSE / NOT GIVEN",
        subtype: "tfng",
        instructions: "Do the following statements agree with the passage?",
        options: [
          { value: "TRUE", label: "TRUE" },
          { value: "FALSE", label: "FALSE" },
          { value: "NOT GIVEN", label: "NOT GIVEN" },
        ],
        questions: [
          {
            prompt: "The garden installed solar panels.",
            answer: "FALSE",
            evidenceLocation: "第 3 句",
            evidenceQuote:
              "It also collected rainwater in two tanks, but it did not install solar panels.",
            ruleText: "原文明确说 did not install solar panels，与题干直接矛盾。",
            explanation: "but 后的直接否定构成 FALSE 证据，不需要推断。",
          },
        ],
      },
    ],
  };
}

async function renderImportMaterial() {
  const example = importExample();
  setView(`
    <div class="page">
      ${pageHeading("Material Import", "导入材料与题目", "第一版支持粘贴文章与结构化题目；导入后只对当前账号可见，并立即进入判分、诊断和复练流程。")}
      <div class="import-layout">
        <form data-form="import-material">
          <p class="form-error" id="import-error"></p>
          <div class="field-row">
            <div class="field"><label for="importTitle">材料标题</label><input id="importTitle" name="title" required minlength="3" maxlength="180" placeholder="例如：Cambridge 阅读练习 1" /></div>
            <div class="field"><label for="importSource">资料来源</label><input id="importSource" name="source" required placeholder="例如：本人购买的学习资料" /></div>
          </div>
          <div class="field"><label for="importLicense">授权或使用说明</label><input id="importLicense" name="licenseNote" required placeholder="例如：仅本人学习使用，不上传公开题库" /></div>
          <div class="field">
            <label for="importPassage">文章正文</label>
            <textarea id="importPassage" name="passage" class="json-editor passage-editor" required placeholder="粘贴有权使用的文章正文。证据原句必须与正文完全一致。"></textarea>
          </div>
          <div class="field">
            <label for="importGroups">题组与题目数据</label>
            <textarea id="importGroups" name="groupsJson" class="json-editor" required placeholder="粘贴题组 JSON。可先点击“填入完整示例”。"></textarea>
            <span class="field-note">支持全部题型。答案、选项与证据句需通过校验；证据句必须真实出现在正文中。</span>
          </div>
          <div class="page-heading-actions">
            <button class="btn" type="button" data-action="fill-import-example">填入完整示例</button>
            <button class="btn btn-primary" type="submit">校验并导入</button>
          </div>
        </form>
        <aside class="import-notes">
          <h2>导入前检查</h2>
          <p>只导入你有权使用的材料。产品不会把私有材料公开给其他学生。</p>
          <h2>题目最少需要</h2>
          <p>题干、标准答案、原文证据句、证据位置、判断规则和解析。带选项的题型还需要选项池。</p>
          <h2>为什么这样严格</h2>
          <p>如果证据句不在正文中，AI 教练就无法可靠解释答案。系统会在保存前直接拒绝这类数据。</p>
        </aside>
      </div>
    </div>
  `);
}

function passageHtml(passage) {
  const paragraphs = [
    ...String(passage || "").matchAll(/\[([A-Z])\]\s*([\s\S]*?)(?=\n\[[A-Z]\]|$)/g),
  ].map((match) => ({ label: match[1], text: match[2].trim() }));
  if (!paragraphs.length) {
    return `<div class="passage"><p>${escapeHtml(passage)}</p></div>`;
  }
  return `<div class="passage">${paragraphs
    .map(
      (paragraph) =>
        `<div class="passage-paragraph"><span class="passage-label">${escapeHtml(paragraph.label)}</span><div>${escapeHtml(paragraph.text)}</div></div>`,
    )
    .join("")}</div>`;
}

function optionInput(question, option, index) {
  const isMultiple = question.subtype === "mcq_multiple";
  return `
    <label class="option">
      <input type="${isMultiple ? "checkbox" : "radio"}" name="q-${question.id}" value="${escapeHtml(option.value)}" data-answer-input data-question-id="${question.id}" ${isMultiple ? "" : `required`} />
      <span>${escapeHtml(option.label || option.value)}</span>
    </label>
  `;
}

function questionHtml(question, index) {
  const options = question.options || [];
  const isText = options.length === 0;
  const isMultiple = question.subtype === "mcq_multiple";
  const answerControl = isText
    ? `<input class="answer-input" type="text" autocomplete="off" data-answer-input data-question-id="${question.id}" aria-label="第 ${index + 1} 题答案" />`
    : `<div class="option-list" role="${isMultiple ? "group" : "radiogroup"}">${options.map((option) => optionInput(question, option, index)).join("")}</div>`;
  return `
    <article class="question-block" data-question-block="${question.id}">
      <div class="question-title">
        <span class="question-number">${index + 1}</span>
        <div>
          <p class="question-prompt">${escapeHtml(question.prompt)}</p>
          ${question.maxWords ? `<span class="question-limit">最多 ${question.maxWords} 个词</span>` : ""}
        </div>
      </div>
      ${answerControl}
    </article>
  `;
}

function practiceQuestionsHtml(questions) {
  const groups = new Map();
  questions.forEach((question, index) => {
    const key = question.groupId || `${question.groupTitle}-${index}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push({ question, index });
  });
  return [...groups.values()]
    .map(
      (items) => `
        <section class="question-group">
          <header class="question-group-head">
            <h2>${escapeHtml(items[0].question.groupTitle || items[0].question.typeLabel)}</h2>
            <p>${escapeHtml(items[0].question.instructions || "")}</p>
          </header>
          ${items.map((item) => questionHtml(item.question, item.index)).join("")}
        </section>`,
    )
    .join("");
}

function answeredCount() {
  if (!state.practice) return 0;
  return Object.values(state.practice.answers).filter((value) =>
    Array.isArray(value) ? value.length > 0 : Boolean(String(value || "").trim()),
  ).length;
}

function updatePracticeProgress() {
  const progress = document.querySelector("#practice-progress");
  if (progress && state.practice) {
    progress.textContent = `已作答 ${answeredCount()} / ${state.practice.data.questions.length}`;
  }
}

function startPracticeTimer() {
  stopPracticeTimer();
  const paint = () => {
    const timer = document.querySelector("#practice-timer");
    if (timer && state.practice) {
      const elapsed = Math.floor((Date.now() - state.practice.startedAt) / 1000);
      timer.textContent = `用时 ${formatDuration(elapsed)}`;
    }
  };
  paint();
  state.practiceTimer = window.setInterval(paint, 1000);
}

async function renderPractice(setId) {
  stopPracticeTimer();
  const data = await api(`/api/practice-sets/${setId}`);
  state.practice = {
    data,
    answers: {},
    startedAt: Date.now(),
  };
  const passage = data.material?.passage || "";
  setView(`
    <div class="practice-layout">
      <section class="practice-passage-pane ${window.innerWidth <= 930 ? "collapsed" : ""}" id="passage-pane">
        <div class="practice-pane-top">
          <a class="text-link" href="#/practice">← 返回练习列表</a>
          <button class="btn btn-small btn-ghost" data-action="toggle-passage">收起 / 展开短文</button>
        </div>
        <p class="eyebrow">Reading Passage</p>
        <h1>${escapeHtml(data.material?.title || data.practiceSet.title)}</h1>
        ${passageHtml(passage)}
      </section>
      <section class="practice-question-pane">
        <div class="practice-toolbar">
          <div>
            <span class="toolbar-progress" id="practice-progress">已作答 0 / ${data.questions.length}</span>
            <span class="timer timer-inline" id="practice-timer">用时 00:00</span>
          </div>
          <button class="btn btn-small btn-primary" data-action="submit-practice">交卷并诊断</button>
        </div>
        <p class="eyebrow">Questions</p>
        <h1 class="practice-title">${escapeHtml(data.practiceSet.title)}</h1>
        <p class="practice-description">${escapeHtml(data.practiceSet.description)}</p>
        ${practiceQuestionsHtml(data.questions)}
        <div class="practice-submit">
          <button class="btn" data-action="leave-practice">暂不提交</button>
          <button class="btn btn-primary" data-action="submit-practice">完成并查看诊断</button>
        </div>
      </section>
    </div>
  `);
  startPracticeTimer();
}

function answerDisplay(answer, options) {
  if (Array.isArray(answer)) {
    return answer.map((value) => answerDisplay(value, options)).join("、");
  }
  if (answer === "" || answer == null) return "未作答";
  const option = (options || []).find((item) => String(item.value) === String(answer));
  return option?.label || String(answer);
}

function confidenceText(confidence) {
  return `${Math.round((Number(confidence) || 0) * 100)}%`;
}

async function renderResults(attemptId) {
  const data = await api(`/api/attempts/${attemptId}`);
  const attempt = data.attempt;
  const wrongCount = attempt.totalCount - attempt.correctCount;
  setView(`
    <div class="page">
      ${pageHeading(
        "Diagnosis Report",
        attempt.title,
        "逐题核对答案、原文证据、命题关系和下一步训练。",
        `<a class="btn" href="#/practice">返回训练列表</a><a class="btn btn-primary" href="#/wrong-book">进入错题本</a>`,
      )}
      <section class="result-summary">
        <div>
          <div class="result-score"><strong>${attempt.accuracy}%</strong><span>本次正确率</span></div>
          <p class="result-caption">${attempt.correctCount} 道正确 · ${wrongCount} 道需要复盘</p>
        </div>
        <div class="result-facts">
          <div class="result-fact"><span>完成题数</span><strong>${attempt.totalCount} 题</strong></div>
          <div class="result-fact"><span>本次用时</span><strong>${formatDuration(attempt.timeSpentSec)}</strong></div>
          <div class="result-fact"><span>提交时间</span><strong>${formatDate(attempt.submittedAt, { hour: "2-digit", minute: "2-digit" })}</strong></div>
        </div>
      </section>
      <section class="result-list">
        ${data.results
          .map(
            (result, index) => `
            <details class="result-item" ${result.isCorrect ? "" : "open"}>
              <summary>
                <span class="status-dot ${result.isCorrect ? "correct" : "wrong"}">${result.isCorrect ? "✓" : "×"}</span>
                <div class="result-item-title">
                  <strong>${escapeHtml(result.prompt)}</strong>
                  <span>第 ${index + 1} 题 · ${escapeHtml(result.typeLabel)}</span>
                </div>
                <span class="result-tag">${result.isCorrect ? "答案正确" : escapeHtml(result.diagnosis.errorLabel || "需要复盘")}</span>
              </summary>
              <div class="result-detail">
                <div class="answer-compare">
                  <div class="answer-box ${result.isCorrect ? "correct-answer" : "wrong-answer"}"><strong>你的答案</strong><br />${escapeHtml(answerDisplay(result.userAnswer, result.options))}</div>
                  <div class="answer-box correct-answer"><strong>标准答案</strong><br />${escapeHtml(answerDisplay(result.correctAnswer, result.options))}</div>
                </div>
                <div class="diagnosis-flow">
                  <div class="diagnosis-step">
                    <strong>${result.isCorrect ? "判断依据" : "主错因"}</strong>
                    <p>${escapeHtml(result.diagnosis.summary || result.diagnosis.errorLabel || "答案与标准答案一致。")}</p>
                  </div>
                  <div class="diagnosis-step evidence">
                    <strong>原文证据 ${result.diagnosis.evidence?.location ? `· ${escapeHtml(result.diagnosis.evidence.location)}` : ""}</strong>
                    <p>${escapeHtml(result.diagnosis.evidence?.quote || "当前题目没有可展示的证据原句。")}</p>
                  </div>
                  <div class="diagnosis-step">
                    <strong>命题与证据如何对应</strong>
                    <p>${escapeHtml(result.diagnosis.relation || result.diagnosis.evidence?.relation || "")}</p>
                  </div>
                  <div class="diagnosis-step">
                    <strong>这道题真正考什么</strong>
                    <p>${escapeHtml(result.diagnosis.examFocus || "当前题型的核心是核对题干与原文证据的完整关系。")}</p>
                  </div>
                  <div class="diagnosis-step method">
                    <strong>下次固定用什么方法</strong>
                    <p>${escapeHtml(result.diagnosis.method || "")}</p>
                    ${
                      Array.isArray(result.diagnosis.methodSteps)
                        ? `<ol class="method-steps">${result.diagnosis.methodSteps.map((step) => `<li>${escapeHtml(step)}</li>`).join("")}</ol>`
                        : ""
                    }
                    <div class="self-check"><strong>交卷前自查</strong><p>${escapeHtml(result.diagnosis.selfCheckQuestion || result.diagnosis.nextStep || "")}</p></div>
                    <p>${escapeHtml(result.diagnosis.nextStep || "")}</p>
                    <span class="confidence-badge">规则置信度 ${confidenceText(result.diagnosis.confidence)}</span>
                    ${result.diagnosis.needsReview ? `<span class="badge review">建议人工复核</span>` : ""}
                  </div>
                </div>
                ${
                  result.isCorrect
                    ? ""
                    : `<form class="reflection-form" data-form="response-reflection" data-response-id="${result.responseId}">
                        <label for="reflection-${result.responseId}"><strong>下次遇到同类题，你准备先做哪一步？</strong></label>
                        <textarea id="reflection-${result.responseId}" name="reflection" rows="3" minlength="8" maxlength="1000" required placeholder="写成自己能检查的动作，例如：先圈出 only，再回原文找是否还有第二个人群。">${escapeHtml(result.reflectionText || "")}</textarea>
                        <p class="form-error" data-reflection-error></p>
                        <button class="btn btn-small" type="submit">${result.reflectionText ? "更新我的下一步" : "保存我的下一步"}</button>
                      </form>
                      <div class="diagnosis-actions">
                        <button class="btn btn-primary btn-small" data-action="start-review" data-question-id="${result.questionId}">做一道同类复练</button>
                        <button class="btn btn-small" data-action="copy-explanation" data-response-id="${result.responseId}">复制复盘要点</button>
                      </div>`
                }
              </div>
            </details>`,
          )
          .join("")}
      </section>
    </div>
  `);
}

async function renderPlan() {
  const data = await api("/api/tasks");
  const pending = data.tasks.filter((task) => task.status === "pending");
  const completed = data.tasks.filter((task) => task.status === "completed");
  const column = (title, tasks) => `
    <section class="plan-column">
      <h2>${escapeHtml(title)} · ${tasks.length}</h2>
      ${
        tasks.length
          ? tasks.map((task) => planItemHtml(task)).join("")
          : `<div class="empty-state"><strong>这里是空的</strong>完成练习后，新任务会自动出现在这里。</div>`
      }
    </section>
  `;
  setView(`
    <div class="page">
      ${pageHeading("Training Plan", "训练计划", "任务来自真实错因，按诊断、专项训练和同类复测分开安排。")}
      <div class="plan-board">${column("待完成", pending)}${column("已完成", completed)}</div>
    </div>
  `);
}

function planItemHtml(task) {
  const typeLabels = {
    diagnostic: "诊断",
    method: "方法",
    targeted_drill: "专项",
    retest: "复测",
  };
  return `
    <div class="plan-item">
      <input class="task-check" type="checkbox" aria-label="完成任务：${escapeHtml(studentTaskTitle(task.title))}" data-action="toggle-task" data-task-id="${task.id}" data-status="${task.status}" ${task.status === "completed" ? "checked" : ""} />
      <div>
        <h3>${escapeHtml(studentTaskTitle(task.title))}</h3>
        <p>${escapeHtml(task.description)}</p>
        <div class="plan-meta"><span>${escapeHtml(typeLabels[task.type] || task.type)}</span><span>${escapeHtml(taskDueLabel(task))}</span></div>
      </div>
    </div>
  `;
}

async function renderWrongBook() {
  const data = await api("/api/wrong-book");
  setView(`
    <div class="page">
      ${pageHeading("Error Archive", "错题本", "保留每道错题的证据、错因和训练动作；复习时优先重做，而不是只看答案。")}
      ${
        data.items.length
          ? data.items
              .map(
                (item) => `
                <details class="wrong-item">
                  <summary>
                    <span class="wrong-type">${escapeHtml(item.typeLabel)}</span>
                    <div class="wrong-summary"><h3>${escapeHtml(item.prompt)}</h3><p>${formatDate(item.createdAt)} · ${escapeHtml(item.diagnosis.errorLabel || "待复核")}</p></div>
                    <span class="result-tag">展开复盘</span>
                  </summary>
                  <div class="wrong-detail">
                    <div class="answer-compare">
                      <div class="answer-box wrong-answer"><strong>当时答案</strong><br />${escapeHtml(answerDisplay(item.userAnswer, []))}</div>
                      <div class="answer-box"><strong>原文证据</strong><br />${escapeHtml(item.diagnosis.evidence?.quote || "证据暂不可用")}</div>
                    </div>
                    <div class="diagnosis-flow">
                      <div class="diagnosis-step"><strong>错因</strong><p>${escapeHtml(item.diagnosis.summary || item.diagnosis.errorLabel || "")}</p></div>
                      <div class="diagnosis-step"><strong>这道题真正考什么</strong><p>${escapeHtml(item.diagnosis.examFocus || "")}</p></div>
                      <div class="diagnosis-step method"><strong>训练方法</strong><p>${escapeHtml(item.diagnosis.method || "")}</p>
                        ${Array.isArray(item.diagnosis.methodSteps) ? `<ol class="method-steps">${item.diagnosis.methodSteps.map((step) => `<li>${escapeHtml(step)}</li>`).join("")}</ol>` : ""}
                        <div class="self-check"><strong>交卷前自查</strong><p>${escapeHtml(item.diagnosis.selfCheckQuestion || item.diagnosis.nextStep || "")}</p></div>
                      </div>
                    </div>
                    ${item.reflectionText ? `<div class="saved-reflection"><strong>我当时写下的下一步</strong><p>${escapeHtml(item.reflectionText)}</p></div>` : ""}
                    <div class="diagnosis-actions"><button class="btn btn-primary btn-small" data-action="start-review" data-question-id="${item.questionId}">开始同类复练</button></div>
                  </div>
                </details>`,
              )
              .join("")
          : `<div class="empty-state"><strong>还没有错题</strong><a class="text-link" href="#/practice">完成一次练习后回来复盘</a></div>`
      }
    </div>
  `);
}

async function renderProfile() {
  const theme = state.appearance.theme;
  const fontSize = state.appearance.fontSize;
  const accountEyebrow = LOCAL_MODE ? "Profile" : "Account";
  const accountTitle = LOCAL_MODE ? "个人称呼" : "账号信息";
  const privacyIntro = LOCAL_MODE
    ? "无需登录即可使用。称呼、复盘对话、单词本、同义替换本和学习计划只保存在当前浏览器，不会上传到服务器；更换设备或清除浏览器数据后不会自动同步。"
    : "目标分数和考试日期属于个人学习背景；原文、题目、复盘记录和笔记只保存在你的账号下，默认不用于其他学生。";
  const analysisText = LOCAL_MODE
    ? "当前分享版只使用浏览器内的规则教练，不连接外部模型，也不会把你的题目发送给模型服务。"
    : state.system?.modelConfigured
      ? `已配置模型 ${escapeHtml(state.system.aiModel || "")}；模型辅助理解教练对话中的口语表达并增强复盘，档案事实和计划仍由规则校验。`
      : "当前使用本地规则教练；配置模型密钥后会启用可选的对话增强，失败时自动回退规则。";
  const exportText = LOCAL_MODE
    ? "可以随时把当前浏览器中的学习数据导出为文件。清空后数据无法恢复，界面偏好和称呼会保留。"
    : "可以导出自己的档案、复盘对话、个人笔记、作答、任务和导入材料。清空学习记录后账号仍保留，但学习数据无法恢复。";
  setView(`
    <div class="page">
      ${pageHeading("Settings & Privacy", "设置与隐私", LOCAL_MODE ? "管理个人称呼、显示偏好和当前浏览器中的学习数据。" : "管理账号信息和显示偏好，并决定个人学习数据如何保存与导出。")}
      <div class="settings-layout">
        <section class="settings-section settings-account" data-section="personal-information">
          <p class="eyebrow">${accountEyebrow}</p>
          <h2>${accountTitle}</h2>
          <form data-form="account">
            <div class="field"><label for="accountDisplayName">怎么称呼你</label><input id="accountDisplayName" name="displayName" value="${escapeHtml(state.user.displayName)}" minlength="2" maxlength="40" required /></div>
            ${LOCAL_MODE ? "" : `<div class="field"><label for="accountEmail">登录邮箱</label><input id="accountEmail" value="${escapeHtml(state.user.email)}" readonly /></div>`}
            <p class="form-error" id="account-error"></p>
            <button class="btn btn-primary btn-small" type="submit">${LOCAL_MODE ? "保存称呼" : "保存账号信息"}</button>
          </form>
        </section>
        <section class="settings-section settings-appearance">
          <p class="eyebrow">Appearance</p>
          <h2>界面偏好</h2>
          <div class="preference-row">
            <div><strong>界面颜色</strong><p>主题只保存在当前浏览器中。</p></div>
            <div class="segmented-control" role="group" aria-label="界面颜色">
              <button class="${theme === "light" ? "active" : ""}" data-action="set-theme" data-value="light" aria-pressed="${theme === "light"}">浅色</button>
              <button class="${theme === "dark" ? "active" : ""}" data-action="set-theme" data-value="dark" aria-pressed="${theme === "dark"}">深色</button>
            </div>
          </div>
          <div class="preference-row">
            <div><strong>字体大小</strong><p>放大后长文和对话会更容易阅读。</p></div>
            <div class="segmented-control" role="group" aria-label="字体大小">
              <button class="${fontSize === "standard" ? "active" : ""}" data-action="set-font-size" data-value="standard" aria-pressed="${fontSize === "standard"}">标准</button>
              <button class="${fontSize === "large" ? "active" : ""}" data-action="set-font-size" data-value="large" aria-pressed="${fontSize === "large"}">较大</button>
            </div>
          </div>
        </section>
        <section class="settings-privacy" data-section="privacy">
          <p class="eyebrow">Privacy</p>
          <h2>数据与隐私</h2>
          <p>${privacyIntro}</p>
          <h3>AI 分析方式</h3>
          <p>${analysisText}</p>
          <h3>导出与清空</h3>
          <p>${exportText}</p>
          <div class="data-actions">
            <button class="btn btn-small" type="button" data-action="export-data">导出我的数据</button>
            <button class="btn btn-small btn-danger" type="button" data-action="delete-learning-data">清空学习记录</button>
          </div>
        </section>
      </div>
    </div>
  `);
}

function responseAnswer(raw) {
  if (Array.isArray(raw)) return raw.join("、") || "未作答";
  if (raw === "" || raw == null) return "未作答";
  return String(raw);
}

async function renderAdmin() {
  const data = await api("/api/admin/overview");
  const responses = data.responses.filter((item) => {
    if (state.adminFilter === "review") return item.needsReview;
    if (state.adminFilter === "wrong") return !item.isCorrect;
    return true;
  });
  const errorOptions = (selectedCode) =>
    (state.system?.errorOptions || [])
      .map(
        (item) =>
          `<option value="${escapeHtml(item.code)}" ${item.code === selectedCode ? "selected" : ""}>${escapeHtml(item.code)} · ${escapeHtml(item.label)}</option>`,
      )
      .join("");
  setView(`
    <div class="page">
      ${pageHeading("Quality Review", "教研复核", "检查低置信度诊断、修正错因，并把有争议样本沉淀为随后评测。")}
      <section class="admin-stats">
        <div class="stat-block"><span class="stat-label">账号</span><strong class="stat-value">${data.stats.users}</strong></div>
        <div class="stat-block"><span class="stat-label">练习</span><strong class="stat-value">${data.stats.attempts}</strong></div>
        <div class="stat-block"><span class="stat-label">作答</span><strong class="stat-value">${data.stats.responses}</strong></div>
        <div class="stat-block"><span class="stat-label">待复核</span><strong class="stat-value">${data.stats.needsReview}</strong></div>
      </section>
      <div class="admin-filters">
        <button class="filter-button ${state.adminFilter === "all" ? "active" : ""}" data-action="admin-filter" data-filter="all">全部</button>
        <button class="filter-button ${state.adminFilter === "wrong" ? "active" : ""}" data-action="admin-filter" data-filter="wrong">仅错题</button>
        <button class="filter-button ${state.adminFilter === "review" ? "active" : ""}" data-action="admin-filter" data-filter="review">待复核</button>
      </div>
      <section class="review-list">
        ${
          responses.length
            ? responses
                .map(
                  (item) => `
                  <details class="review-item">
                    <summary>
                      <div class="review-person"><strong>${escapeHtml(item.student)}</strong><span>${escapeHtml(item.email)}</span></div>
                      <div class="review-prompt">${escapeHtml(item.prompt)}</div>
                      <div>
                        <span class="badge ${item.needsReview ? "review" : item.isCorrect ? "success" : "error"}">${item.needsReview ? "待复核" : item.isCorrect ? "已通过" : "有错因"}</span>
                      </div>
                    </summary>
                    <div class="review-editor">
                      <div class="review-editor-grid">
                        <div>
                          <div class="diagnosis-flow">
                            <div class="diagnosis-step"><strong>${escapeHtml(item.typeLabel)} · 学生答案</strong><p>${escapeHtml(responseAnswer(item.userAnswer))}</p></div>
                            <div class="diagnosis-step evidence"><strong>原文证据</strong><p>${escapeHtml(item.diagnosis.evidence?.quote || "未保存证据")}</p></div>
                            <div class="diagnosis-step"><strong>系统判断</strong><p>${escapeHtml(item.diagnosis.summary || "")}</p></div>
                          </div>
                        </div>
                        <form data-form="review" data-response-id="${item.id}">
                          <div class="field">
                            <label>修正错因</label>
                            <select name="errorCode">${errorOptions(item.diagnosis.errorCode)}</select>
                            <span class="field-note">当前：${escapeHtml(item.diagnosis.errorCode || "无")} · ${escapeHtml(item.diagnosis.errorLabel || "正确作答")}</span>
                          </div>
                          <div class="field"><label>修订总结</label><textarea name="summary">${escapeHtml(item.diagnosis.summary || "")}</textarea></div>
                          <div class="field"><label>教研备注</label><textarea name="reviewNote" placeholder="为什么修改，或后续如何优化规则。"></textarea></div>
                          <button class="btn btn-primary btn-small" type="submit">保存复核</button>
                        </form>
                      </div>
                    </div>
                  </details>`,
                )
                .join("")
            : `<div class="empty-state"><strong>当前筛选下没有记录</strong>学生完成练习后，作答会出现在这里供抽检。</div>`
        }
      </section>
    </div>
  `);
}

async function renderCurrentRoute() {
  if (!state.user) {
    renderAuth();
    return;
  }
  stopPracticeTimer();
  if (!state.user.profileCompleted) {
    if (window.location.hash !== "#/onboarding") window.location.hash = "#/onboarding";
    renderOnboarding();
    return;
  }
  state.route = parseRoute();
  const [page, param] = state.route;
  if (page === "onboarding") {
    navigate("overview");
    return;
  }
  const allowed = navItems().map(([key]) => key);
  if (!allowed.includes(page)) {
    navigate("overview");
    return;
  }
  const navigationId = ++state.navigationId;
  if (!document.querySelector("#view")) renderShell();
  document.querySelectorAll(".nav-link").forEach((link) => {
    link.classList.toggle("active", link.getAttribute("href") === `#/${page}`);
  });
  setView(loadingHtml());
  try {
    if (page === "overview") await renderDashboard();
    if (page === "review" && !param) await renderReviewLibrary();
    if (page === "review" && param) await renderReviewCase(param);
    if (page === "vocabulary") await renderNotebookPage("vocabulary");
    if (page === "synonyms") await renderNotebookPage("synonym");
    if (page === "coach") await renderCoach();
    if (page === "settings") await renderProfile();
  } catch (error) {
    if (navigationId !== state.navigationId || !state.user) return;
    setView(`
      <div class="page">
        <div class="empty-state"><strong>这一页暂时无法打开</strong><p>${escapeHtml(error.message)}</p><button class="btn" data-action="retry-route">重试</button></div>
      </div>
    `);
  }
}

async function submitPractice() {
  if (!state.practice) return;
  const questions = state.practice.data.questions;
  const unanswered = questions.length - answeredCount();
  if (unanswered > 0 && !window.confirm(`还有 ${unanswered} 题未作答，仍然交卷并诊断吗？`)) return;
  document.querySelectorAll('[data-action="submit-practice"]').forEach((button) => {
    button.disabled = true;
    button.textContent = "正在核对证据…";
  });
  try {
    const timeSpentSec = Math.floor((Date.now() - state.practice.startedAt) / 1000);
    const payload = await api("/api/attempts", {
      method: "POST",
      body: {
        practiceSetId: state.practice.data.practiceSet.id,
        timeSpentSec,
        answers: state.practice.answers,
      },
    });
    stopPracticeTimer();
    state.practice = null;
    navigate(`results/${payload.attemptId}`);
  } catch (error) {
    showToast(error.message, "error");
    document.querySelectorAll('[data-action="submit-practice"]').forEach((button) => {
      button.disabled = false;
      button.textContent = "交卷并诊断";
    });
  }
}

async function startReview(questionId) {
  try {
    const payload = await api("/api/review-start", {
      method: "POST",
      body: { questionId: Number(questionId) },
    });
    navigate(`practice/${payload.practiceSet.id}`);
  } catch (error) {
    showToast(error.message, "error");
  }
}

document.addEventListener("click", async (event) => {
  const target = event.target.closest("[data-action]");
  if (!target) return;
  const action = target.dataset.action;
  if (action === "auth-tab") {
    state.authMode = target.dataset.mode;
    renderAuth();
  }
  if (action === "demo-login") {
    const admin = target.dataset.demo === "admin";
    const form = document.querySelector('[data-form="auth"]');
    if (state.authMode !== "login") {
      state.authMode = "login";
      renderAuth();
    }
    const activeForm = document.querySelector('[data-form="auth"]');
    activeForm.elements.email.value = admin ? "admin@example.com" : "demo@example.com";
    activeForm.elements.password.value = admin ? "admin1234" : "demo1234";
    activeForm.requestSubmit();
  }
  if (action === "logout") {
    try {
      await api("/api/auth/logout", { method: "POST" });
    } catch {
      // 本地会话即使已失效，也应回到登录页。
    }
    state.user = null;
    state.practice = null;
    renderAuth();
  }
  if (action === "set-theme") {
    state.appearance.theme = target.dataset.value === "dark" ? "dark" : "light";
    saveAppearance();
    await renderProfile();
    showToast(state.appearance.theme === "dark" ? "已切换到深色界面。" : "已切换到浅色界面。");
  }
  if (action === "set-font-size") {
    state.appearance.fontSize = target.dataset.value === "large" ? "large" : "standard";
    saveAppearance();
    await renderProfile();
    showToast(state.appearance.fontSize === "large" ? "已放大界面文字。" : "已恢复标准字号。");
  }
  if (action === "start-practice") {
    navigate(`practice/${target.dataset.setId}`);
  }
  if (action === "coach-start") {
    try {
      const payload = await api("/api/coach/start", { method: "POST" });
      state.coachPrompt = payload.reply;
      await renderCoach();
    } catch (error) {
      showToast(error.message, "error");
    }
  }
  if (action === "save-suggestion") {
    try {
      await api("/api/notebooks", {
        method: "POST",
        body: {
          kind: target.dataset.kind,
          term: target.dataset.term,
          note: target.dataset.note,
          sourceCaseId: Number(target.dataset.caseId),
        },
      });
      target.disabled = true;
      target.classList.add("saved");
      target.querySelector("span").textContent = "已写入";
      showToast(target.dataset.kind === "synonym" ? "已写入同义替换本。" : "已写入单词本。");
    } catch (error) {
      showToast(error.message, "error");
    }
  }
  if (action === "delete-notebook") {
    if (!window.confirm("确定删除这条个人笔记吗？")) return;
    try {
      await api(`/api/notebooks/${target.dataset.entryId}`, { method: "DELETE" });
      showToast("笔记已删除。");
      if (state.route[0] === "review" && !state.route[1]) await renderReviewLibrary();
      if (state.route[0] === "vocabulary") await renderNotebookPage("vocabulary");
      if (state.route[0] === "synonyms") await renderNotebookPage("synonym");
    } catch (error) {
      showToast(error.message, "error");
    }
  }
  if (action === "start-review") {
    await startReview(target.dataset.questionId);
  }
  if (action === "toggle-passage") {
    document.querySelector("#passage-pane")?.classList.toggle("collapsed");
  }
  if (action === "submit-practice") {
    await submitPractice();
  }
  if (action === "leave-practice") {
    stopPracticeTimer();
    state.practice = null;
    navigate("practice");
  }
  if (action === "retry-route") {
    renderCurrentRoute();
  }
  if (action === "fill-import-example") {
    const example = importExample();
    const form = document.querySelector('[data-form="import-material"]');
    form.elements.title.value = example.title;
    form.elements.source.value = example.source;
    form.elements.licenseNote.value = example.licenseNote;
    form.elements.passage.value = example.passage;
    form.elements.groupsJson.value = JSON.stringify(example.groups, null, 2);
    showToast("已填入可直接导入的完整示例。");
  }
  if (action === "export-data") {
    try {
      const payload = await api("/api/account/export");
      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: "application/json;charset=utf-8",
      });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `ielts-coach-data-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.append(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      showToast("数据文件已生成。");
    } catch (error) {
      showToast(error.message, "error");
    }
  }
  if (action === "delete-learning-data") {
    const confirmed = window.confirm(
      LOCAL_MODE
        ? "这会永久删除当前浏览器中的全部复盘对话、个人笔记和学习计划，但保留称呼。确定继续吗？"
        : "这会永久删除全部复盘对话、个人笔记、作答、错题、任务和自建材料，但保留登录账号。确定继续吗？",
    );
    if (!confirmed) return;
    try {
      await api("/api/account/learning-data", { method: "DELETE" });
      showToast("学习记录和自建材料已清空。");
      navigate("overview");
    } catch (error) {
      showToast(error.message, "error");
    }
  }
  if (action === "admin-filter") {
    state.adminFilter = target.dataset.filter;
    setView(loadingHtml());
    await renderAdmin();
  }
  if (action === "copy-explanation") {
    const item = target.closest(".result-detail");
    const text = [...item.querySelectorAll(".diagnosis-step p")].map((node) => node.textContent).join("\n");
    try {
      await navigator.clipboard.writeText(text);
      showToast("复盘要点已复制。");
    } catch {
      showToast("当前浏览器不允许访问剪贴板。", "error");
    }
  }
});

document.addEventListener("change", async (event) => {
  const input = event.target.closest("[data-answer-input]");
  if (input && state.practice) {
    const questionId = input.dataset.questionId;
    if (input.type === "checkbox") {
      state.practice.answers[questionId] = [
        ...document.querySelectorAll(
          `[data-answer-input][data-question-id="${questionId}"]:checked`,
        ),
      ].map((node) => node.value);
    } else {
      state.practice.answers[questionId] = input.value;
    }
    updatePracticeProgress();
  }
  if (event.target.matches('[data-action="toggle-task"]')) {
    const status = event.target.checked ? "completed" : "pending";
    try {
      await api(`/api/tasks/${event.target.dataset.taskId}`, {
        method: "PATCH",
        body: { status },
      });
      showToast(status === "completed" ? "任务已完成。" : "任务已恢复到待完成。");
      if (state.route[0] === "overview") await renderDashboard();
      if (state.route[0] === "plan") await renderPlan();
    } catch (error) {
      event.target.checked = !event.target.checked;
      showToast(error.message, "error");
    }
  }
});

document.addEventListener("input", (event) => {
  const input = event.target.closest('[data-answer-input][type="text"]');
  if (input && state.practice) {
    state.practice.answers[input.dataset.questionId] = input.value;
    updatePracticeProgress();
  }
});

document.addEventListener("submit", async (event) => {
  const form = event.target;
  if (!(form instanceof HTMLFormElement)) return;
  event.preventDefault();
  const type = form.dataset.form;
  if (type === "auth") {
    const errorElement = document.querySelector("#auth-error");
    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    try {
      const body = Object.fromEntries(new FormData(form));
      const endpoint = state.authMode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload = await api(endpoint, { method: "POST", body });
      state.user = payload.user;
      await loadSystem();
      if (!state.user.profileCompleted) {
        window.location.hash = "#/onboarding";
        renderOnboarding();
      } else {
        window.location.hash = "#/overview";
        renderShell();
        renderCurrentRoute();
      }
    } catch (error) {
      if (errorElement) errorElement.textContent = error.message;
      button.disabled = false;
    }
  }
  if (type === "onboarding") {
    const errorElement = document.querySelector("#onboarding-error");
    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    try {
      const payload = await api("/api/onboarding", {
        method: "PUT",
        body: Object.fromEntries(new FormData(form)),
      });
      state.user = payload.user;
      showToast("备考档案已完善，欢迎进入你的学习空间。");
      window.location.hash = "#/overview";
      renderShell();
      await renderCurrentRoute();
    } catch (error) {
      if (errorElement) errorElement.textContent = error.message;
      button.disabled = false;
    }
  }
  if (type === "account") {
    const errorElement = document.querySelector("#account-error");
    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    try {
      const payload = await api("/api/account", {
        method: "PUT",
        body: { displayName: form.elements.displayName.value },
      });
      state.user = payload.user;
      showToast(LOCAL_MODE ? "称呼已保存。" : "账号信息已保存。");
      renderShell();
      await renderCurrentRoute();
    } catch (error) {
      if (errorElement) errorElement.textContent = error.message;
      button.disabled = false;
    }
  }
  if (type === "review-create") {
    const errorElement = document.querySelector("#review-create-error");
    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    try {
      const payload = await api("/api/review-cases", {
        method: "POST",
        body: Object.fromEntries(new FormData(form)),
      });
      showToast("复盘已建立，教练会先从你当时的真实过程问起。");
      navigate(`review/${payload.reviewCase.id}`);
    } catch (error) {
      if (errorElement) errorElement.textContent = error.message;
      button.disabled = false;
    }
  }
  if (type === "profile") {
    const errorElement = document.querySelector("#profile-error");
    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    try {
      await api("/api/profile", {
        method: "PUT",
        body: Object.fromEntries(new FormData(form)),
      });
      showToast("学习档案已保存。");
      if (errorElement) errorElement.textContent = "";
    } catch (error) {
      if (errorElement) errorElement.textContent = error.message;
    } finally {
      button.disabled = false;
    }
  }
  if (type === "import-material") {
    const errorElement = document.querySelector("#import-error");
    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    try {
      let groups;
      try {
        groups = JSON.parse(form.elements.groupsJson.value);
      } catch {
        throw new Error("题组与题目数据不是有效的 JSON，请检查括号、引号和逗号。");
      }
      const payload = await api("/api/materials/import", {
        method: "POST",
        body: {
          title: form.elements.title.value,
          source: form.elements.source.value,
          licenseNote: form.elements.licenseNote.value,
          passage: form.elements.passage.value,
          groups,
        },
      });
      errorElement.textContent = "";
      showToast(`已导入 ${payload.questionCount} 道题。`);
      navigate(`practice/${payload.practiceSetId}`);
    } catch (error) {
      errorElement.textContent = error.message;
      button.disabled = false;
    }
  }
  if (type === "review") {
    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    try {
      await api(`/api/responses/${form.dataset.responseId}/review`, {
        method: "PATCH",
        body: Object.fromEntries(new FormData(form)),
      });
      showToast("复核结果已保存。");
      state.adminFilter = "all";
      await renderAdmin();
    } catch (error) {
      button.disabled = false;
      showToast(error.message, "error");
    }
  }
  if (type === "coach-message") {
    const button = form.querySelector('button[type="submit"]');
    const errorElement = document.querySelector("#coach-error");
    button.disabled = true;
    try {
      const payload = await api("/api/coach/message", {
        method: "POST",
        body: {
          sessionId: Number(form.dataset.sessionId),
          message: form.elements.message.value,
        },
      });
      state.coachPrompt = payload.reply;
      await renderCoach();
      if (payload.session.plan) {
        showToast("学习地图已生成，下一步行动已加入总览。");
      } else {
        const understood = [
          payload.session.state.currentScore
            ? `当前约 ${payload.session.state.currentScore} 分`
            : "",
          payload.session.state.targetScore ? `目标 ${payload.session.state.targetScore} 分` : "",
          payload.session.state.examLabel ||
          payload.session.state.timeline ||
          payload.session.state.examText
            ? `考试时间 ${payload.session.state.examLabel || payload.session.state.timeline || payload.session.state.examText}`
            : "",
          payload.session.state.weeklyHours
            ? `每周 ${payload.session.state.weeklyHours} 小时`
            : "",
        ].filter(Boolean);
        showToast(
          understood.length
            ? `回答已记录：${understood.join(" · ")}`
            : "回答已记录，教练已更新下一问。",
        );
      }
    } catch (error) {
      if (errorElement) errorElement.textContent = error.message;
      button.disabled = false;
    }
  }
  if (type === "review-message") {
    const button = form.querySelector('button[type="submit"]');
    const errorElement = document.querySelector("#review-message-error");
    const caseId = form.dataset.caseId;
    button.disabled = true;
    try {
      const payload = await api(`/api/review-cases/${caseId}/messages`, {
        method: "POST",
        body: { message: form.elements.message.value },
      });
      if (payload.notebookAdded?.length) {
        showToast(`已从对话写入 ${payload.notebookAdded.length} 条个人笔记。`);
      }
      await renderReviewCase(caseId);
      document.querySelector("#reviewMessage")?.focus();
    } catch (error) {
      if (errorElement) errorElement.textContent = error.message;
      button.disabled = false;
    }
  }
  if (type === "notebook-add") {
    const button = form.querySelector('button[type="submit"]');
    const caseId = form.dataset.caseId;
    button.disabled = true;
    try {
      const saved = await api("/api/notebooks", {
        method: "POST",
        body: {
          kind: form.elements.kind.value,
          term: form.elements.term.value,
          note: form.elements.note.value,
          sourceCaseId: Number(caseId),
        },
      });
      showToast(saved.entry?.updated ? "已有笔记已更新。" : "已写入个人笔记。");
      await renderReviewCase(caseId);
      document.querySelector(".manual-notebook")?.setAttribute("open", "");
    } catch (error) {
      button.disabled = false;
      showToast(error.message, "error");
    }
  }
  if (type === "notebook-page-add") {
    const button = form.querySelector('button[type="submit"]');
    const kind = form.dataset.kind;
    button.disabled = true;
    try {
      const saved = await api("/api/notebooks", {
        method: "POST",
        body: {
          kind,
          term: form.elements.term.value,
          note: form.elements.note.value,
        },
      });
      showToast(saved.entry?.updated ? "已有条目已更新。" : `已写入${kind === "synonym" ? "同义替换本" : "单词本"}。`);
      await renderNotebookPage(kind);
    } catch (error) {
      button.disabled = false;
      showToast(error.message, "error");
    }
  }
  if (type === "response-reflection") {
    const button = form.querySelector('button[type="submit"]');
    const errorElement = form.querySelector("[data-reflection-error]");
    button.disabled = true;
    try {
      await api(`/api/responses/${form.dataset.responseId}/reflection`, {
        method: "PATCH",
        body: { reflection: form.elements.reflection.value },
      });
      if (errorElement) errorElement.textContent = "";
      showToast("你的下一步已经保存，复练时按它检查。");
      button.textContent = "更新我的下一步";
    } catch (error) {
      if (errorElement) errorElement.textContent = error.message;
    } finally {
      button.disabled = false;
    }
  }
  if (type === "history-import") {
    const button = form.querySelector('button[type="submit"]');
    const errorElement = document.querySelector("#history-error");
    button.disabled = true;
    try {
      let parsed;
      try {
        parsed = JSON.parse(form.elements.recordsJson.value);
      } catch {
        throw new Error("记录不是有效的 JSON，请检查括号、引号和逗号。");
      }
      const records = Array.isArray(parsed) ? parsed : parsed.records;
      if (!Array.isArray(records)) throw new Error("JSON 中需要包含 records 数组。");
      const payload = await api("/api/history/import", {
        method: "POST",
        body: { sourceType: form.elements.sourceType.value, records },
      });
      showToast(`已导入 ${payload.imported} 条，去重跳过 ${payload.skipped} 条。`);
      await renderHistory();
    } catch (error) {
      if (errorElement) errorElement.textContent = error.message;
      button.disabled = false;
    }
  }
});

window.addEventListener("hashchange", renderCurrentRoute);

async function initialize() {
  try {
    const payload = await api("/api/auth/me", { silentAuth: true });
    state.user = payload.user;
    if (state.user) {
      await loadSystem();
      if (!state.user.profileCompleted) {
        window.location.hash = "#/onboarding";
        renderOnboarding();
      } else {
        state.route = parseRoute();
        renderShell();
        await renderCurrentRoute();
      }
    } else {
      renderAuth();
    }
  } catch (error) {
    renderAuth(error.message);
  }
}

initialize();
