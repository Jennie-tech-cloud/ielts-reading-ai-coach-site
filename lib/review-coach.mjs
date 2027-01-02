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

const TYPE_DEFAULT_CODE = {
  sentence_completion: "C03",
  summary_no_options: "C03",
  summary_with_options: "C13",
  notes_table: "C03",
  flow_diagram: "C03",
  tfng: "J13",
  ynng: "J12",
  mcq_single: "S01",
  mcq_multiple: "S02",
  matching_information: "M01",
  matching_headings: "M04",
  matching_features: "M07",
  matching_sentence_endings: "M09",
  short_answer: "A01",
  other: "C03",
};

const ISSUE_RULES = [
  {
    issue: "vocabulary",
    label: "生词或句意理解阻碍",
    pattern:
      /不认识|生词|单词不|单词.{0,6}(?:没|没有|未)(?:记住|记)|词汇不|不知道.*意思|看不懂|读不懂|没记住|忘词|词义/,
    explanation: "你可能没有识别题干、证据句或选项中的核心词，导致后续关系无法建立。",
    sources: ["Lesson 1｜预判词性和词义方向", "阅读538考点词｜词义与命题替换"],
  },
  {
    issue: "synonym",
    label: "同义替换未识别",
    pattern:
      /同义替换|同替|替换.{0,4}(?:没|未)|换了.{0,6}词|意思一样|换了说法|(?:没|未)(?:看出|识别|发现).{0,8}(?:改写|替换)/,
    explanation: "你很可能已经找到了相关区域，但没有把题干或选项与原文改写表达连起来。",
    sources: ["Lesson 1｜定位词与两点定位", "阅读538考点词｜命题替换"],
  },
  {
    issue: "targeting",
    label: "定位步骤未形成",
    pattern: /没找到|找不到|定位错|定位不到|定错位置|搜不到|在哪里/,
    explanation: "问题首先出现在锁定答案区域，而不是最后的选项判断。",
    sources: ["Lesson 1｜定位词优先级", "Lesson 2｜定位是前提"],
  },
  {
    issue: "logic",
    label: "逻辑、命题或关系判断未掌握",
    pattern:
      /FALSE|NOT GIVEN|TFNG|判断错|不会判断|因果|逻辑|关系|比较|绝对|范围|主旨|以偏概全|答非所问|干扰项|排除不了|选错|选到.{0,4}错|只.{0,5}(?:相同词|熟悉词|看着像|表面词)|先看选项|选项.{0,12}(?:主体|范围|程度|方向|因果|答非所问)/,
    explanation: "定位后还需要完整核对题目命题；当前缺口更可能在关系、限定或证据判断。",
    sources: ["Lesson 2｜判断题四步与六大考点", "Lesson 2｜五类错误选项", "Lesson 3｜段落主旨与信息匹配"],
  },
  {
    issue: "method",
    label: "做题步骤尚未形成",
    pattern: /方法|不会做|不知道怎么做|步骤|没掌握|总是错|每次都错|做题思路/,
    explanation: "你目前更像没有固定一套可重复的做题动作，单靠多做题很难自动形成。",
    sources: ["Lesson 1｜划—预—找—抄—查", "Lesson 2｜判断与选择固定步骤", "Lesson 3｜匹配题步骤"],
  },
  {
    issue: "execution",
    label: "限时执行或检查环节不足",
    pattern: /时间|来不及|太急|粗心|检查|赶时间|做不完/,
    explanation: "方法可能已经掌握，但限时下没有执行完关键检查动作。",
    sources: ["Lesson 1｜查：拼写、字数、句意、逻辑", "Lesson 2｜循证是根本"],
  },
];

const FAMILY_INITIAL_QUESTIONS = {
  choice:
    "先回到这道选择题。你当时卡在哪一步：没看清题干要问什么、没定位到原文、找到了但没先在原文里概括答案、只凭相同词匹配选项，还是最后两个选项排除不了？",
  judgment:
    "先回到这道判断题。你当时是没定位到、没看出同义替换、读不懂核心命题，还是找到证据后没有核对完整关系与限定？",
  matching:
    "先回到这道匹配题。你当时是没判断要回原文找哪类信息、找不到对应段落或人物、把细节当成主旨或完整观点，还是配对时只核对了一端？",
  completion:
    "先回到这道填空题。你当时是没看清字数和来源限制、没预判空格要填什么、没定位到、选了一个相邻词，还是最后没有检查词性与整句逻辑？",
  short_answer:
    "先回到这道简答题。你当时是没看清问词和字数限制、没定位到答案句、答成了另一个信息角色，还是抄写时改变了原文原词？",
};

