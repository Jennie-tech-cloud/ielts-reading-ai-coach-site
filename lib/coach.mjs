const COMPLETION_FOCUS =
  "填空题考的是：在字数与来源限制下，找到原文中与题干逻辑关系完全对应的原词。";
const JUDGMENT_FOCUS =
  "判断题考的是：题干整个命题与原文证据是否一致、矛盾，还是缺少必要信息。";

const METHOD_CARDS = {
  BLANK: {
    focus: "先完成判断，再谈技巧；空白题无法暴露定位、关系或判断中的具体缺口。",
    steps: ["读清题型与字数要求", "划出题干主体和限定", "先写出空格或选项的预期类型"],
    check: "我能否在作答前用一句话说出题目在问什么？",
    sources: ["Lesson 1｜划—预—找—抄—查"],
  },
  C01: {
    focus: "填空题首先考审题约束；答案再像原文，只要违反字数、来源或格式仍不得分。",
    steps: ["圈出 NO MORE THAN、FROM THE PASSAGE、LIST 等限制", "数清候选答案的词数", "核对拼写与来源"],
    check: "交卷前我是否逐项核对了字数、来源和拼写？",
    sources: ["Lesson 1｜划—预—找—抄—查"],
  },
  C03: {
    focus: COMPLETION_FOCUS,
    steps: [
      "划：圈出字数要求和特殊、低频、具体的定位词",
      "预：预判空格词性、词义方向及积极/消极、人物、工具等语义类别",
      "找：用主体与时空、动作方向、情感或逻辑两点定位",
      "抄：填写原文原词，不凭中文意思改写",
      "查：核对拼写、字数、整句意思和逻辑关系",
    ],
    check: "我的答案是否有原文原词和完整证据句，而不只是“意思差不多”？",
    sources: ["Lesson 1｜填空题步骤", "Lesson 1｜划定位词", "Lesson 1｜逻辑关系信号词"],
  },
  C07: {
    focus: "角色关系题考的是谁对谁做了什么，不能只凭熟词猜一个近义名词。",
    steps: ["拆出动作执行者、动作、对象", "判断空格承担哪一角色", "把候选词放回整句检查主谓宾与修饰"],
    check: "我能否指出原文中的执行者、动作和对象，并说明干扰词为何没有这个角色？",
    sources: ["Lesson 1｜两点定位与整句逻辑"],
  },
  C08: {
    focus: "逻辑方向题考的是原因、结果、条件、转折或举例中的哪一层，而不是相邻词义。",
    steps: ["圈出 however、therefore、because、for example 等信号词", "画出 A → B 的方向", "确认题目问的是原因、结果、例子还是转折后的信息"],
    check: "我画的箭头方向与原文信号词一致吗？",
    sources: ["Lesson 1｜方向一致/相反/因果/具体化/总结"],
  },
  C12: {
    focus: "无选项摘要考的是对一段逻辑的压缩，不是逐空孤立找词。",
    steps: ["先读摘要主干并预判段落范围", "每空先预判词性和逻辑角色", "用逻辑信号词找原文答案句", "回读整段摘要核对连贯性"],
    check: "把答案填回去后，整段摘要的逻辑是否通顺？",
    sources: ["Lesson 1｜概要填空", "Lesson 1｜逻辑关系信号词"],
  },
  C13: {
    focus: "有选项摘要同时考语义、词性、搭配和选项重复规则。",
    steps: ["先看是否有 NB 及可否重复选择", "预判空格范围并给选项按词性/语义归类", "用信号词定位比较原文与选项", "必要时向前后段落回找，最后检查搭配"],
    check: "我排除一个选项时，能同时说出它的词性、语义或逻辑哪一项不符吗？",
    sources: ["Lesson 1｜有选项 summary"],
  },
  J01: {
    focus: JUDGMENT_FOCUS,
    steps: ["划关键词，先把题干还原成主体—关系—对象—限定", "预判是非、比较、因果、绝对、数字或目的考点", "找定位句并允许指代跨句", "只有原文支持整个命题才选 TRUE/YES，直接冲突才选 FALSE/NO"],
    check: "我核对的是题干的完整命题，还是只看到了一个相同单词？",
    sources: ["Lesson 2｜判断题四步", "Lesson 2｜六大考点"],
  },
  J05: {
    focus: "否定和范围题考的是限定词具体修饰谁；all、only、every 或 not 不能被忽略。",
    steps: ["圈出绝对词或否定词", "确认它修饰的对象和范围", "比较原文是否覆盖同样范围和例外"],
    check: "我把限定词删掉后命题是否变宽或变窄？",
    sources: ["Lesson 2｜绝对考点", "Lesson 2｜FALSE/NG"],
  },
  J09: {
    focus: "因果判断题考因果关系及方向，事件先后出现不等于一个导致另一个。",
    steps: ["分别标出两个事件", "用 because、result in、as a result 等确认方向", "检查原文是否真的建立因果，还是仅并列/相关"],
    check: "原文的因果箭头是 A→B，还是题目把它反写成了 B→A？",
    sources: ["Lesson 2｜因果考点", "Lesson 1｜因果信号词"],
  },
  J11: {
    focus: "指代与归属判断题考观点或结果真正属于谁，不能把邻近人物的信息套到题干主体上。",
    steps: ["圈出题干主体", "回到 he/she/they/this 等指代的先行词", "确认陈述或研究结论的归属"],
    check: "证据句里的动作和结论，主语真的与题干主体一致吗？",
    sources: ["Lesson 2｜涉及指代常跨句", "Lesson 2｜多点定位"],
  },
  J12: {
    focus: "YES/NO/NOT GIVEN 比较作者或指定人物的观点，不是某个事实是否出现。",
    steps: ["识别题干是事实还是观点", "定位作者/指定人物的态度表达", "一致选 YES，明确反对选 NO，没有态度选 NOT GIVEN"],
    check: "我选的是作者立场，还是自己觉得这个事实合理？",
    sources: ["飞书阅读笔记｜作者观点判断"],
  },
  J13: {
    focus: "FALSE 与 NOT GIVEN 的区别是“有直接反证”还是“缺少必要信息”。",
    steps: ["先圈出题干考点", "找原文是否直接相反、互斥或不能共存", "找不到反证时，再指出缺少的是定位、考点还是关系"],
    check: "如果选 FALSE，我能否抄出直接矛盾证据；如果选 NG，我能否说出究竟缺什么？",
    sources: ["Lesson 2｜FALSE vs NG", "Lesson 2｜判断题难点表"],
  },
  J14: {
    focus: "NO 必须有作者或指定人物的明确反对；未表达态度不能强行选 NO。",
    steps: ["确认题干观点主体", "寻找明确的否定或反对表达", "区分“没说到”与“明确反对”"],
    check: "我的 NO 是否有作者态度证据，而不是凭常识推断？",
    sources: ["Lesson 2｜判断题总则"],
  },
  S01: {
    focus: "单选题考题干限定与原文关系，正确选项不一定词汇最像原文。",
    steps: ["划题干关键词并预判事实、例子还是主旨", "原文定位答案句，先自己概括再读选项", "用同义替换匹配正确项", "逐项排除答非所问、以偏概全、逻辑混乱、无中生有、内容矛盾"],
    check: "我能否给每个未选选项说出具体错在哪一类干扰？",
    sources: ["Lesson 2｜选择题五步", "Lesson 2｜五类错误选项"],
  },
  S02: {
    focus: "多选题要求每个选项单独对回原文，并精确满足选项数量。",
    steps: ["确认需要选几个", "逐项在原文标出支持、反对或未提及", "最后核对所选数量及跨段信息"],
    check: "我是否对每个选项都留下了原文依据，而不是用排除法凑数？",
    sources: ["Lesson 2｜多选题步骤"],
  },
  M01: {
    focus: "段落信息匹配考的是信息功能与段落位置，题目乱序且容易只抓住表面数字。",
    steps: ["圈题干线索并预判原文“长相”，如数字、因果、比较、例子", "带目标扫读，不逐字精读", "找到后读上下文确认信息功能", "先做容易题，用排除法收尾；有 NB 时保留重复使用可能"],
    check: "我找到的只是相同单词/数字，还是完整承担了题干所问的信息功能？",
    sources: ["Lesson 3｜段落信息匹配", "Lesson 3｜线索扫描表"],
  },
  M04: {
    focus: "标题匹配考段落主旨的覆盖范围，细节正确不等于能概括全段。",
    steps: ["先扫描标题选项", "优先读段落首、次、末句，留意转折后的主旨", "没有主旨句时追踪反复出现的主旨词及同义改写", "排除只覆盖例子、数据等细节的标题，难题置后"],
    check: "这个标题能覆盖整段主干，还是只覆盖其中一个例子？",
    sources: ["Lesson 3｜List of Headings"],
  },
  M07: {
    focus: "特征/人名匹配考观点与对象的准确归属，而不是谁的名字离答案最近。",
    steps: ["先圈出全部人名或类别及每次出现位置", "圈题干主体、时空、情感、逻辑四个核心考点", "回到直接或间接引语找观点，核对代词回指", "用核心考点匹配并检查 NB"],
    check: "这条观点确实是题干对象说的，还是来自上文另一人或另一研究？",
    sources: ["Lesson 3｜人名匹配", "Lesson 3｜特征与分类匹配"],
  },
  M09: {
    focus: "句子结尾匹配考完整命题的逻辑和语法衔接。",
    steps: ["读题干前半句，找出缺失的是原因、结果、对象还是方式", "根据语法和搭配先预选", "回原文核对完整关系", "排除只通顺但不忠于原文的结尾"],
    check: "接上结尾后，句首与句尾的语法角色和原文逻辑都成立吗？",
    sources: ["Lesson 3｜句首句尾匹配"],
  },
  A01: {
    focus: "简答题考问词与答案类型、字数限制和原文原词。",
    steps: ["圈 who/what/when/where/why/how", "先写出预期答案类型和字数上限", "用特殊词和具体名词定位", "抄原文原词并核对问词与单位"],
    check: "我的答案是否直接回答问词，且没有超出字数限制？",
    sources: ["Lesson 1｜简答题", "Lesson 1｜划—预—找—抄—查"],
  },
};

