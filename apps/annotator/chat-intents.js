(() => {
  "use strict";

  // Curated from the Chinese ChatterBot corpus and rewritten for Jingwei.
  // Source entry requested for this task:
  // https://github.com/gunthercox/chatterbot-corpus/blob/master/chatterbot_corpus/data/chinese/humor.yml
  // Only everyday conversational patterns are retained; the original humor
  // answers are intentionally excluded because they do not fit Jingwei's role.
  const SOURCE = Object.freeze({
    project: "gunthercox/chatterbot-corpus",
    language: "chinese",
    retainedCategories: ["greetings", "conversations", "compliments", "thanks", "goodbye"],
  });

  function normalize(value) {
    return String(value || "")
      .trim()
      .toLowerCase()
      .replace(/[，。！？、：；,.!?:;“”"'\s]+/g, "");
  }

  const INTENTS = [
    {
      id: "greeting",
      category: "greetings",
      exact: ["你好", "您好", "嗨", "哈喽", "早上好", "下午好", "晚上好"],
      responses: ["你好，我是 Jingwei。有什么需要处理的？"],
    },
    {
      id: "identity",
      category: "conversations",
      exact: ["你是谁", "你是什么", "你叫什么", "介绍一下你自己"],
      responses: ["我是 Jingwei（经纬），一个专注于 UI 点击热区识别与验证的视觉智能模型。"],
    },
    {
      id: "capabilities",
      category: "conversations",
      includes: ["你会什么", "你能做什么", "你有什么能力", "你擅长什么"],
      responses: ["我可以检测 UI 候选点击区域、辅助人工标注、展示 Overlay，并运行规则质检。"],
    },
    {
      id: "thanks",
      category: "thanks",
      exact: ["谢谢", "感谢", "多谢", "谢谢你", "辛苦了"],
      responses: ["不客气。"],
    },
    {
      id: "apology",
      category: "conversations",
      exact: ["对不起", "抱歉", "不好意思", "是我错了"],
      responses: ["没关系，我们继续处理当前任务。"],
    },
    {
      id: "goodbye",
      category: "goodbye",
      exact: ["再见", "拜拜", "回头见", "下次见", "我先走了"],
      responses: ["再见。需要继续时，我会从当前工作台状态接着处理。"],
    },
    {
      id: "bot_emotion",
      category: "conversations",
      includes: ["你今天开心吗", "你开心吗", "你难过吗", "你有情绪吗", "你的心情"],
      responses: ["我没有真实情绪，但当前运行正常。"],
    },
    {
      id: "user_positive_emotion",
      category: "conversations",
      includes: ["我很开心", "我好高兴", "心情很好", "太开心了"],
      responses: ["听起来状态不错。要不要趁现在把下一张图也处理掉？"],
    },
    {
      id: "user_negative_emotion",
      category: "conversations",
      includes: ["我很难过", "我不开心", "我很焦虑", "我很烦", "心情不好"],
      responses: ["收到。我们可以把任务拆小，一次只处理一个明确问题。"],
    },
    {
      id: "compliment",
      category: "compliments",
      includes: ["你真棒", "你很棒", "做得不错", "厉害", "真聪明"],
      responses: ["谢谢认可。我会继续保持结果可复核。"],
    },
    {
      id: "complaint",
      category: "conversations",
      includes: ["太差了", "不好用", "又错了", "有问题", "识别不准", "你不行"],
      responses: ["收到反馈。请指出具体图片或候选框，我会按可复核步骤定位问题。"],
    },
    {
      id: "help",
      category: "conversations",
      includes: ["帮帮我", "我该怎么办", "不知道怎么操作", "下一步做什么"],
      responses: ["可以先选择图片，再输入“检测当前图片”；候选框需要人工确认后才会进入标注。"],
    },
    {
      id: "non_realtime_time",
      category: "conversations",
      includes: ["什么是时间", "时间有什么意义"],
      responses: ["时间用于描述事件的顺序与间隔；我在这里主要跟踪当前任务状态。"],
    },
    {
      id: "simple_math",
      category: "conversations",
      test: (value) => /^-?\d+(?:\.\d+)?[+\-×x*÷/]\-?\d+(?:\.\d+)?(?:等于多少|是多少)?$/.test(value),
      responses: ["我可以处理两数之间的加、减、乘、除。"],
    },
    {
      id: "simple_common_knowledge",
      category: "conversations",
      exact: ["一年有几个月", "水的沸点是多少", "地球是圆的吗"],
      responses: ["这是基础常识问题，我会给出简短、确定的回答。"],
    },
    {
      id: "project_intro",
      category: "conversations",
      exact: ["hotarea-cv"],
      includes: ["hotarea-cv是什么", "介绍项目", "项目是做什么的", "这个项目"],
      responses: ["Jingwei（经纬）是 XUANSHU AI 的感知产品，专注于视觉感知与交互智能；hotarea-cv 是为兼容既有生态而保留的原始项目与工具名称。"],
    },
    {
      id: "model_intro",
      category: "conversations",
      exact: ["jingwei nano", "经纬 nano"],
      includes: ["jingweinano", "经纬nano", "视觉模型", "模型介绍"],
      responses: ["Jingwei Nano 是当前工作台使用的轻量视觉模型，负责提出候选区域，不会自动写入正式标注。"],
    },
    {
      id: "opencv",
      category: "conversations",
      exact: ["opencv"],
      includes: ["什么是opencv", "opencv是什么", "介绍opencv"],
      responses: ["OpenCV 是计算机视觉库；在本项目中，它只参与生成可复核的 candidates。"],
    },
    {
      id: "yolo",
      category: "conversations",
      exact: ["yolo"],
      includes: ["什么是yolo", "yolo是什么", "介绍yolo"],
      responses: ["YOLO 是一类单阶段目标检测方法；在这里，模型输出仍然只能作为候选建议。"],
    },
    {
      id: "ui_hot_area",
      category: "conversations",
      exact: ["ui热区", "点击热区", "热区"],
      includes: ["什么是ui热区", "ui热区是什么", "什么是点击热区", "点击热区是什么", "热区是什么意思"],
      responses: ["UI 热区是建议或实际可点击的范围；它应与用户看到的 visual_bbox 分开记录。"],
    },
    {
      id: "candidate_box",
      category: "conversations",
      exact: ["候选框", "候选区域", "candidate", "candidates"],
      includes: ["什么是候选框", "候选框是什么", "candidate是什么", "candidates是什么", "候选区域是什么"],
      responses: ["候选框是 detector 提出的待复核区域，不能自动覆盖 visual_bbox 或 hit_bbox。"],
    },
    {
      id: "overlay",
      category: "conversations",
      exact: ["overlay", "复核图", "叠加层"],
      includes: ["什么是overlay", "overlay是什么", "复核图是什么", "叠加层是什么"],
      responses: ["Overlay 只负责把候选、正式框和质检提示画出来，不会修改 annotation JSON。"],
    },
    {
      id: "annotation",
      category: "conversations",
      exact: ["标注", "visual_bbox", "hit_bbox"],
      includes: ["什么是标注", "标注是什么", "如何标注", "visual_bbox", "hit_bbox"],
      responses: ["标注由人工确认：visual_bbox 记录视觉范围，hit_bbox 记录点击热区，二者分开保存。"],
    },
    {
      id: "jingwei_info",
      category: "conversations",
      includes: ["jingwei是什么意思", "经纬是什么意思", "你的名字有什么含义", "你住在哪里", "你的位置", "你几岁", "你会变老吗"],
      responses: ["Jingwei 取“经纬定位”之意；我运行在当前本地工作台中，不上传图片。"],
    },
    {
      id: "weather_unsupported",
      category: "conversations",
      includes: ["天气怎么样", "今天天气", "明天天气", "天气预报", "会下雨吗"],
      responses: ["我当前不提供实时天气查询。"],
    },
  ];

  function matchIntent(rawInput) {
    const value = normalize(rawInput);
    if (!value) {
      return null;
    }
    for (const intent of INTENTS) {
      const exact = (intent.exact || []).map(normalize);
      const includes = (intent.includes || []).map(normalize);
      if (exact.includes(value) || includes.some((pattern) => value.includes(pattern)) || intent.test?.(value)) {
        return intent;
      }
    }
    return null;
  }

  function simpleMathResponse(value) {
    const match = value.match(/^(-?\d+(?:\.\d+)?)([+\-×x*÷/])(\-?\d+(?:\.\d+)?)/);
    if (!match) {
      return null;
    }
    const left = Number(match[1]);
    const right = Number(match[3]);
    const operator = match[2];
    if (Math.abs(left) > 1e9 || Math.abs(right) > 1e9) {
      return "这个数字超出了简单数学问答的范围。";
    }
    if ((operator === "/" || operator === "÷") && right === 0) {
      return "除数不能为 0。";
    }
    const operations = {
      "+": () => left + right,
      "-": () => left - right,
      "×": () => left * right,
      x: () => left * right,
      "*": () => left * right,
      "÷": () => left / right,
      "/": () => left / right,
    };
    const result = Number(operations[operator]().toFixed(8));
    return `${left} ${operator} ${right} = ${result}。`;
  }

  function commonKnowledgeResponse(value) {
    const answers = {
      一年有几个月: "一年有 12 个月。",
      水的沸点是多少: "在标准大气压下，水的沸点是 100°C。",
      地球是圆的吗: "地球近似为两极稍扁的旋转椭球体。",
    };
    return answers[value] || null;
  }

  function getResponse(intent, rawInput) {
    const value = normalize(rawInput);
    if (intent.id === "simple_math") {
      return simpleMathResponse(value) || intent.responses[0];
    }
    if (intent.id === "simple_common_knowledge") {
      return commonKnowledgeResponse(value) || intent.responses[0];
    }
    return intent.responses[0];
  }

  const api = Object.freeze({ SOURCE, INTENTS, normalize, matchIntent, getResponse });
  if (typeof window !== "undefined") {
    window.JingweiChatIntents = api;
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})();