const FAMILY_PROBES = {
  choice: {
    vocabulary: [
      "是题干、原文证据句，还是两个选项里的词不认识？先只看最关键的词：它如果不认识，会不会改变选项的主体、范围或方向？",
      "这个词在原文句子中承担什么角色？先判断它是动作、对象、限定还是逻辑词，再决定它是不是真的影响选项判断。",
    ],
    synonym: [
      "你当时是先读原文、用自己的话概括答案，再去看选项；还是看到某个选项像原文就直接选？",
      "请只写两组对应：题干要问什么，对应原文哪层意思；正确选项用了什么改写，最像原文的错误选项又改掉了哪一点？",
    ],
    targeting: [
      "你是没读懂题干要回原文找什么，还是读懂题干后找不到对应段落？先判断卡在题干任务还是原文定位。",
      "下一次你准备从题干拿哪两个意义点定位？一个是主体或特殊词，另一个可以是时间、对象、动作方向、因果还是比较？",
    ],
    logic: [
      "最后两个选项里，你没能排除的那一项，究竟改了主体、范围、因果、程度，还是只在回答另一个问题？",
      "先不要凭哪个选项更像原文。把正确选项和干扰项各写成一句原文命题，再指出干扰项多了、少了或反了哪一层。",
    ],
    method: [
      "下次做单选题，请先写出三个能检查的动作：题干到底问什么、原文怎样概括答案、最后一个干扰项为什么被排除。",
      "你已经知道要做对，还缺哪一步固定动作？请从“读题干任务、先从原文概括、逐项排除干扰”里选一个现在最不稳的。",
    ],
    execution: [
      "时间紧时，你最先省略的是读清题干、回原文核对，还是排除干扰项？先定位被压缩的动作。",
      "如果只留 15 秒收口，你会先用哪句证据确认正确项，再说出哪一点使最强干扰项不成立？",
    ],
  },
  judgment: {
    vocabulary: [
      "最关键的未知词是在主干、否定或限定位置，还是只在例子和修饰里？它变了以后，TRUE、FALSE、NOT GIVEN 的答案会不会跟着变？",
      "先判断这个词承担的是主体、动作、范围还是逻辑，再查词义；请说明它为什么会影响完整命题。",
    ],
    synonym: [
      "题干里的哪个完整说法对应原文哪一层意思？请分别写出两段话，再说它们同向、反向，还是只相关。",
      "你当时是找到了同义替换就立刻下结论，还是把替换放回完整命题核对？",
    ],
    targeting: [
      "题干里哪两个点能带你定位？请分别指出一个主体或特殊词，以及一个时间、动作方向、比较、因果或限定。",
      "如果只凭一个重复词会定位错，你准备补哪个意义点作为第二个定位点？",
    ],
    logic: [
      "你选错的那一项，是漏看了比较或因果、把绝对限定放宽，还是把“没有反证”误当成“信息足够”？",
      "如果选 FALSE 或 NO，你能抄出哪一句直接相反的证据？如果选 NOT GIVEN，具体缺的是定位、考点还是那条关系？",
    ],
    method: [
      "下次做判断题，请只写出四个动作：还原完整命题、圈考点、找最小证据、判断同向、反向还是未建立。",
      "你最容易漏的是把题干缩成完整关系，还是回原文逐点核对？先选一个，给它配一个可检查动作。",
    ],
    execution: [
      "时间不够时，你最先放弃的是核对主体、比较方向、绝对限定，还是区分 FALSE 与 NOT GIVEN？",
      "如果只剩 15 秒，你准备用哪一句短文检查完整命题，而不是再通读整段？",
    ],
  },
  matching: {
    vocabulary: [
      "题干里哪个词决定你要找的是例子、原因、结果、变化、定义还是观点？先判断这个词的功能，再查词义。",
      "这个词如果不认识，对应信息还会不会找错？请把核心功能词和周围例子分开。",
    ],
    synonym: [
      "题干用了什么改写来描述原文信息，而你当时是不是只找了相同名词？请指出一组可能的同义表达。",
      "找到候选段落后，你核对的是重复词，还是它完整承担了题干要求的信息功能？",
    ],
    targeting: [
      "回原文前，你能预测要找的信息大致长什么样吗？请说它是数字、例子、因果、比较、定义、问题、变化还是结论。",
      "你当时是没预测证据形态，还是预测了却不知道去哪里扫？先说清卡在哪一个动作。",
    ],
    logic: [
      "你选的段落或人物，是只出现了相同词，还是完整承担了题干信息或观点？还差主体、动作、因果或范围中的哪一点？",
      "如果是标题匹配，这个选项能覆盖整段主干，还是只覆盖一个例子？如果是信息匹配，它回答的是同一项功能吗？",
    ],
    method: [
      "下次做匹配题，请先预测原文证据的形态，再找候选，最后核对完整命题；你能把这三步写成可检查动作吗？",
      "你最容易跳过的是预测证据、检查上下文，还是核对整段或整个人物的观点？先选一个。",
    ],
    execution: [
      "时间紧时，你是逐段全文精读太慢，还是匆忙凭重复词配对？这两个问题需要不同的提速动作。",
      "你准备用哪两个意义点确认一个候选，再决定继续还是先跳过？",
    ],
  },
  completion: {
    vocabulary: [
      "题干或原文中，哪个词不认识会让你无法判断空格要填什么？你能否先判断它需要人物、动作、结果、原因还是特征？",
      "先判断这个词在句中的作用，再查词义；它如果不影响空格角色，是否可以先跳过？",
    ],
    synonym: [
      "题干用了什么改写表达，对应原文的哪一个小片段？请只写这两组对应，不整句翻译。",
      "你当时是没看出同义替换，还是看出了但没有检查它是不是空格要求的词性、角色和逻辑？",
    ],
    targeting: [
      "你当时用了哪两个意义点定位？如果只用了重复词，第二个能改成动作、时间、方向、因果还是对象吗？",
      "空格前后的限制中，哪一个本该帮你定位或排除相邻词，却被漏掉了？",
    ],
    logic: [
      "填回来的词在句中承担的是人物、动作、结果、原因还是特征？把答案填回去后，整句角色和逻辑都成立吗？",
      "你选的是相邻但角色不对的词，还是忽略了因果方向、词性或范围限制？",
    ],
    method: [
      "下次做填空题，请把“划、预、找、抄、查”各配一个能检查的动作；先挑你觉得最容易漏的三个。",
      "你现在最不稳的是预判空格、用两个意义点定位，还是最后的词性、字数和逻辑检查？",
    ],
    execution: [
      "时间不够时，你最先省略的是字数要求、空格预判、定位还是抄写后的复查？",
      "如果只剩 10 秒收口，你会依次核对字数、原文原词、词性和整句逻辑中的哪两项？",
    ],
  },
  short_answer: {
    vocabulary: [
      "问词和答案句里，哪个词决定你要找人物、时间、地点、原因还是方式？先判断答案角色，再决定要不要查词。",
      "这个未知词如果变了，答案类型和字数会不会改变？先分清核心词和修饰。",
    ],
    synonym: [
      "题干问词对应原文哪种表达？你是没看出同义替换，还是找到了但没有按问词选对原文原词？",
      "请写出题干问的是什么，以及原文哪几个原词直接回答了它。",
    ],
    targeting: [
      "你先圈了哪个问词和特殊定位点？为什么它会带你去答案句而不是只出现相同词的无关句？",
      "你当时没找到的是定位句，还是找到后不知道剪哪一段原词？",
    ],
    logic: [
      "你的答案有没有直接回答 who、what、when、where、why 或 how？它是不是答成了题干的另一个角色？",
      "把答案放回问题中，它是否满足问词、单位、词数和原文原词要求？",
    ],
    method: [
      "下次做简答题，请写出三个动作：圈问词和字数、定位答案句、抄原文原词并核对单位。",
      "你最常漏的是问词、字数限制还是抄原文原词？给这个动作配一个最终检查。",
    ],
    execution: [
      "时间紧时，你最先漏掉的是问词、字数限制还是抄写检查？",
      "如果只剩 10 秒，你会先检查答案类型、原词还是超出字数中的哪两项？",
    ],
  },
};