const FAMILY_FALLBACK = {
  completion: "C03",
  judgment: "J01",
  choice: "S01",
  matching: "M01",
  short_answer: "A01",
};

export function coachingMethodFor(code, family = "completion") {
  return METHOD_CARDS[code] || METHOD_CARDS[FAMILY_FALLBACK[family]] || METHOD_CARDS.C03;
}

const SCORE_PATTERN = "([4-9](?:\\.[05])?)";

const CHINESE_SCORE_DIGITS = {
  四: "4",
  五: "5",
  六: "6",
  七: "7",
  八: "8",
  九: "9",
};

function normalizeScoreText(text) {
  return String(text || "")
    .replace(/([四五六七八九])点([零五])/g, (_, digit, fraction) => {
      return `${CHINESE_SCORE_DIGITS[digit]}.${fraction === "五" ? "5" : "0"}`;
    })
    .replace(/([四五六七八九])分半/g, (_, digit) => `${CHINESE_SCORE_DIGITS[digit]}.5分`)
    .replace(/([四五六七八九])分/g, (_, digit) => `${CHINESE_SCORE_DIGITS[digit]}分`);
}

function parseTargetScore(text, fallback = null, { allowBare = false } = {}) {
  const normalized = normalizeScoreText(text);
  const explicit = normalized.match(
    new RegExp(
      `(?:目标(?:分|分数|成绩)?|想考|想要|打算考|想拿|希望|计划)[^。；;\\n]{0,36}?${SCORE_PATTERN}`,
    ),
  );
  if (explicit) return Number(explicit[1]);
  if (!allowBare) return fallback;
  const bare = normalized
    .trim()
    .match(new RegExp(`^(?:应该|大概|差不多|就是|是|为|定在)?\\s*${SCORE_PATTERN}\\s*分?[。.!！]?$`));
  return bare ? Number(bare[1]) : fallback;
}

function parseCurrentScore(text, fallback = null, { allowBare = true } = {}) {
  const normalized = normalizeScoreText(text);
  const explicit = normalized.match(
    new RegExp(
      `(?:目前|现在|当前|最近一次|最近|上次|之前|平时|一般|模考|测评|自测|测过|考了)[^。；;\\n\\d]{0,18}${SCORE_PATTERN}`,
    ),
  );
  if (explicit && !/目标|希望|想考|打算|计划|冲刺/.test(explicit[0])) {
    return Number(explicit[1]);
  }
  if (!allowBare) return fallback;
  const bare = normalized
    .trim()
    .match(new RegExp(`^(?:我)?(?:大概|差不多|应该|就是|是)?\\s*${SCORE_PATTERN}\\s*分?[。.!！]?$`));
  return bare ? Number(bare[1]) : fallback;
}

function inferStage(text) {
  if (/已经考过|考过一次|考过雅思|再次考|再考|二战|复考/.test(text)) {
    return "已有考试经历，正在再次备考";
  }
  if (/冲刺|马上考试|时间很紧/.test(text)) return "目标明确的冲刺准备";
  if (/做过.{0,6}(套|题|真题)|正确率.{0,4}不稳|会做但|方法/.test(text)) {
    return "已有做题经验，正在巩固方法";
  }
  if (/刚开始|零基础|没做过|第一次考|没考过|没有考过|还没考|还不了解/.test(text)) {
    return "初次接触阅读，起步探索";
  }
  return null;
}

function inferTested(text) {
  if (/没考过|没测过|没做过|没有成绩/.test(text)) return false;
  if (/已经考过|考过一次|考了|上次.{0,6}分|真题/.test(text)) return true;
  return null;
}

function inferTimeline(text) {
  const relative = text.match(
    /(?:还有|大约|大概|距离.{0,10})?\s*([一二三四五六七八九十\d]+)\s*(个?月|周|个?星期|天)\s*(?:后|之后|左右|时间)?/,
  );
  if (relative) return relative[0].replace(/^还有|^大约|^大概/, "").trim();
  const monthOnly = text.match(/下下个月|下个月|下月|这个月|本月|月底|月末/);
  if (monthOnly) return monthOnly[0];
  const iso = String(text).match(/\d{4}-\d{2}-\d{2}/);
  return iso ? iso[0] : null;
}

function normalizeHoursText(text) {
  return String(text || "").replace(
    /([零一二两三四五六七八九十]+)(?=\s*(?:个)?\s*(?:小时|h))/gi,
    (token) => String(parseCount(token) ?? token),
  );
}

function parseHours(text, { allowBare = false } = {}) {
  const normalized = normalizeHoursText(text);
  const weekly = normalized.match(
    /(?:每(?:周|星期)|一(?:个)?周|周均)[^\d]{0,12}(\d+(?:\.\d+)?)\s*(?:个)?\s*(?:小时|h)/i,
  );
  if (weekly) return Number(weekly[1]);
  const rate = normalized.match(
    /(\d+(?:\.\d+)?)\s*(?:个)?\s*(?:小时|h)\s*\/?\s*(?:每|一)?(?:周|星期)/i,
  );
  if (rate) return Number(rate[1]);

  const weeklyMinutes = normalized.match(
    /(?:每(?:周|星期)|一(?:个)?周|周均)[^\d]{0,12}(\d+(?:\.\d+)?)\s*分钟/,
  );
  if (weeklyMinutes) return Number((Number(weeklyMinutes[1]) / 60).toFixed(1));

  const dailyHours = normalized.match(
    /(?:每天|每日|天天)[^\d]{0,10}(\d+(?:\.\d+)?)\s*(?:个)?\s*(?:小时|h)/i,
  );
  if (dailyHours) return Number((Number(dailyHours[1]) * 7).toFixed(1));

  const dailyMinutes = normalized.match(
    /(?:每天|每日|天天)[^\d]{0,10}(\d+(?:\.\d+)?)\s*分钟/,
  );
  if (dailyMinutes) return Number(((Number(dailyMinutes[1]) * 7) / 60).toFixed(1));

  const workdayHours = normalized.match(
    /工作日[^\d]{0,10}(\d+(?:\.\d+)?)\s*(?:个)?\s*(?:小时|h)/i,
  );
  if (workdayHours) return Number((Number(workdayHours[1]) * 5).toFixed(1));

  const workdayMinutes = normalized.match(
    /工作日[^\d]{0,10}(\d+(?:\.\d+)?)\s*分钟/,
  );
  if (workdayMinutes) return Number(((Number(workdayMinutes[1]) * 5) / 60).toFixed(1));

  if (!allowBare) return null;
  const bare = normalized
    .trim()
    .match(
      /^(?:我)?(?:大概|差不多|能学|可以学|大概能学)?\s*(\d+(?:\.\d+)?)\s*(?:(?:个)?\s*(?:小时|h)|分钟)?[。.!！]?$/i,
    );
  if (bare) return Number(bare[1]);
  const bareChinese = String(text || "")
    .trim()
    .match(/^([零一二两三四五六七八九十]+)[。.!！]?$/);
  return bareChinese ? parseCount(bareChinese[1]) : null;
}

