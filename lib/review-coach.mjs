import { coachingMethodFor } from "./coach.mjs";

const TYPE_FAMILY = {
  sentence_completion: "completion",
  summary_no_options: "completion",
  summary_with_options: "completion",
  notes_table: "completion",
  flow_diagram: "completion",
  tfng: "judgment",
  ynng: "judgment",
  mcq_single: "choice",
  mcq_multiple: "choice",
  matching_information: "matching",
  matching_headings: "matching",
  matching_features: "matching",
  matching_sentence_endings: "matching",
  short_answer: "short_answer",
  other: "completion",
};

const TYPE_LABELS = {
  sentence_completion: "句子/摘要/表格填空",
  tfng: "TRUE / FALSE / NOT GIVEN",
  ynng: "YES / NO / NOT GIVEN",
  mcq_single: "单项选择题",
  mcq_multiple: "多项选择题",
  matching_information: "段落信息匹配",
  matching_headings: "标题匹配",
  matching_features: "人物/特征匹配",
  matching_sentence_endings: "句子结尾匹配",
  short_answer: "简答题",
  other: "其他阅读题",
};

const ISSUE_RULES = [
  {
    issue: "vocabulary",
    label: "生词或句意理解阻碍",
    pattern:
      /不认识|生词|单词不|单词.{0,6}(?:没|没有|未)(?:记住|记)|词汇不|不知道.*意思|看不懂|读不懂|没记住|忘词|词义/,
    explanation: "你可能没有识别题干、证据句或选项中的核心词，导致后续关系无法建立。",
    nextQuestion: "先别把它归成粗心。回到原句，你最卡的是哪个词或哪段表达？如果没有它，整句你能读懂吗？",
    sources: ["Lesson 1｜预判词性和词义方向", "阅读538考点词｜词义与命题替换"],
  },
  {
    issue: "synonym",
    label: "同义替换未识别",
    pattern:
      /同义替换|同替|替换.{0,4}(?:没|未)|换了.{0,6}词|意思一样|换了说法|(?:没|未)(?:看出|识别|发现).{0,8}(?:改写|替换)/,
    explanation: "你很可能已经找到了相关区域，但没有把题干或选项与原文改写表达连起来。",
    nextQuestion: "请分别写出题干里的表达和原文里的表达，再说说为什么这两个说法承担的信息相同。",
    sources: ["Lesson 1｜定位词与两点定位", "阅读538考点词｜命题替换"],
  },
  {
    issue: "targeting",
    label: "定位步骤未形成",
    pattern: /没找到|找不到|定位错|定位不到|定错位置|搜不到|在哪里/,
    explanation: "问题首先出现在锁定答案区域，而不是最后的选项判断。",
    nextQuestion: "下次你会选哪两个定位点？一个是主体或特殊词，另一个会是时间、空间、动作方向、情感还是逻辑？",
    sources: ["Lesson 1｜定位词优先级", "Lesson 2｜定位是前提"],
  },
  {
    issue: "logic",
    label: "逻辑、命题或关系判断未掌握",
    pattern: /FALSE|NOT GIVEN|TFNG|判断错|不会判断|因果|逻辑|关系|比较|绝对|范围|主旨|以偏概全|答非所问/,
    explanation: "定位后还需要完整核对题目命题；当前缺口更可能在关系、限定或证据判断。",
    nextQuestion: "回到你选择的答案，你能指出与它对应的直接证据吗？如果是 NOT GIVEN，具体缺少的是定位、考点还是关系？",
    sources: ["Lesson 2｜判断题四步与六大考点", "Lesson 2｜五类错误选项", "Lesson 3｜段落主旨与信息匹配"],
  },
  {
    issue: "method",
    label: "做题步骤尚未形成",
    pattern: /方法|不会做|不知道怎么做|步骤|没掌握|总是错|每次都错|做题思路/,
    explanation: "你目前更像没有固定一套可重复的做题动作，单靠多做题很难自动形成。",
    nextQuestion: "我们先把动作缩小到一道题。下次看到这类题，你准备按哪三步做？只能写三个可检查的动作。",
    sources: ["Lesson 1｜划—预—找—抄—查", "Lesson 2｜判断与选择固定步骤", "Lesson 3｜匹配题步骤"],
  },
  {
    issue: "execution",
    label: "限时执行或检查环节不足",
    pattern: /时间|来不及|太急|粗心|检查|赶时间|做不完/,
    explanation: "方法可能已经掌握，但限时下没有执行完关键检查动作。",
    nextQuestion: "如果只留最后 10 秒检查这道题，你最先检查题干限定、原文证据还是选项同义替换？为什么？",
    sources: ["Lesson 1｜查：拼写、字数、句意、逻辑", "Lesson 2｜循证是根本"],
  },
];

export function reviewBaseline({ questionType = "other" }) {
  const family = TYPE_FAMILY[questionType] || "completion";
  const defaultCode = {
    completion: "C03",
    judgment: "J13",
    choice: "S01",
    matching: "M01",
    short_answer: "A01",
  }[family];
  const method = coachingMethodFor(defaultCode, family);
  return {
    code: defaultCode,
    family,
    typeLabel: TYPE_LABELS[questionType] || TYPE_LABELS.other,
    method,
    initialQuestion:
      family === "judgment"
        ? "先不急着给某个词贴上“粗心”标签。请回忆你做这道题的过程：是没定位到、没看出同义替换、读不懂句子，还是定位后没有核实完整命题和限定？"
        : family === "matching"
          ? "先不直接下结论。你当时是没找到段落、找到了但没确认完整信息、把细节当成主旨，还是不确定自己为什么选错？"
          : "先不直接下结论。你当时卡在哪一步：找不到位置、看不懂词或句子、没识别同义替换、方法没有掌握，还是时间不够？请说一个最接近的真实过程。",
  };
}