const CHOICE_EXPLANATION = {
  vocabulary:
    "选项或证据句中的核心词没有识别，导致你无法比较选项和原文是否在说同一件事。",
  synonym:
    "你可能找到了相关原文，但没有先在原文里概括答案，再把正确选项的改写和干扰项的变形逐项对上。",
  targeting:
    "问题首先出在题干任务或原文范围没有锁住；这时直接比较选项，很容易被表面相似的词带走。",
  logic:
    "你很可能已经落到相关选项附近，但没有用证据排除干扰项：它可能回答另一个问题、扩大范围、颠倒关系、无依据或只对一半。",
  method:
    "当前更像缺少固定的选择题动作，单凭“读起来像不像”选答案，很难稳定区分正确项和最强干扰项。",
  execution:
    "方法可能知道，但限时下没有留下回原文核对和排除最强干扰项的动作。",
};

function reviewInput(review) {
  return typeof review === "string" ? { questionType: review } : review || {};
}

function choiceEvidence(review) {
  const prompt = String(review.prompt || "");
  const options = Array.isArray(review.options) ? review.options.filter(Boolean) : [];
  const answers = `${review.userAnswer || ""} ${review.correctAnswer || ""}`;
  const promptLabels = new Set(
    [...prompt.matchAll(/(?:^|[\s\n])[(\[]?([A-G])[).、:：\]]\s*\S/gim)].map((match) =>
      match[1].toUpperCase(),
    ),
  );
  const choiceInstruction =
    /which of the following|choose (?:the )?(?:correct|best|one|two|three)|select (?:the )?(?:correct|two|three)|multiple choice|【?选择题】?|单选题|多选题/i.test(
      prompt,
    );
  const answerLetters = String(review.correctAnswer || "")
    .toUpperCase()
    .match(/\b[A-G]\b/g);
  const strong =
    options.length >= 3 ||
    promptLabels.size >= 2 ||
    choiceInstruction ||
    (options.length >= 1 && answerLetters?.length);
  const multiple =
    /choose (?:two|three|2|3)|select (?:two|three|2|3)|two letters|three letters|which two|which three|多选题|选.{0,3}(?:两个|三个|两项|三项)/i.test(
      prompt,
    ) ||
    (Boolean(review.correctAnswer) &&
      (/[,，&]/.test(answers) ||
        /^[A-G]\s*[、,，]\s*[A-G][A-G\s,，、]*$/i.test(String(review.correctAnswer).trim())));
  return { strong, multiple };
}

