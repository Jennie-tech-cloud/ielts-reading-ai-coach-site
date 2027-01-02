import {
  advanceCoach,
  buildCoachPlan,
  coachQuestion,
  historyProfile,
  initialCoachState,
} from "./lib/coach.mjs?v=e5216e7485d9";
import {
  advanceReviewConversation,
  inferReviewQuestionType,
  initialReviewState,
  parseNotebookCommands,
  reviewBaseline,
  resolveReviewQuestionType,
} from "./lib/review-coach.mjs?v=e5216e7485d9";

const STORAGE_KEY = "ielts-reading-coach-share-v1";
const REVIEW_TYPES = new Set([
  "sentence_completion",
  "tfng",
  "ynng",
  "mcq_single",
  "mcq_multiple",
  "matching_information",
  "matching_headings",
  "matching_features",
  "matching_sentence_endings",
  "short_answer",
  "other",
]);

class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function nowIso() {
  return new Date().toISOString();
}

function dateOnly(offsetDays = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date.toISOString().slice(0, 10);
}

function initialState() {
  return {
    version: 1,
    profile: {
      displayName: "学习者",
      targetScore: null,
      currentScore: null,
      examDate: null,
      weeklyHours: 6,
      profileCompleted: true,
    },
    reviewCases: [],
    notebookEntries: [],
    coachSessions: [],
    tasks: [],
    historyRecords: [],
    nextIds: { reviewCase: 1, message: 1, notebook: 1, coach: 1, task: 1 },
  };
}

function normalizeState(value) {
  const base = initialState();
  if (!value || typeof value !== "object") return base;
  return {
    ...base,
    ...value,
    profile: { ...base.profile, ...(value.profile || {}), profileCompleted: true },
    reviewCases: Array.isArray(value.reviewCases) ? value.reviewCases : [],
    notebookEntries: Array.isArray(value.notebookEntries) ? value.notebookEntries : [],
    coachSessions: Array.isArray(value.coachSessions) ? value.coachSessions : [],
    tasks: Array.isArray(value.tasks) ? value.tasks : [],
    historyRecords: Array.isArray(value.historyRecords) ? value.historyRecords : [],
    nextIds: { ...base.nextIds, ...(value.nextIds || {}) },
  };
}

let storageAvailable = true;
let state = loadState();

function loadState() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return normalizeState(saved ? JSON.parse(saved) : null);
  } catch {
    storageAvailable = false;
    return initialState();
  }
}

function saveState() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    storageAvailable = false;
  }
}

function nextId(kind) {
  const id = Number(state.nextIds[kind] || 1);
  state.nextIds[kind] = id + 1;
  return id;
}

function localUser() {
  return {
    id: 1,
    email: "",
    displayName: state.profile.displayName || "学习者",
    role: "student",
    profileCompleted: true,
  };
}

function addNotebookEntry(entry) {
  const kind = entry.kind === "synonym" ? "synonym" : "vocabulary";
  const term = String(entry.term || "").trim().slice(0, 160);
  const note = String(entry.note || "").trim().slice(0, 1200);
  if (!term) return null;
  const existing = state.notebookEntries.find((item) => item.kind === kind && item.term === term);
  if (existing) {
    existing.note = note;
    existing.sourceCaseId = entry.sourceCaseId || existing.sourceCaseId || null;
    existing.updatedAt = nowIso();
    return { ...existing, updated: true };
  }
  const saved = {
    id: nextId("notebook"),
    kind,
    term,
    note,
    sourceCaseId: entry.sourceCaseId || null,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  };
  state.notebookEntries.push(saved);
  return { ...saved, updated: false };
}

function parseReviewOptions(value) {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean).slice(0, 30);
  }
  return String(value || "")
    .split(/\r?\n/)
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 30);
}

function repairReviewCaseType(item) {
  const inferred = inferReviewQuestionType(item);
  if (inferred.type === item.questionType) return false;
  const previousTurns = item.state?.turns || 0;
  item.questionType = inferred.type;
  item.state = {
    ...initialReviewState({ ...item, questionType: inferred.type }),
    turns: previousTurns,
  };
  if (!item.messages.some((message) => message.role === "user")) {
    const baseline = reviewBaseline({ ...item, questionType: inferred.type });
    item.messages[0] = {
      ...(item.messages[0] || { id: nextId("message"), createdAt: nowIso() }),
      role: "assistant",
      content: baseline.initialQuestion,
      metadata: {
        sources: ["阅读复盘｜先取证，再归因"],
        suggestions: [],
        baselineCode: baseline.code,
      },
      createdAt: item.messages[0]?.createdAt || nowIso(),
    };
  }
  return true;
}