function formatCalendarDate(year, monthIndex, day) {
  const date = new Date(year, monthIndex, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== monthIndex ||
    date.getDate() !== day
  ) {
    return null;
  }
  return `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function normalizeDateText(text) {
  return String(text || "")
    .replace(/([零一二两三四五六七八九十]+)(?=\s*月)/g, (token) => {
      return String(parseCount(token) ?? token);
    })
    .replace(/([零一二两三四五六七八九十]+)(?=\s*[日号])/g, (token) => {
      return String(parseCount(token) ?? token);
    });
}

function parseExamDate(text, referenceDate = new Date(), { allowBare = false } = {}) {
  const value = normalizeDateText(text).trim();
  const iso = value.match(/(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
  if (iso) {
    const date = formatCalendarDate(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]));
    return date ? { date, label: iso[0] } : null;
  }

  const fullDate = value.match(/(\d{4})\s*年\s*(\d{1,2})\s*月\s*(\d{1,2})\s*[日号]/);
  if (fullDate) {
    const date = formatCalendarDate(Number(fullDate[1]), Number(fullDate[2]) - 1, Number(fullDate[3]));
    return date ? { date, label: fullDate[0] } : null;
  }

  const compactExamDate = value.match(
    /(?:^|[^\d])(\d{1,2})[./-](\d{1,2})\s*(?:左右)?\s*(?:考|考试|开考)/,
  );
  if (compactExamDate) {
    let date = formatCalendarDate(
      referenceDate.getFullYear(),
      Number(compactExamDate[1]) - 1,
      Number(compactExamDate[2]),
    );
    if (
      date &&
      Date.parse(`${date}T00:00:00`) <
        new Date(referenceDate).setHours(0, 0, 0, 0)
    ) {
      date = formatCalendarDate(
        referenceDate.getFullYear() + 1,
        Number(compactExamDate[1]) - 1,
        Number(compactExamDate[2]),
      );
    }
    if (date) {
      return {
        date,
        label: `${compactExamDate[1]}月${compactExamDate[2]}日`,
      };
    }
  }

  const relativeMonth = value.match(
    /(下下个月|下个月|下月|这个月|本月)\s*(\d{1,2})\s*[日号]?/,
  );
  if (relativeMonth) {
    const offset = {
      下下个月: 2,
      下个月: 1,
      下月: 1,
      这个月: 0,
      本月: 0,
    }[relativeMonth[1]];
    const month = new Date(
      referenceDate.getFullYear(),
      referenceDate.getMonth() + offset,
      1,
    );
    const date = formatCalendarDate(
      month.getFullYear(),
      month.getMonth(),
      Number(relativeMonth[2]),
    );
    return date ? { date, label: relativeMonth[0] } : null;
  }

  const monthDay = value.match(/(?:(\d{4}|今年|明年)\s*年?\s*)?(\d{1,2})\s*月\s*(\d{1,2})\s*[日号]?/);
  if (monthDay) {
    const yearText = monthDay[1];
    let year = referenceDate.getFullYear();
    if (yearText === "明年") year += 1;
    else if (yearText === "今年") year = referenceDate.getFullYear();
    else if (/^\d{4}$/.test(yearText || "")) year = Number(yearText);
    let date = formatCalendarDate(year, Number(monthDay[2]) - 1, Number(monthDay[3]));
    if (date && !yearText && Date.parse(`${date}T00:00:00`) < new Date(referenceDate).setHours(0, 0, 0, 0)) {
      date = formatCalendarDate(year + 1, Number(monthDay[2]) - 1, Number(monthDay[3]));
    }
    return date ? { date, label: monthDay[0] } : null;
  }

  if (allowBare) {
    const compactMonthDay = value.match(/(?:^|[^\d])(\d{1,2})[./-](\d{1,2})(?:[^\d]|$)/);
    if (compactMonthDay) {
      let date = formatCalendarDate(
        referenceDate.getFullYear(),
        Number(compactMonthDay[1]) - 1,
        Number(compactMonthDay[2]),
      );
      if (
        date &&
        Date.parse(`${date}T00:00:00`) <
          new Date(referenceDate).setHours(0, 0, 0, 0)
      ) {
        date = formatCalendarDate(
          referenceDate.getFullYear() + 1,
          Number(compactMonthDay[1]) - 1,
          Number(compactMonthDay[2]),
        );
      }
      if (date) return { date, label: compactMonthDay[0].trim() };
    }
    const bareDay = value.match(/(?:^|[^\d])(\d{1,2})\s*[日号]?(?:[。.!！]|$)/);
    if (bareDay) {
      const day = Number(bareDay[1]);
      let month = new Date(referenceDate.getFullYear(), referenceDate.getMonth(), 1);
      let date = formatCalendarDate(
        month.getFullYear(),
        month.getMonth(),
        day,
      );
      const today = new Date(
        referenceDate.getFullYear(),
        referenceDate.getMonth(),
        referenceDate.getDate(),
      );
      if (date && new Date(`${date}T00:00:00`) < today) {
        month = new Date(referenceDate.getFullYear(), referenceDate.getMonth() + 1, 1);
        date = formatCalendarDate(month.getFullYear(), month.getMonth(), day);
      }
      if (date) return { date, label: bareDay[0].replace(/[。.!！]$/, "").trim() };
    }
  }
  return null;
}

const QUESTION_TYPE_CATALOG = [
  {
    key: "sentence_completion",
    label: "填空题",
    difficulty: 1,
    code: "C03",
    aliases: ["填空题?", "句子填空", "表格填空", "笔记填空", "摘要填空", "summary"],
  },
  {
    key: "tfng",
    label: "判断题",
    difficulty: 2,
    code: "J01",
    aliases: [
      "判断题?",
      "T/F/NG",
      "TFNG",
      "Y/N/NG",
      "YNNG",
      "FALSE\\s*和\\s*NOT\\s*GIVEN",
    ],
  },
  {
    key: "short_answer",
    label: "简答题",
    difficulty: 2.5,
    code: "A01",
    aliases: ["简答题?", "short\\s*answer"],
  },
  {
    key: "mcq_multiple",
    label: "多选题",
    difficulty: 3,
    code: "S02",
    aliases: ["多选题?", "多项选择题?"],
  },
  {
    key: "mcq_single",
    label: "单选题",
    difficulty: 4,
    code: "S01",
    aliases: ["单选题?", "单项选择题?"],
  },
  {
    key: "matching_headings",
    label: "标题匹配",
    difficulty: 5,
    code: "M04",
    aliases: ["标题匹配", "list\\s*of\\s*headings", "heading\\s*匹配"],
  },
  {
    key: "matching_features",
    label: "人物/人名匹配",
    difficulty: 5,
    code: "M07",
    aliases: ["人物/人名匹配", "人物匹配", "人名匹配", "特征匹配", "分类匹配"],
  },
  {
    key: "matching_sentence_endings",
    label: "句子结尾匹配",
    difficulty: 5.5,
    code: "M09",
    aliases: ["句子结尾匹配", "句首句尾匹配", "句子匹配"],
  },
  {
    key: "matching_information",
    label: "段落信息匹配",
    difficulty: 7,
    code: "M01",
    aliases: ["段落信息匹配", "段落匹配", "信息匹配"],
  },
];

const EXTRA_TYPE_META = {
  choice_general: {
    key: "choice_general",
    label: "选择题",
    difficulty: 4,
    code: "S01",
    aliases: ["选择题"],
  },
  matching_general: {
    key: "matching_general",
    label: "匹配题",
    difficulty: 5.5,
    code: "M01",
    aliases: ["匹配题?"],
  },
};

const COUNT_TEXT = "[0-9零一二两三四五六七八九十]+";
const CN_DIGITS = {
  零: 0,
  一: 1,
  二: 2,
  两: 2,
  三: 3,
  四: 4,
  五: 5,
  六: 6,
  七: 7,
  八: 8,
  九: 9,
};

function parseCount(raw) {
  const value = String(raw || "");
  if (/^\d+$/.test(value)) return Number(value);
  if (value.includes("十")) {
    const [tens, ones] = value.split("十");
    const tensValue = tens ? CN_DIGITS[tens] : 1;
    return (tensValue || 0) * 10 + (ones ? CN_DIGITS[ones] || 0 : 0);
  }
  return CN_DIGITS[value] ?? null;
}

function typeMentioned(text, meta) {
  return meta.aliases.some((alias) => new RegExp(alias, "i").test(text));
}

function findQuestionMeta(label) {
  return (
    QUESTION_TYPE_CATALOG.find((item) => item.key === label || item.label === label) ||
    Object.values(EXTRA_TYPE_META).find((item) => item.key === label || item.label === label) ||
    null
  );
}

function allTypeTermFragments() {
  return [...QUESTION_TYPE_CATALOG, ...Object.values(EXTRA_TYPE_META)].flatMap(
    (meta) => meta.aliases,
  );
}

function extractQuestionSignals(text) {
  const value = String(text || "");
  const signals = [];
  const otherTerms = allTypeTermFragments().join("|");
  for (const meta of QUESTION_TYPE_CATALOG) {
    if (!typeMentioned(value, meta)) continue;
    const term = `(?:${meta.aliases.join("|")})`;
    let total = null;
    let wrong = null;
    for (const clause of value.split(/[。；;\n]/)) {
      if (/一共|总共|有|共/.test(clause)) {
        const totalPattern = new RegExp(
          `(${COUNT_TEXT})\\s*(?:道|题)?\\s*${term}(?:题)?`,
          "gi",
        );
        for (const match of clause.matchAll(totalPattern)) {
          total = Math.max(total || 0, parseCount(match[1]) || 0);
        }
      }
      // "六道填空题七道判断题" has a count before each type. A count after a
      // type belongs to that type only when another type does not follow it.
      const reversedTotal = clause.match(
        new RegExp(
          `${term}(?:题)?[^错，。；;\\n]{0,4}?(${COUNT_TEXT})\\s*道(?!\\s*(?:${otherTerms}))`,
          "i",
        ),
      );
      if (reversedTotal) {
        total = Math.max(total || 0, parseCount(reversedTotal[1]) || 0);
      }
    }
    const wrongPatterns = [
      new RegExp(
        `${term}(?:题)?[^，。；;\\n]{0,12}?(?:错了?|错|做错|错误)(?:了)?\\s*(${COUNT_TEXT})\\s*(?:道|题)?`,
        "i",
      ),
      new RegExp(
        `(?:错|错了|做错)(?:了)?\\s*(${COUNT_TEXT})\\s*道?\\s*${term}`,
        "i",
      ),
    ];
    for (const pattern of wrongPatterns) {
      const match = value.match(pattern);
      if (match) {
        wrong = Math.max(wrong || 0, parseCount(match[1]) || 0);
      }
    }
    const clauseIssue = value
      .split(/[。；;\n]/)
      .some(
        (clause) =>
          typeMentioned(clause, meta) &&
          /错了?|做错|错误|不好|不稳|薄弱|没把握|总错|卡|慢|难/.test(clause),
      );
    const issue = wrong > 0 || clauseIssue;
    if (!issue) continue;
    const errorRate = total && wrong ? Math.min(1, wrong / total) : null;
    signals.push({
      key: meta.key,
      label: meta.label,
      difficulty: meta.difficulty,
      code: meta.code,
      total,
      wrong,
      errorRate,
      issue: true,
    });
  }
  if (!signals.length) {
    const fallback =
      /匹配/.test(value) && !typeMentioned(value, QUESTION_TYPE_CATALOG.find((item) => item.key === "matching_information"))
        ? EXTRA_TYPE_META.matching_general
        : /选择/.test(value) &&
            !QUESTION_TYPE_CATALOG.some((item) =>
              ["mcq_multiple", "mcq_single"].includes(item.key) && typeMentioned(value, item),
            )
          ? EXTRA_TYPE_META.choice_general
          : null;
    if (fallback && /错了?|做错|错误|不好|不稳|薄弱|没把握|总错|卡|慢|难/.test(value)) {
      signals.push({
        key: fallback.key,
        label: fallback.label,
        difficulty: fallback.difficulty,
        code: fallback.code,
        total: null,
        wrong: null,
        errorRate: null,
        issue: true,
      });
    }
  }
  return signals;
}

function rankPriorityCandidates(signals, context) {
  const passageOne = /part\s*(?:one|1)|passage\s*(?:one|1)|第一篇/i.test(context);
  return [...signals]
    .map((signal) => {
      const errorComponent = signal.errorRate == null ? 0.14 : signal.errorRate * 0.28;
      const volumeComponent = Math.min(0.12, ((signal.wrong || 1) / 6) * 0.12);
      const easeComponent = (8 - signal.difficulty) * 0.15;
      const passageBonus = passageOne && signal.key === "sentence_completion" ? 0.35 : 0;
      const score = easeComponent + errorComponent + volumeComponent + passageBonus;
      return {
        ...signal,
        score: Number(score.toFixed(3)),
        priorityReason:
          signal.difficulty <= 2
            ? "规则更固定，更容易把方法直接转成得分动作"
            : signal.difficulty <= 4
              ? "已有明确错误信号，同时仍有机会通过步骤训练稳定拿分"
              : "难度较高，需要先积累更基础的定位和同义替换能力",
        passageOneBonus: passageBonus > 0,
      };
    })
    .sort((a, b) => b.score - a.score || a.difficulty - b.difficulty);
}

function priorityProposalText(state) {
  const candidates = state.priorityCandidates || [];
  const first = candidates[0];
  if (!first) return "";
  const second = candidates[1];
  const countText =
    first.total && first.wrong
      ? `${first.label}共 ${first.total} 题、错 ${first.wrong} 题`
      : first.wrong
        ? `${first.label}错了 ${first.wrong} 题`
        : `你提到${first.label}目前不稳`;
  const comparison = second
    ? second.total && second.wrong
      ? `，同时${second.label}共 ${second.total} 题、错 ${second.wrong} 题`
      : `，同时你也提到${second.label}`
    : "";
  const reason =
    first.key === "sentence_completion"
      ? first.passageOneBonus
        ? "填空题本身更容易通过固定步骤拿分，你提到的是 Part 1，提分效率通常更高。"
        : "填空题的方法最容易先形成稳定得分动作，更适合作为第一步。"
      : first.difficulty >= 7
        ? "它更难，但你已经明确提到它，若只追求短期提分，我们也要把它和较容易的题型比较后决定。"
        : "它在题型难度上相对容易转化成分数，同时你确实有明确错误信号。";
  const countDifference =
    first.wrong && second?.wrong && second.wrong > first.wrong
      ? "判断题错得更多，并不自动等于应最先练它；我们还要看题型难度和这一周能把方法转成分数的效率。"
      : "";
  const alternative = second
    ? `你也可以选择先处理${second.label}，或者把${first.label}作为主线、${second.label}隔天少量维护。`
    : "你也可以换成自己更愿意先处理的题型。";
  return [
    `先不把方向定死。你提到${countText}${comparison}。${reason}${countDifference}`,
    `我建议先和你讨论把“${first.label}”作为未来一周的第一优先级，这不代表其他题不处理。${alternative}`,
    `你愿意先按这个方向试，还是想由你指定另一种题先开始？直接说“就按填空先来”或“我想先补判断”都可以。`,
  ].join("\n\n");
}

function mentionedQuestionMetas(text) {
  return QUESTION_TYPE_CATALOG.filter((meta) => typeMentioned(text, meta));
}

function findExplicitPriorityChoice(text) {
  const clauses = String(text || "")
    .split(/[，,。；;\n]/)
    .map((item) => item.trim())
    .filter(Boolean);
  for (const clause of clauses) {
    if (/^(?:我)?(?:不|不要|不想|不能|别)/.test(clause)) continue;
    const cue = clause.match(
      /(?:我想先(?:补|练|做|学)?|想先(?:补|练|做|学)?|先(?:补|练|做|学)|优先(?:补|练|做|学)?|改成|更想|主要(?:想)?(?:补|练|做|学)?)([^，。；;\n]{0,18})/,
    );
    const mentioned = cue ? mentionedQuestionMetas(cue[1]) : [];
    if (mentioned.length) return mentioned[0];
    const arranged = clause.match(
      /(?:就按|按|选择|(?<![单多])选(?!题))([^，。；;\n]{0,18})/,
    );
    const arrangedMentioned = arranged ? mentionedQuestionMetas(arranged[1]) : [];
    if (arrangedMentioned.length) return arrangedMentioned[0];
  }
  return null;
}

function candidateForMeta(meta, candidates = []) {
  return (
    candidates.find((item) => item.key === meta.key) || {
      ...meta,
      issue: true,
      total: null,
      wrong: null,
      errorRate: null,
      score: null,
      priorityReason: "这是你主动指定的练习顺序，教练会尊重你的选择并据此安排计划",
      passageOneBonus: false,
    }
  );
}

function blankQuestionFlag() {
  return {
    key: "diagnostic",
    label: "诊断与基础梳理",
    difficulty: 2,
    code: "BLANK",
  };
}

function daysUntilExam(examDate) {
  if (!examDate || !/^\d{4}-\d{2}-\d{2}$/.test(examDate)) return null;
  const today = new Date();
  const todayUtc = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
  const target = Date.parse(`${examDate}T00:00:00Z`);
  if (Number.isNaN(target)) return null;
  return Math.floor((target - todayUtc) / 86400_000);
}

export function initialCoachState({ profile = null } = {}) {
  const state = {
    mode: "natural",
    context: "",
    stage: null,
    hasTested: null,
    currentScore: null,
    targetScore: null,
    examText: null,
    examLabel: null,
    timeline: null,
    weeklyHours: null,
    recentPractice: null,
    weakType: null,
    weakUnknown: false,
    awaitingWeak: false,
    typeSignals: [],
    priorityCandidates: [],
    proposedPriority: null,
    priorityConfirmed: false,
    prioritySource: null,
    awaitingPriorityConfirmation: false,
    examWithinWeek: false,
    completed: false,
    turns: 0,
    dialogue: [],
  };
  if (!profile) return state;
  state.targetScore = profile.targetScore ?? null;
  state.currentScore = profile.currentScore ?? null;
  state.examText = profile.examDate ?? null;
  state.weeklyHours = profile.weeklyHours ?? null;
  state.hasTested = state.currentScore == null ? state.hasTested : true;
  const days = daysUntilExam(profile.examDate);
  state.examWithinWeek = days != null && days >= 0 && days <= 7;
  return state;
}

export function coachQuestion(state) {
  if (state.completed) return null;
  if (!state.stage && !state.context) {
    return "先不用把自己归到某个阶段。你可以直接说现在是什么情况：为什么开始学阅读、之前做过什么、下一次大概什么时候考。我会从你的描述里判断目前处在哪个阶段，再决定下一步问什么。";
  }
  if (!state.stage) {
    return "我还不足以判断你现在的阶段。可以再说一点：你之前是否考过、做过多少阅读题，以及为什么现在决定开始学？不用套阶段名称，按真实经历说就好。";
  }
  if (state.hasTested && state.currentScore == null) {
    return "你的描述里已经有做题或考试经历了。最近一次完整阅读大概几分？如果确实没有可靠成绩，可以直接说“没有成绩”。";
  }
  if (state.targetScore == null) {
    return `我先把你的情况理解为“${state.stage}”。你下一次希望考到多少分？没有精确目标也可以说一个范围。`;
  }
  if (!state.timeline && !state.examText) {
    return "下一次考试大概还有多久，或者计划在哪一天考？这个时间会影响我们先补基础，还是更早进入限时训练。";
  }
  if (!state.weeklyHours) {
    return "每周真实能稳定拿出来多少小时？按最近两周实际能做到的时间说，不用按理想状态估。";
  }
  if (state.priorityConfirmed && state.proposedPriority) return null;
  if ((state.priorityCandidates || []).length) return priorityProposalText(state);
  if (state.weakUnknown) {
    return "那先不凭感觉指定题型。请从你已经做过的权威真题里选一篇，把各题型题数和错题数大概告诉我；完成后也可以直接导入学习复盘。只要你说出真实情况，我会继续分析，不需要使用特定关键词。如果你希望先开始一个诊断周，也可以说“先给我诊断计划”。";
  }
  return "最近做真题时，哪类题最常错、最耗时或最没把握？你可以直接描述实际情况，也可以说大概错了几道。不需要使用特定关键词。";
}

export function advanceCoach(inputState, message) {
  const previousDialogue = Array.isArray(inputState.dialogue)
    ? inputState.dialogue
        .filter(
          (entry) =>
            entry &&
            (entry.role === "user" || entry.role === "assistant") &&
            typeof entry.content === "string",
        )
        .map((entry) => ({ role: entry.role, content: entry.content.slice(0, 2000) }))
        .slice(-24)
    : [];
  const incomingText = String(message || "").trim();
  const restoring = !incomingText && Boolean(String(inputState.context || "").trim());
  const lastContextLine = restoring
    ? String(inputState.context || "")
        .split(/\n+/)
        .map((line) => line.trim())
        .filter(Boolean)
        .at(-1) || ""
    : "";
  const state = {
    ...initialCoachState(),
    ...inputState,
    dialogue: previousDialogue,
    completed: restoring ? Boolean(inputState.completed) : false,
    context: restoring
      ? inputState.context
      : `${inputState.context || ""}\n${incomingText}`.trim().slice(-4000),
    turns: restoring ? inputState.turns || 0 : (inputState.turns || 0) + 1,
  };
  const text = restoring ? lastContextLine : incomingText;
  if (!text) return { state, reply: coachQuestion(state) };
  const context = state.context;
  const wasAwaitingPriority = Boolean(inputState.awaitingPriorityConfirmation);
  const previousProposed = inputState.proposedPriority || null;
  const wasAwaitingTarget = Boolean(
    inputState.targetScore == null &&
      inputState.stage &&
      (!inputState.hasTested || inputState.currentScore != null),
  );
  const wasAwaitingExamDate = Boolean(
    inputState.targetScore != null &&
      inputState.stage &&
      !inputState.timeline &&
      !inputState.examText,
  );
  const wasAwaitingHours = Boolean(
    inputState.weeklyHours == null &&
      inputState.stage &&
      inputState.targetScore != null &&
      (inputState.timeline || inputState.examText),
  );
  const allowsBareExamDate =
    wasAwaitingExamDate &&
    text.length <= 30 &&
    !/(?:目标|想考|想要|希望|每周|每天|目前|现在|\d+(?:\.\d+)?\s*分)/.test(text);
  const parsedExam = parseExamDate(text, new Date(), { allowBare: allowsBareExamDate });

  state.stage = inferStage(context) || state.stage;
  state.hasTested = inferTested(context) ?? state.hasTested;
  const parsedCurrentScore = parseCurrentScore(text, null, {
    allowBare: !wasAwaitingTarget,
  });
  if (parsedCurrentScore != null) {
    state.currentScore = parsedCurrentScore;
    state.hasTested = true;
  }
  const parsedTargetScore = parseTargetScore(text, null, {
    allowBare: wasAwaitingTarget,
  });
  if (parsedTargetScore != null) state.targetScore = parsedTargetScore;
  let parsedTimeline = null;
  if (parsedExam) {
    state.examText = parsedExam.date;
    state.examLabel = parsedExam.label;
    const days = daysUntilExam(state.examText);
    if (days != null && days >= 0 && days <= 7) state.examWithinWeek = true;
  } else {
    parsedTimeline = inferTimeline(text);
    state.timeline = parsedTimeline || state.timeline;
  }
  const parsedWeeklyHours = parseHours(text, { allowBare: wasAwaitingHours });
  if (parsedWeeklyHours != null) state.weeklyHours = parsedWeeklyHours;
  if (!state.stage) {
    state.stage =
      parsedCurrentScore != null ||
      (state.currentScore != null && (parsedTargetScore != null || parsedExam || parsedTimeline))
        ? "已有可参考成绩，正在制定提升方案"
        : parsedTargetScore != null || parsedExam || parsedTimeline
          ? "备考初期，基础与当前水平待诊断"
          : null;
  }
  state.recentPractice = context.slice(-800);
  if (restoring) {
    return {
      state,
      reply: state.completed ? null : coachQuestion(state),
    };
  }

  const signals = extractQuestionSignals(context);
  const candidates = rankPriorityCandidates(signals, context);
  state.typeSignals = signals;
  if (candidates.length) state.priorityCandidates = candidates;
  if (!state.weakUnknown) state.weakType = null;

  const latestSignals = extractQuestionSignals(text);
  const explicitChoice = findExplicitPriorityChoice(text);
  const latestMentions = mentionedQuestionMetas(text);
  const affirmative =
    /^(?:好|好的|可以|行|没问题|同意|嗯|对|是的|就按这个|先按这个|听你的|按这个来|这个方向)[。！!，,\s]*$/i.test(
      text,
    ) ||
    /我同意|就按你建议|按这个顺序|听你的安排|这个方向可以|(?:好的|可以|行|没问题).{0,8}(?:就按这个|按这个|这个方向|听你的)/.test(
      text,
    );
  const explicitPreference = Boolean(explicitChoice);
  const rejectsWithoutChoice =
    /^(?:不|不要|不行|算了|不想)[。！!，,\s]*$/.test(text) && latestMentions.length === 0;

  if (wasAwaitingPriority) {
    if (explicitPreference) {
      const preferredMeta = explicitChoice;
      const candidate = candidateForMeta(preferredMeta, state.priorityCandidates);
      state.proposedPriority = candidate;
      state.priorityConfirmed = true;
      state.prioritySource = "student_preference";
      state.awaitingPriorityConfirmation = false;
      state.weakType = preferredMeta.label;
    } else if (affirmative) {
      state.priorityConfirmed = true;
      state.prioritySource = "student_confirmed";
      state.awaitingPriorityConfirmation = false;
      state.weakType =
        previousProposed?.label || state.priorityCandidates?.[0]?.label || state.weakType;
    } else if (rejectsWithoutChoice) {
      state.priorityConfirmed = false;
      state.awaitingPriorityConfirmation = true;
      state.proposedPriority = previousProposed || state.priorityCandidates?.[0] || null;
    } else if (latestSignals.length && candidates.length) {
      state.proposedPriority = candidates[0];
      state.weakType = candidates[0].label;
      state.priorityConfirmed = false;
      state.awaitingPriorityConfirmation = true;
    }
  } else if (explicitPreference) {
    const preferredMeta = explicitChoice;
    state.proposedPriority = candidateForMeta(preferredMeta, candidates);
    state.priorityConfirmed = true;
    state.prioritySource = "student_preference";
    state.awaitingPriorityConfirmation = false;
    state.weakType = preferredMeta.label;
  } else if (candidates.length && !state.priorityConfirmed) {
    state.proposedPriority = candidates[0];
    state.weakType = candidates[0].label;
    state.awaitingPriorityConfirmation = true;
  }

  const diagnosticRequest =
    /诊断(?:计划|周)|先给我(?:一个)?(?:诊断)?计划|先.*诊断/.test(text);
  if (inputState.awaitingWeak && !candidates.length && /不知道|说不准|没把握|分不清/.test(text)) {
    state.weakUnknown = true;
    state.awaitingWeak = false;
  }

  const basicReady = Boolean(
    state.stage && state.targetScore != null && (state.timeline || state.examText) && state.weeklyHours,
  );
  if (basicReady && diagnosticRequest && !state.priorityConfirmed) {
    state.weakUnknown = false;
    state.proposedPriority = blankQuestionFlag();
    state.priorityConfirmed = true;
    state.prioritySource = "student_requested_diagnostic_plan";
    state.awaitingWeak = false;
    state.awaitingPriorityConfirmation = false;
    state.weakType = state.proposedPriority.label;
  }
  if (
    basicReady &&
    !state.priorityConfirmed &&
    !(state.priorityCandidates || []).length &&
    !state.weakUnknown
  ) {
    state.awaitingWeak = true;
  }
  state.completed = Boolean(state.priorityConfirmed && state.proposedPriority && basicReady);
  state.dialogue.push({ role: "user", content: text.slice(0, 2000) });
  if (state.completed) {
    state.dialogue = state.dialogue.slice(-24);
    return { state, reply: null };
  }
  const reply = coachQuestion(state);
  if (reply) state.dialogue.push({ role: "assistant", content: reply.slice(0, 2000) });
  state.dialogue = state.dialogue.slice(-24);
  return { state, reply };
}

export function historyProfile(historyRows = []) {
  const byType = {};
  const byError = {};
  for (const row of historyRows) {
    const type = row.raw_type || row.source_type_label || "未分类";
    byType[type] = (byType[type] || 0) + 1;
    if (row.error_code) byError[row.error_code] = (byError[row.error_code] || 0) + 1;
  }
  return {
    total: historyRows.length,
    byType,
    byError,
    topType: Object.entries(byType).sort((a, b) => b[1] - a[1])[0]?.[0] || null,
    topError: Object.entries(byError).sort((a, b) => b[1] - a[1])[0]?.[0] || null,
  };
}

function methodFamilyForType(key) {
  if (key === "tfng") return "judgment";
  if (key === "mcq_single" || key === "mcq_multiple" || key === "choice_general") return "choice";
  if (key?.startsWith("matching")) return "matching";
  if (key === "short_answer") return "short_answer";
  return "completion";
}

function recommendedMaintenance(primaryKey, candidates = []) {
  const candidate = candidates.find((item) => item.key !== primaryKey);
  if (candidate) return candidate.label;
  if (primaryKey === "sentence_completion" || primaryKey === "diagnostic") return "判断题";
  if (primaryKey === "tfng") return "填空题";
  if (primaryKey === "mcq_single") return "多选题";
  if (primaryKey === "mcq_multiple") return "判断题";
  if (primaryKey === "matching_information") return "标题匹配";
  if (primaryKey?.startsWith("matching")) return "判断题";
  return "填空题";
}

function allocateMinutes(totalMinutes, weights, minimum = 1) {
  const target = Math.max(minimum * weights.length, Math.round(totalMinutes));
  const weightTotal = weights.reduce((sum, weight) => sum + weight, 0);
  const minutes = weights.map((weight) =>
    Math.max(minimum, Math.round((target * weight) / weightTotal)),
  );
  let difference = target - minutes.reduce((sum, value) => sum + value, 0);
  let cursor = 0;
  while (difference !== 0) {
    const index = cursor % minutes.length;
    if (difference > 0) {
      minutes[index] += 1;
      difference -= 1;
    } else if (minutes[index] > minimum) {
      minutes[index] -= 1;
      difference += 1;
    }
    cursor += 1;
  }
  return minutes;
}

function formatPriorityEvidence(candidate) {
  if (!candidate) return "目前还没有可量化的题型数据";
  if (candidate.total && candidate.wrong) {
    const rate = Math.round((candidate.wrong / candidate.total) * 100);
    return `${candidate.label}共 ${candidate.total} 题、错 ${candidate.wrong} 题（${rate}%）`;
  }
  if (candidate.wrong) return `${candidate.label}错了 ${candidate.wrong} 题`;
  return `你提到${candidate.label}目前不够稳定`;
}

function inferKnownBlockers(context, priorityLabel) {
  const text = String(context || "");
  const blockers = [];
  if (/定位|找不到|找不到原文/.test(text)) blockers.push("定位不稳定");
  if (/同义替换|替换|改写/.test(text)) blockers.push("同义替换没看出来");
  if (/生词|单词不认识|词汇/.test(text)) blockers.push("关键词汇阻碍理解");
  if (/FALSE\s*(?:和|与|\/)\s*NOT\s*GIVEN|FALSE.{0,8}NOT\s*GIVEN/i.test(text)) {
    blockers.push("FALSE 与 NOT GIVEN 的边界容易混淆");
  }
  if (/时间不够|来不及|超时|太慢/.test(text)) blockers.push("做题用时偏长");
  if (/只看|凭感觉|猜/.test(text)) blockers.push("容易凭局部词或感觉作答");
  if (!blockers.length) blockers.push(`${priorityLabel}的具体错因仍需要用真实作答验证`);
  return blockers.slice(0, 3);
}

function planDaySpecs(primaryLabel, maintenanceLabel, examWeek) {
  const targetTasks = {
    method: (day) =>
      day === 1
        ? "用 1 道已经做过的题示范步骤，先不追求速度"
        : day === 2
          ? "用 2 道样题练习步骤，并说出每一步在做什么"
          : day === 5
            ? "做题前只看步骤卡，限时中不再临时换方法"
            : "按同一套步骤完成当天练习，不在中途换方法",
    drill: (day) =>
      [
        "",
        `从你现有的权威真题里取 6 道${primaryLabel}`,
        `取 6 道${primaryLabel}，把定位词、证据句和答案连起来`,
        `取 8 道${primaryLabel}，记录每题用时`,
        `少量混合：4 道${primaryLabel} + 4 道${maintenanceLabel}`,
        `取 10 道${primaryLabel}做限时训练`,
        `重做本周${primaryLabel}错题，先遮住答案再独立完成`,
        `完成 1 组${primaryLabel}与${maintenanceLabel}混合题，模拟真实切换`,
      ][day - 1],
    review: (day) =>
      [
        "",
        "每道错题只回答三件事：错在哪、题目在考什么、下一次先做什么",
        "把错误归到定位、替换、词义、方法或判断边界之一，并写一句验证动作",
        "回看证据句，确认自己能解释答案为什么不是另一个候选",
        "找出一个重复出现的卡点，保留为下一轮要观察的证据",
        "按“证据—推理—答案”复述，不能只写正确答案",
        "不看解析再做一遍，并说明第一次错因是否消失",
        "对照第 1 天基线，比较正确率、证据完整度和用时",
      ][day - 1],
  };
  const base = [
    {
      focus: `建立${primaryLabel}基线`,
      type: "diagnostic",
      title: `完成一篇真实材料，单独记录${primaryLabel}表现`,
      description: `使用你已有的权威真题，限时完成 1 篇。只记录${primaryLabel}的题数、错数、用时和错因线索，不急着按感觉归因。`,
      acceptance: "能交出一份逐题记录，并标出至少 1 个待验证的错因。",
    },
    {
      focus: `拆解${primaryLabel}方法`,
      type: "targeted_drill",
      title: `${primaryLabel}方法示范与小步练习`,
      description: `${targetTasks.method(2)}；再用 ${primaryLabel}做小步练习。`,
      acceptance: "每道题都能指出方法步骤对应的原文证据。",
    },
    {
      focus: `${primaryLabel}限时操作`,
      type: "targeted_drill",
      title: `${primaryLabel}限时训练，不临时换方法`,
      description: `${targetTasks.drill(3)}；做题前用 2 分钟回忆步骤。`,
      acceptance: "正确率之外，每题都留下定位词和证据句。",
    },
    {
      focus: `轻量维护：${maintenanceLabel}`,
      type: "targeted_drill",
      title: `少量轮换${maintenanceLabel}，保持题型手感`,
      description: `${targetTasks.drill(4)}。这一天的目的不是扩展新战场，而是确认方法能否迁移。`,
      acceptance: "能写出两种题型各自最容易误判的一步。",
    },
    {
      focus: `${primaryLabel}速度与稳定`,
      type: "targeted_drill",
      title: `限时完成一组${primaryLabel}并保留证据`,
      description: `${targetTasks.drill(5)}；记录哪些题耗时最长。`,
      acceptance: "正确率和用时同时可复核，不靠猜答案凑数量。",
    },
    {
      focus: `错题再测：${primaryLabel}`,
      type: "retest",
      title: `遮住答案重做本周错题`,
      description: `${targetTasks.drill(6)}；每道题口头说明自己的证据链。`,
      acceptance: "至少复述能同时说出错因和下一次检查动作。",
    },
    {
      focus: `一周验收：${primaryLabel} + ${maintenanceLabel}`,
      type: "review",
      title: "完成混合复测，决定下一周是否调整优先级",
      description: `${targetTasks.drill(7)}。比较第 1 天与第 7 天，而不是只看出勤。`,
      acceptance: "形成一份有正确率、用时和错因变化的复测结论。",
    },
  ];
  if (examWeek) {
    base[0].description =
      `考试在一周内，先选一篇已经做过的权威真题，只重做${primaryLabel}并定位遗漏，不新增大量内容。`;
    base[4].title = `考前限时：${primaryLabel}稳定住`;
    base[6].description += " 如果考试就在次日，把拓展练习改为轻量回看错因和早睡。";
  }
  return base;
}

export function buildCoachPlan(state, profile = {}) {
  const candidates = state.priorityCandidates || [];
  let priority =
    state.proposedPriority ||
    candidates.find((item) => item.label === state.weakType) ||
    candidates[0] ||
    null;
  if (!priority && state.weakType) {
    const meta = findQuestionMeta(state.weakType);
    priority = meta ? candidateForMeta(meta, candidates) : null;
  }
  if (!priority) priority = candidateForMeta(QUESTION_TYPE_CATALOG[0], candidates);

  const priorityMeta = findQuestionMeta(priority.key || priority.label) || priority;
  const priorityLabel = priority.label || priorityMeta.label;
  const methodCode = priority.code || priorityMeta.code || "C03";
  const method = coachingMethodFor(methodCode, methodFamilyForType(priority.key));
  const weeklyHours = Math.max(1, Number(state.weeklyHours) || 6);
  const weekMinutes = Math.round(weeklyHours * 60);
  const vocabularyDailyMinutes =
    weekMinutes >= 210 ? 30 : Math.max(8, Math.min(30, Math.floor(weekMinutes / 7)));
  const dayWeights = [1.1, 1, 1.1, 0.75, 1.15, 1, 0.9];
  const dayMinutes = allocateMinutes(weekMinutes, dayWeights, 5);
  const otherTaskWeights = [0.18, 0.52, 0.3];
  const maintenanceLabel = recommendedMaintenance(priority.key, candidates);
  const remainingDays = daysUntilExam(state.examText);
  const examWeek =
    Boolean(state.examWithinWeek) || (remainingDays != null && remainingDays >= 0 && remainingDays <= 7);
  const examTimeline = state.examText
    ? remainingDays != null && remainingDays >= 0
      ? `${state.examText}（还有 ${remainingDays} 天）`
      : state.examText
    : state.timeline || "尚未确定";
  const goalGap =
    state.currentScore != null && state.targetScore != null
      ? Math.max(0, state.targetScore - state.currentScore)
      : null;
  const knownBlockers = inferKnownBlockers(state.context, priorityLabel);
  const comparison = candidates.find(
    (item) => item.key !== priority.key && item.wrong && priority.wrong && item.wrong > priority.wrong,
  );
  const evidence = candidates.length
    ? candidates.map(formatPriorityEvidence).join("；")
    : formatPriorityEvidence(priority);
  const priorityReason =
    state.prioritySource === "student_preference"
      ? `你明确选择先练${priorityLabel}。教练按你的选择安排主线和复测，同时用${maintenanceLabel}少量轮换。`
      : state.prioritySource === "student_requested_diagnostic_plan"
        ? "你选择先做诊断周。先用真实作答确认题型和错因，再决定下一周主攻方向，避免凭感觉贴标签。"
        : [
            `你提供的情况是：${evidence || formatPriorityEvidence(priority)}。`,
            priority.passageOneBonus
              ? `Part 1 的${priorityLabel}规则更固定，更适合先形成可重复的得分步骤。`
              : `${priorityLabel}在你的候选题中更容易通过方法训练转化为稳定得分。`,
            comparison
              ? `虽然${comparison.label}错的绝对题数更多，但错得多不等于优先，仍要同时看题型难度和这一周的提分效率。`
              : "",
          ]
            .filter(Boolean)
            .join("");
  const decisionText = {
    student_confirmed: `你已确认教练建议：本周主线先练${priorityLabel}，其他题型少量维护。`,
    student_preference: `你指定了本周主线：先练${priorityLabel}，教练没有覆盖你的选择。`,
    student_requested_diagnostic_plan: "你选择了诊断周：先通过真实证据确定问题，再进入专项强化。",
  }[state.prioritySource] || `本周建议主线为${priorityLabel}。`;
  const currentText =
    state.currentScore == null ? "目前没有可靠分数" : `当前约 ${state.currentScore} 分`;
  const targetText = state.targetScore == null ? "目标分待确认" : `目标 ${state.targetScore} 分`;
  const diagnosis = [
    `你目前处在“${state.stage || "待确认阶段"}”，${currentText}，${targetText}。`,
    `本周用真实材料验证，而不是按自评直接下结论；你提到的重点观察点是：${knownBlockers.join("、")}。`,
    profile?.total
      ? `历史错题共 ${profile.total} 条，只作为线索；真正决定计划是否调整的，是这一周七天的复测证据。`
      : "当前没有可用历史错题，计划会优先从你本周导入的错题中提取词汇和同义替换。",
  ].join("");
  const weeklyOverview = [
    `未来 7 天围绕${priorityLabel}安排，每天总时长按每周 ${weeklyHours} 小时折算在 7 天中，合计约 ${weekMinutes} 分钟。`,
    vocabularyDailyMinutes === 30
      ? "每天固定安排 30 分钟词汇复习：回看单词本和同义替换本，同时复习阅读连接词、转折词及《雅思词汇真经》当日单元；另外用早、午、晚各 5 分钟做碎片回忆，不占正式学习时段。"
      : `每周投入较少，词汇每天先安排 ${vocabularyDailyMinutes} 分钟，再用早、午、晚各 5 分钟碎片回忆；时间充足后优先补到 30 分钟。`,
    `每天同时保留方法提醒、真题验证和错题复盘；${maintenanceLabel}只在轻量日少量轮换，不会挤掉主线。`,
    examWeek
      ? "考试就在一周内，本周减少新知识堆叠，把时间放在限时稳定和错题回看上。"
      : goalGap
        ? `距离目标还差约 ${goalGap} 分，但分差只用于校准强度，具体主攻方向仍以本周实测为准。`
        : "本周重点是把方法变成稳定动作，再用复测决定是否调整优先级。",
  ].join("");

  const specs = planDaySpecs(priorityLabel, maintenanceLabel, examWeek);
  const planWeek = specs.map((spec, index) => {
    const day = index + 1;
    const vocabularyMinutes = Math.max(
      1,
      Math.min(vocabularyDailyMinutes, dayMinutes[index] - 3),
    );
    const otherMinutes = allocateMinutes(
      dayMinutes[index] - vocabularyMinutes,
      otherTaskWeights,
      1,
    );
    const taskText = [
      {
        type: "vocabulary",
        title: `词汇 ${vocabularyMinutes} 分钟：复习、提取与自测`,
        description: [
          day === 1
            ? "用 5 分钟从今天的真题原文和错题中选 8–12 个真正影响定位、理解或答案的词"
            : `先遮住中文回忆第 ${day - 1} 天的词，再看今天真题原文和错题中新出现的词`,
          "用单词本复习生词，用同义替换本成对复习题干与原文表达",
          "复习阅读连接词、转折词，并从《雅思词汇真经》当日单元补足词汇量",
          "最后合上笔记做一次中文回想英文或英文回想词义的自测",
        ].join("；"),
        acceptance:
          "今天的词已经进入单词本或同义替换本；能说出连接词、转折词对应的逻辑方向；自测中想不起来的词已标记为下一次先复习。",
      },
      {
        type: "method",
        title: `${priorityLabel}方法卡`,
        description: `${method.steps.join(" → ")}。${specs[index].type === "retest" ? "复述方法后再重做。" : targetTasksForMethod(index + 1)}。`,
        acceptance: method.check,
      },
      {
        type: spec.type,
        title: spec.title,
        description: spec.description,
        acceptance: spec.acceptance,
      },
      {
        type: "review",
        title: "当天复盘：把错因变成下一步",
        description: targetTasksReview(index + 1),
        acceptance: "至少留下一条可执行的下一步，并在下一轮练习中验证。",
      },
      {
        type: "fragment_review",
        title: "碎片巩固：今天背的词滚动回忆",
        description:
          "早、午、晚各 5 分钟：遮住中文回忆当天新词，快速看同义替换和阅读连接词、转折词；只做提取式回忆，不在这三次碎片时间里重新抄写整页笔记。",
        acceptance: "完成 3 次短回忆；两次都想不起来的词单独标记，回到下一次 30 分钟词汇时段优先复习。",
        minutes: 0,
        timeLabel: "碎片 3×5 分钟",
        outsideWeeklyHours: true,
      },
    ];
    const formalMinutes = [vocabularyMinutes, ...otherMinutes, 0];
    const tasks = taskText.map((task, taskIndex) => ({
      ...task,
      minutes: task.minutes ?? formalMinutes[taskIndex],
    }));
    return {
      day,
      label: `第 ${day} 天`,
      focus: spec.focus,
      minutes: dayMinutes[index],
      fragmentMinutes: 15,
      tasks,
      review: taskText[3].description,
    };
  });
  function targetTasksForMethod(day) {
    if (day === 1) return "用 1 道已经做过的题示范步骤，先不追求速度";
    if (day === 2) return "用 2 道样题练习步骤，并说出每一步在做什么";
    if (day === 5) return "做题前只看步骤卡，限时中不再临时换方法";
    return "按同一套步骤完成当天练习，不在中途换方法";
  }
  function targetTasksReview(day) {
    return [
      "",
      "每道错题只回答三件事：错在哪、题目在考什么、下一次先做什么",
      "把错误归到定位、替换、词义、方法或判断边界之一，并写一句验证动作",
      "回看证据句，确认自己能解释答案为什么不是另一个候选",
      "找出一个重复出现的卡点，保留为下一轮要观察的证据",
      "按“证据—推理—答案”复述，不能只写正确答案",
      "不看解析再做一遍，并说明第一次错因是否消失",
      "对照第 1 天基线，比较正确率、证据完整度和用时",
    ][day];
  }

  const tasks = planWeek.flatMap((day) =>
    day.tasks.map((task) => ({
      type: task.type,
      title: `${day.label}｜${task.title}`,
      description: `${task.description} 验收：${task.acceptance}`,
      dueInDays: day.day - 1,
    })),
  );
  const sources = Array.from(
    new Set([
      ...method.sources,
      "Lesson 1｜填空题与有选项 summary",
      "Lesson 2｜判断与选择",
      "Lesson 3｜匹配题",
      "阅读538考点词｜第1类高频词",
    ]),
  );
  return {
    personalized: true,
    planVersion: 2,
    diagnosis,
    priority: priorityLabel,
    priorityReason,
    priorityEvidence: evidence,
    priorityDecisionText: decisionText,
    prioritySource: state.prioritySource || "coach_suggestion_confirmed",
    priorityOptions: candidates.filter((item) => item.key !== priority.key).map(formatPriorityEvidence),
    maintenanceLabel,
    weeklyOverview,
    weeklyHours,
    weekMinutes,
    examTimeline,
    examWithinWeek: examWeek,
    knownBlockers,
    planWeek,
    vocabularyPolicy: {
      dailyMinutes: vocabularyDailyMinutes,
      fragmentPattern: "3×5 分钟",
      fromRealWork: true,
      sources: ["真实错题与当天原文", "单词本", "同义替换本", "阅读连接词与转折词", "雅思词汇真经"],
    },
    method,
    tasks,
    successCriteria: `第 7 天重点比较${priorityLabel}的正确率、证据完整度和用时；只有复测改善，才把${priorityLabel}继续保持为下一周主线。`,
    sources,
  };
}