export function inferReviewQuestionType(review) {
  const input = reviewInput(review);
  const selected = Object.hasOwn(TYPE_LABELS, input.questionType) ? input.questionType : "";
  const prompt = String(input.prompt || "");
  const options = Array.isArray(input.options) ? input.options : [];
  const combined = `${prompt}\n${options.join("\n")}\n${input.userAnswer || ""}\n${input.correctAnswer || ""}`;
  const tf = /\b(?:TRUE|FALSE|NOT\s*GIVEN|T\s*\/\s*F\s*\/\s*NG|TFNG)\b/i.test(combined);
  const yn = /\b(?:YES|NO|NOT\s*GIVEN|Y\s*\/\s*N\s*\/\s*NG|YNNG)\b/i.test(combined);
  const choice = choiceEvidence({ ...input, options });
  let inferred = null;

  if (tf && !yn) inferred = "tfng";
  else if (yn && !tf) inferred = "ynng";
  else if (
    /list of headings|choose (?:a|the) heading|heading for (?:each|the) paragraph|段落标题|标题匹配/i.test(
      combined,
    )
  ) {
    inferred = "matching_headings";
  } else if (
    /which paragraph contains|which paragraph mentions|paragraph information|段落信息匹配|信息匹配/i.test(
      combined,
    )
  ) {
    inferred = "matching_information";
  } else if (
    /match each (?:person|name|statement|feature)|which (?:person|researcher|scientist)|人物匹配|人名匹配|特征匹配|分类匹配/i.test(
      combined,
    )
  ) {
    inferred = "matching_features";
  } else if (/sentence endings?|句首句尾|句子结尾匹配|句子匹配/i.test(combined)) {
    inferred = "matching_sentence_endings";
  } else if (choice.strong) {
    inferred = choice.multiple ? "mcq_multiple" : "mcq_single";
  } else if (
    /complete (?:the )?(?:sentence|summary|notes?|table|flow)|no more than .*words|填空|摘要填空|完成句子|表格填空/i.test(
      combined,
    )
  ) {
    inferred = "sentence_completion";
  } else if (
    /answer the (?:following )?questions?|short answer|using no more than .*words|简答题/i.test(
      combined,
    )
  ) {
    inferred = "short_answer";
  }

  if (selected && selected !== "other") {
    const staleDefaultJudgment =
      ["tfng", "ynng"].includes(selected) &&
      inferred &&
      ["mcq_single", "mcq_multiple"].includes(inferred) &&
      !tf &&
      !yn;
    const multipleCorrection =
      selected === "mcq_single" && inferred === "mcq_multiple" && choice.multiple;
    if (staleDefaultJudgment || multipleCorrection) {
      return { type: inferred, inferred: true, previous: selected };
    }
    return { type: selected, inferred: false, previous: selected };
  }
  return { type: inferred || "other", inferred: Boolean(inferred), previous: selected || null };
}