function sortedCases() {
  return [...state.reviewCases].sort(
    (left, right) => right.updatedAt.localeCompare(left.updatedAt) || right.id - left.id,
  );
}

function sortedNotebook() {
  return [...state.notebookEntries].sort(
    (left, right) => right.updatedAt.localeCompare(left.updatedAt) || right.id - left.id,
  );
}

function learningOverview() {
  const cases = sortedCases();
  const confirmed = cases.filter((item) => Boolean(item.issue));
  const issueCounts = {};
  for (const item of confirmed) {
    const label = item.issueLabel || "其他问题";
    issueCounts[label] = (issueCounts[label] || 0) + 1;
  }
  const notebookRows = sortedNotebook();
  const latestCoach = state.coachSessions.at(-1) || null;
  return {
    profile: { ...state.profile },
    stats: {
      reviewCount: cases.length,
      analyzedCount: confirmed.length,
      issueTypeCount: Object.keys(issueCounts).length,
      vocabularyCount: notebookRows.filter((item) => item.kind === "vocabulary").length,
      synonymCount: notebookRows.filter((item) => item.kind === "synonym").length,
      historyCount: state.historyRecords.length,
    },
    issueCounts: Object.entries(issueCounts)
      .map(([label, count]) => ({ label, count }))
      .sort((left, right) => right.count - left.count),
    recentCases: cases.slice(0, 6).map((item) => ({
      id: item.id,
      title: item.title || item.prompt.slice(0, 70),
      status: item.status,
      issueLabel: item.issueLabel,
      updatedAt: item.updatedAt,
    })),
    recentNotebook: notebookRows.slice(0, 8),
    coach: latestCoach
      ? {
          state: structuredClone(latestCoach.state),
          plan: latestCoach.plan ? structuredClone(latestCoach.plan) : null,
          updatedAt: latestCoach.updatedAt,
        }
      : null,
  };
}

function reviewSummary(item) {
  return {
    id: item.id,
    title: item.title || item.prompt.slice(0, 70),
    questionType: item.questionType,
    status: item.status,
    issue: item.issue,
    issueLabel: item.issueLabel,
    messageCount: item.messages.length,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  };
}

function historySummary() {
  const profile = historyProfile(state.historyRecords);
  return {
    records: [],
    total: state.historyRecords.length,
    sourceCounts: {},
    qualityCounts: {},
    profile,
  };
}

function coachPayload(session) {
  return {
    id: session.id,
    state: structuredClone(session.state),
    plan: session.plan ? structuredClone(session.plan) : null,
  };
}