export function initialReviewState(review) {
  const baseline = reviewBaseline(review);
  return {
    phase: "clarify",
    issue: null,
    issueLabel: null,
    confidence: 0.45,
    code: baseline.code,
    typeLabel: baseline.typeLabel,
    family: baseline.family,
    turns: 0,
  };
}

export function advanceReviewConversation({ review, state: inputState, message }) {
  const state = { ...inputState, turns: (inputState.turns || 0) + 1 };
  const text = String(message || "").trim();
  const matched = ISSUE_RULES.find((rule) => rule.pattern.test(text));
  if (matched) {
    state.issue = matched.issue;
    state.issueLabel = matched.label;
    state.confidence = Math.min(0.86, 0.68 + state.turns * 0.04);
    state.phase = "verify_next_step";
  }
  const family = TYPE_FAMILY[review.questionType] || "completion";
  const method = coachingMethodFor(state.code, family);

  if (matched) {
    return {
      state,
      issue: matched.issue,
      issueLabel: matched.label,
      reply: [
        `从你的描述看，当前更可能是“${matched.label}”，但还不是最终结论。${matched.explanation}`,
        `针对这类问题，下一次固定按这个顺序：${method.steps.join(" → ")}`,
        `现在用你自己的话回答：${matched.nextQuestion}`,
      ].join("\n\n"),
      sources: [...matched.sources],
      selfCheck: method.check,
      suggestions: notebookSuggestions(review, matched.issue),
    };
  }

  if (state.phase === "verify_next_step" && /下次|准备|我会|先|下一步|改进/.test(text)) {
    state.phase = "confirmed";
    return {
      state,
      issue: state.issue,
      issueLabel: state.issueLabel,
      reply: `这个下一步可以验收。以后做到同类题时，先不看答案，按这句自查：${method.check}\n\n如果又出错，不要只记“粗心”，回来补充一条：这次是哪个检查动作没有执行。`,
      sources: ["复盘验收｜学生自己写出的检查动作"],
      selfCheck: method.check,
      suggestions: notebookSuggestions(review, state.issue),
    };
  }

  if (state.issue) {
    return {
      state,
      issue: state.issue,
      issueLabel: state.issueLabel,
      reply: `我暂时仍把“${state.issueLabel}”作为主要假设：${method.steps.join(" → ")}。\n\n请给出一个能观察的下一步，例如“下次我先圈出限定词，再回原文找第二处证据”。如果你发现另一个环节也卡住，也可以直接补充当时的真实过程。`,
      sources: method.sources,
      selfCheck: method.check,
      suggestions: notebookSuggestions(review, state.issue),
    };
  }

  return {
    state,
    issue: null,
    issueLabel: null,
    reply:
      "我还没听到足够具体的做题过程，所以不会只凭错误答案给你贴标签。选一个最接近的环节：没定位到、看不懂词或句、没识别同义替换、方法没有掌握，还是时间不够？",
    sources: ["阅读复盘｜先取证，再归因"],
    selfCheck: method.check,
    suggestions: notebookSuggestions(review, null),
  };
}

export function notebookSuggestions(review, issue) {
  const suggestions = [];
  const wrong = String(review.userAnswer || "").trim();
  const correct = String(review.correctAnswer || "").trim();
  const shortTerm = (value) => value.length >= 2 && value.length <= 48 && !/^[a-j]$/i.test(value);
  if (issue === "vocabulary") {
    if (shortTerm(wrong)) {
      suggestions.push({
        kind: "vocabulary",
        term: wrong,
        note: `本次错误答案。结合原句重新确认词义和它在句中的角色。`,
      });
    }
    if (shortTerm(correct) && correct !== wrong) {
      suggestions.push({
        kind: "vocabulary",
        term: correct,
        note: `本题答案表达。不要只记中文，连同原文证据句一起复习。`,
      });
    }
  }
  if (issue === "synonym" && shortTerm(wrong) && shortTerm(correct) && wrong !== correct) {
    suggestions.push({
      kind: "synonym",
      term: wrong,
      note: `本次混淆表达；需要回到原文补全它真正对应的表达，再与 ${correct} 对比。`,
    });
  }
  return suggestions;
}

export function parseNotebookCommands(message, review) {
  const text = String(message || "").trim();
  const word = text.match(/把(?<term>.{1,48}?)(?:加入|记入|写进|放进)单词本/);
  if (word?.groups?.term) {
    return [
      {
        kind: "vocabulary",
        term: word.groups.term.trim(),
        note: `来自阅读复盘：${String(review.prompt || "").slice(0, 100)}`,
      },
    ];
  }
  const synonym = text.match(
    /(?:加入|记入|写进|放进)同义替换本?[：:]?\s*(?<left>.{1,80}?)\s*(?:=|→|对应|替换为)\s*(?<right>.{1,80})$/,
  );
  if (synonym?.groups?.left && synonym?.groups?.right) {
    return [
      {
        kind: "synonym",
        term: synonym.groups.left.trim(),
        note: `对应：${synonym.groups.right.trim()}`,
      },
    ];
  }
  return [];
}