export function resolveReviewQuestionType(review) {
  return inferReviewQuestionType(review).type;
}

function methodCodeFor(type, review) {
  if (type === "tfng") {
    return /\bFALSE\b|\bNOT\s*GIVEN\b/i.test(
      `${review.prompt || ""} ${review.userAnswer || ""} ${review.correctAnswer || ""}`,
    )
      ? "J13"
      : "J01";
  }
  return TYPE_DEFAULT_CODE[type] || "C03";
}

function issueLabelFor(family, issue, fallback) {
  if (family !== "choice") return fallback;
  return (
    {
      vocabulary: "选项或证据句的核心词未识别",
      synonym: "原文概括与选项匹配未完成",
      targeting: "题干任务或原文范围未锁定",
      logic: "干扰项或选项关系未排除",
      method: "选择题固定步骤未形成",
      execution: "限时下未完成干扰项排除",
    }[issue] || fallback
  );
}

function issueExplanationFor(family, issue, fallback) {
  return family === "choice" ? CHOICE_EXPLANATION[issue] : fallback;
}

function nextActionCommitment(text) {
  const value = String(text || "").trim();
  const future = /(?:下次|以后|下一次|再遇到|以后遇到)/.test(value);
  const concrete =
    /(?:我会|我要|准备|先把|先写|先圈|先读|先判断|先核对|再.{0,10}(?:核对|排除|写|查|定位)|最后.{0,10}(?:核对|排除|检查))/.test(
      value,
    );
  const sequence = /(?:先|首先).{2,}.{0,18}(?:再|然后|接着|最后).{2,}/s.test(value);
  return (future && concrete) || (value.length >= 14 && sequence);
}

function nextProbeFor(family, issue, index) {
  const probes = FAMILY_PROBES[family]?.[issue] || FAMILY_PROBES.completion[issue] || [];
  if (!probes.length) return "";
  return probes[Math.min(Math.max(index, 0), probes.length - 1)];
}

export function reviewBaseline(review) {
  const input = reviewInput(review);
  const inferred = inferReviewQuestionType(input);
  const questionType = inferred.type;
  const family = TYPE_FAMILY[questionType] || "completion";
  const code = methodCodeFor(questionType, input);
  const method = coachingMethodFor(code, family);
  return {
    code,
    family,
    questionType,
    typeLabel: TYPE_LABELS[questionType] || TYPE_LABELS.other,
    inferred: inferred.inferred,
    method,
    initialQuestion:
      questionType === "mcq_multiple"
        ? "先回到这道多选题。你当时是没确认要选几个、没找到共同证据区域、只验证了部分选项，还是被某个表面相似的选项带偏？"
        : FAMILY_INITIAL_QUESTIONS[family] || FAMILY_INITIAL_QUESTIONS.completion,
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
    questionType: baseline.questionType,
    turns: 0,
    probeIndex: 0,
    clarifyIndex: 0,
  };
}