async function route(path, method, body = {}) {
  if (path === "/api/auth/me" && method === "GET") return { status: 200, data: { ok: true, user: localUser() } };
  if (path === "/api/auth/logout" && method === "POST") return { status: 200, data: { ok: true } };
  if (path.startsWith("/api/auth/")) throw new ApiError(400, "分享版无需注册或登录。");

  if (path === "/api/system/status" && method === "GET") {
    return {
      status: 200,
      data: {
        ok: true,
        diagnosisEngine: "rules_baseline",
        modelConfigured: false,
        aiModel: "",
        errorOptions: [],
        supportedTypes: [],
      },
    };
  }

  if (path === "/api/profile" && method === "GET") {
    return { status: 200, data: { ok: true, profile: { ...state.profile } } };
  }
  if (path === "/api/profile" && method === "PUT") {
    const target = Number(body.targetScore);
    const current =
      body.currentScore === "" || body.currentScore == null ? null : Number(body.currentScore);
    const hours = Number(body.weeklyHours);
    const examDate = String(body.examDate || "").trim();
    if (!(target >= 4 && target <= 9) || !(hours >= 1 && hours <= 60)) {
      throw new ApiError(400, "目标分数应合理，每周学习时间应在 1-60 小时之间。");
    }
    state.profile = {
      ...state.profile,
      targetScore: target,
      currentScore: current,
      examDate: examDate || null,
      weeklyHours: hours,
    };
    saveState();
    return { status: 200, data: { ok: true, profile: { ...state.profile } } };
  }
  if (path === "/api/onboarding" && method === "PUT") {
    const target = Number(body.targetScore);
    const examDate = String(body.examDate || "").trim();
    const validDate =
      /^\d{4}-\d{2}-\d{2}$/.test(examDate) && !Number.isNaN(Date.parse(`${examDate}T00:00:00Z`));
    if (!(target >= 4 && target <= 9) || !validDate || examDate < nowIso().slice(0, 10)) {
      throw new ApiError(400, "请填写 4 至 9 分的考试目标，以及今天或之后的考试日期。");
    }
    state.profile = { ...state.profile, targetScore: target, examDate, profileCompleted: true };
    saveState();
    return {
      status: 200,
      data: {
        ok: true,
        user: localUser(),
        profile: { targetScore: target, examDate, profileCompleted: true },
      },
    };
  }
  if (path === "/api/account" && method === "PUT") {
    const displayName = String(body.displayName || "").trim();
    if (displayName.length < 2 || displayName.length > 40) {
      throw new ApiError(400, "称呼应为 2 至 40 个字。");
    }
    state.profile.displayName = displayName;
    saveState();
    return { status: 200, data: { ok: true, user: localUser() } };
  }
  if (path === "/api/account/export" && method === "GET") {
    return {
      status: 200,
      data: {
        ok: true,
        exportedAt: nowIso(),
        storage: "browser-local",
        profile: { ...state.profile },
        reviewCases: structuredClone(state.reviewCases),
        notebookEntries: structuredClone(state.notebookEntries),
        coachSessions: structuredClone(state.coachSessions),
        tasks: structuredClone(state.tasks),
        historyRecords: structuredClone(state.historyRecords),
      },
    };
  }
  if (path === "/api/account/learning-data" && method === "DELETE") {
    state.reviewCases = [];
    state.notebookEntries = [];
    state.coachSessions = [];
    state.tasks = [];
    state.historyRecords = [];
    state.nextIds = { reviewCase: 1, message: 1, notebook: 1, coach: 1, task: 1 };
    saveState();
    return { status: 200, data: { ok: true } };
  }

  if (path === "/api/learning-overview" && method === "GET") {
    return { status: 200, data: { ok: true, ...learningOverview() } };
  }
  if (path === "/api/history" && method === "GET") {
    return { status: 200, data: { ok: true, ...historySummary() } };
  }

  if (path === "/api/review-cases" && method === "GET") {
    return {
      status: 200,
      data: {
        ok: true,
        cases: sortedCases().map(reviewSummary),
        notebooks: sortedNotebook(),
      },
    };
  }
  if (path === "/api/review-cases" && method === "POST") {
    const passage = String(body.passage || "").trim().slice(0, 50_000);
    const prompt = String(body.prompt || "").trim().slice(0, 5000);
    const userAnswer = String(body.userAnswer || "").trim().slice(0, 1000);
    const correctAnswer = String(body.correctAnswer || "").trim().slice(0, 1000);
    if (passage.length < 30 || prompt.length < 3 || !userAnswer || !correctAnswer) {
      throw new ApiError(400, "请至少提供原文、题目、你的答案和正确答案。");
    }
    const title = String(body.title || prompt.slice(0, 70)).trim().slice(0, 160);
    const options = parseReviewOptions(body.options);
    const reviewInput = {
      questionType: REVIEW_TYPES.has(body.questionType) ? body.questionType : "",
      passage,
      prompt,
      options,
      userAnswer,
      correctAnswer,
    };
    const questionType = resolveReviewQuestionType(reviewInput);
    const baseline = reviewBaseline({ ...reviewInput, questionType });
    const item = {
      id: nextId("reviewCase"),
      title,
      questionType,
      passage,
      prompt,
      options,
      userAnswer,
      correctAnswer,
      initialThought: String(body.initialThought || "").trim().slice(0, 3000),
      state: initialReviewState({ ...reviewInput, questionType }),
      status: "clarifying",
      issue: null,
      issueLabel: null,
      messages: [
        {
          id: nextId("message"),
          role: "assistant",
          content: baseline.initialQuestion,
          metadata: {
            sources: ["阅读复盘｜先取证，再归因"],
            suggestions: [],
            baselineCode: baseline.code,
          },
          createdAt: nowIso(),
        },
      ],
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };
    state.reviewCases.push(item);
    saveState();
    return { status: 201, data: { ok: true, reviewCase: structuredClone(item) } };
  }

  const reviewCaseMatch = path.match(/^\/api\/review-cases\/(\d+)$/);
  if (reviewCaseMatch && method === "GET") {
    const item = state.reviewCases.find((entry) => entry.id === Number(reviewCaseMatch[1]));
    if (!item) throw new ApiError(404, "复盘记录不存在。");
    if (repairReviewCaseType(item)) saveState();
    return { status: 200, data: { ok: true, reviewCase: structuredClone(item) } };
  }

  const reviewMessageMatch = path.match(/^\/api\/review-cases\/(\d+)\/messages$/);
  if (reviewMessageMatch && method === "POST") {
    const item = state.reviewCases.find((entry) => entry.id === Number(reviewMessageMatch[1]));
    if (!item) throw new ApiError(404, "复盘记录不存在。");
    repairReviewCaseType(item);
    const message = String(body.message || "").trim().slice(0, 4000);
    if (!message) throw new ApiError(400, "请先写下你当时的想法或下一步。");
    const review = {
      questionType: item.questionType,
      passage: item.passage,
      prompt: item.prompt,
      options: item.options,
      userAnswer: item.userAnswer,
      correctAnswer: item.correctAnswer,
    };
    const next = advanceReviewConversation({
      review,
      state: structuredClone(item.state),
      message,
    });
    item.questionType = next.state.questionType;
    const notebookAdded = [];
    for (const command of parseNotebookCommands(message, review)) {
      const saved = addNotebookEntry({ ...command, sourceCaseId: item.id });
      if (saved) notebookAdded.push(saved);
    }
    const createdAt = nowIso();
    item.messages.push({
      id: nextId("message"),
      role: "user",
      content: message,
      metadata: { notebookAdded },
      createdAt,
    });
    item.messages.push({
      id: nextId("message"),
      role: "assistant",
      content: next.reply,
      metadata: {
        issue: next.issue,
        issueLabel: next.issueLabel,
        sources: next.sources || [],
        selfCheck: next.selfCheck || "",
        suggestions: next.suggestions || [],
        modelUsed: false,
        modelFallback: false,
      },
      createdAt: nowIso(),
    });
    item.state = next.state;
    item.status =
      next.state.phase === "confirmed"
        ? "confirmed"
        : next.state.issue
          ? "needs_confirmation"
          : "clarifying";
    item.issue = next.issue || item.issue;
    item.issueLabel = next.issueLabel || item.issueLabel;
    item.updatedAt = nowIso();
    saveState();
    return {
      status: 200,
      data: { ok: true, reviewCase: structuredClone(item), notebookAdded },
    };
  }

  if (path === "/api/notebooks" && method === "GET") {
    return { status: 200, data: { ok: true, entries: sortedNotebook() } };
  }
  if (path === "/api/notebooks" && method === "POST") {
    const saved = addNotebookEntry(body);
    if (!saved) throw new ApiError(400, "请填写需要记录的词或表达。");
    saveState();
    return { status: 201, data: { ok: true, entry: saved } };
  }
  const notebookMatch = path.match(/^\/api\/notebooks\/(\d+)$/);
  if (notebookMatch && method === "DELETE") {
    const index = state.notebookEntries.findIndex((entry) => entry.id === Number(notebookMatch[1]));
    if (index < 0) throw new ApiError(404, "笔记不存在。");
    state.notebookEntries.splice(index, 1);
    saveState();
    return { status: 200, data: { ok: true } };
  }

  if (path === "/api/coach" && method === "GET") {
    const session = state.coachSessions.at(-1) || null;
    let reply = null;
    if (session) {
      const recovered = advanceCoach(structuredClone(session.state), "");
      if (JSON.stringify(recovered.state) !== JSON.stringify(session.state)) {
        session.state = recovered.state;
        saveState();
      }
      reply = recovered.reply;
    }
    return {
      status: 200,
      data: {
        ok: true,
        hasSession: Boolean(session),
        session: session ? coachPayload(session) : null,
        reply,
        history: historyProfile(state.historyRecords),
      },
    };
  }
  if (path === "/api/coach/start" && method === "POST") {
    const coachState = initialCoachState({ profile: { ...state.profile } });
    const session = {
      id: nextId("coach"),
      state: coachState,
      plan: null,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };
    state.coachSessions.push(session);
    saveState();
    return {
      status: 201,
      data: {
        ok: true,
        session: coachPayload(session),
        reply: coachQuestion(structuredClone(coachState)),
      },
    };
  }
  if (path === "/api/coach/message" && method === "POST") {
    const session = state.coachSessions.find((entry) => entry.id === Number(body.sessionId));
    if (!session) throw new ApiError(404, "教练会话不存在。");
    if (session.state.completed) {
      return {
        status: 200,
        data: {
          ok: true,
          session: coachPayload(session),
          reply: "这一轮计划已经生成。若情况发生变化，请新建一轮教练对话。",
        },
      };
    }
    const recovered = advanceCoach(structuredClone(session.state), "");
    const next = advanceCoach(recovered.state, String(body.message || ""));
    session.state = next.state;
    if (session.state.completed && session.state.priorityConfirmed && !session.plan) {
      session.plan = buildCoachPlan(
        structuredClone(session.state),
        historyProfile(state.historyRecords),
      );
      state.profile.currentScore = session.state.currentScore;
      if (session.state.targetScore != null) state.profile.targetScore = session.state.targetScore;
      if (/^\d{4}-\d{2}-\d{2}$/.test(session.state.examText || "")) {
        state.profile.examDate = session.state.examText;
      }
      if (session.state.weeklyHours) state.profile.weeklyHours = session.state.weeklyHours;
      for (const task of session.plan.tasks || []) {
        state.tasks.push({
          id: nextId("task"),
          type: task.type,
          title: task.title,
          description: task.description,
          dueDate: dateOnly(task.dueInDays || 0),
          status: "pending",
          createdAt: nowIso(),
        });
      }
    }
    session.updatedAt = nowIso();
    saveState();
    return {
      status: 200,
      data: { ok: true, session: coachPayload(session), reply: next.reply },
    };
  }

  if (path === "/api/tasks" && method === "GET") {
    return { status: 200, data: { ok: true, tasks: structuredClone(state.tasks) } };
  }
  const taskMatch = path.match(/^\/api\/tasks\/(\d+)$/);
  if (taskMatch && method === "PATCH") {
    const task = state.tasks.find((entry) => entry.id === Number(taskMatch[1]));
    if (!task) throw new ApiError(404, "任务不存在。");
    task.status = body.status === "completed" ? "completed" : "pending";
    task.completedAt = task.status === "completed" ? nowIso() : null;
    saveState();
    return { status: 200, data: { ok: true } };
  }

  throw new ApiError(404, "当前分享版不支持此功能。");
}