export function advanceReviewConversation({ review, state: inputState, message }) {
  const text = String(message || "").trim();
  const inferred = inferReviewQuestionType(review);
  const resolvedType = inferred.type;
  const family = TYPE_FAMILY[resolvedType] || "completion";
  const code = methodCodeFor(resolvedType, review);
  const method = coachingMethodFor(code, family);
  const typeLabel = TYPE_LABELS[resolvedType] || TYPE_LABELS.other;
  const state = {
    ...initialReviewState({ ...review, questionType: resolvedType }),
    ...inputState,
    questionType: resolvedType,
    family,
    typeLabel,
    code,
    turns: (inputState.turns || 0) + 1,
  };
  const matched = ISSUE_RULES.find((rule) => rule.pattern.test(text));

  if (state.issue && state.phase === "verify_next_step" && nextActionCommitment(text)) {
    state.phase = "confirmed";
    return {
      state,
      issue: state.issue,
      issueLabel: state.issueLabel,
      reply: [
        `这个下一步可以验收。把它作为下一次的固定动作：“${text.slice(0, 180)}”。`,
        `放回这道${typeLabel}，完成后用这句自查：${method.check}`,
        "验收时换一道同类型新题，不看答案先完成这个动作；如果同类错误没有再出现，再把动作迁移到限时训练。",
      ].join("\n\n"),
      sources: [...new Set([...method.sources, "复盘验收｜学生自己写出的检查动作"])],
      selfCheck: method.check,
      methodSteps: method.steps,
      suggestions: notebookSuggestions(review, state.issue),
    };
  }

  if (matched) {
    const previousIssue = state.issue;
    const previousLabel = state.issueLabel;
    state.issue = matched.issue;
    state.issueLabel = issueLabelFor(family, matched.issue, matched.label);
    state.confidence = Math.min(0.86, 0.68 + state.turns * 0.04);
    state.phase = "verify_next_step";
    state.probeIndex = 1;
    const changed = previousIssue && previousIssue !== matched.issue;
    const explanation = issueExplanationFor(family, matched.issue, matched.explanation);
    const lead = changed
      ? `这条补充把优先判断从“${previousLabel}”调整到“${state.issueLabel}”。放到这道${typeLabel}里，${explanation}`
      : `从你的描述看，这道${typeLabel}目前更可能卡在“${state.issueLabel}”，但还不是最终结论。${explanation}`;
    return {
      state,
      issue: matched.issue,
      issueLabel: state.issueLabel,
      reply: [
        lead,
        `这道${typeLabel}下一次固定按这个顺序：${method.steps.join(" → ")}`,
        `现在只追问一个动作：${nextProbeFor(family, matched.issue, 0)}`,
      ].join("\n\n"),
      sources: [...new Set([...matched.sources, ...method.sources])],
      selfCheck: method.check,
      methodSteps: method.steps,
      suggestions: notebookSuggestions(review, matched.issue),
    };
  }

  if (state.issue) {
    const probeIndex = Math.max(1, Number(state.probeIndex) || 0);
    state.probeIndex = probeIndex + 1;
    return {
      state,
      issue: state.issue,
      issueLabel: state.issueLabel,
      reply: [
        `你补充的过程是：“${text.slice(0, 160)}”。这条信息仍支持先检查“${state.issueLabel}”，但还不足以确定是没尝试、做了却没完成，还是做到了但漏了核对。`,
        `下一层只确认一个动作：${nextProbeFor(family, state.issue, probeIndex)}`,
      ].join("\n\n"),
      sources: [...new Set([...method.sources, "复盘追问｜区分具体动作"])],
      selfCheck: method.check,
      methodSteps: method.steps,
      suggestions: notebookSuggestions(review, state.issue),
    };
  }

  const clarifyIndex = Math.max(0, Number(state.clarifyIndex) || 0);
  state.clarifyIndex = clarifyIndex + 1;
  const clarifyQuestion =
    clarifyIndex === 0
      ? FAMILY_INITIAL_QUESTIONS[family] || FAMILY_INITIAL_QUESTIONS.completion
      : nextProbeFor(family, "method", 0);
  return {
    state,
    issue: null,
    issueLabel: null,
    reply: [
      `我先不凭错误答案给这道${typeLabel}贴标签。你补充的“${text.slice(0, 160)}”还不足以区分具体发生在哪一步。`,
      clarifyQuestion,
    ].join("\n\n"),
    sources: ["阅读复盘｜先取证，再归因"],
    selfCheck: method.check,
    methodSteps: method.steps,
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
        note: "本次错误答案。结合原句重新确认词义和它在句中的角色。",
      });
    }
    if (shortTerm(correct) && correct !== wrong) {
      suggestions.push({
        kind: "vocabulary",
        term: correct,
        note: "本题答案表达。不要只记中文，连同原文证据句一起复习。",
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