const nativeFetch = window.fetch.bind(window);
window.__IELTS_LOCAL_MODE__ = true;
window.__IELTS_LOCAL_STORAGE_AVAILABLE__ = storageAvailable;
window.fetch = async (input, init = {}) => {
  const rawUrl = typeof input === "string" ? input : input.url;
  const url = new URL(rawUrl, window.location.href);
  if (!url.pathname.startsWith("/api/")) return nativeFetch(input, init);
  const method = String(init.method || (typeof input === "string" ? "GET" : input.method) || "GET").toUpperCase();
  let body = {};
  if (init.body) {
    try {
      body = JSON.parse(String(init.body));
    } catch {
      body = {};
    }
  }
  try {
    const result = await route(url.pathname, method, body);
    return new Response(JSON.stringify(result.data), {
      status: result.status,
      headers: { "Content-Type": "application/json; charset=utf-8" },
    });
  } catch (error) {
    const status = error instanceof ApiError ? error.status : 500;
    const message = error instanceof ApiError ? error.message : "本地数据读取失败，请刷新后重试。";
    return new Response(JSON.stringify({ ok: false, error: message }), {
      status,
      headers: { "Content-Type": "application/json; charset=utf-8" },
    });
  }
};

await import("./app.js?v=e5216e7485d9");
