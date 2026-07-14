"use strict";

const assert = require("node:assert/strict");
const { INTENTS, matchIntent, getResponse } = require("./chat-intents.js");

assert.equal(INTENTS.length, 25);
for (const intent of INTENTS) {
  assert.ok(intent.responses.length >= 1 && intent.responses.length <= 3, intent.id);
}

const examples = new Map([
  ["你好", "你好，我是 Jingwei。有什么需要处理的？"],
  ["你是谁", "我是 Jingwei（经纬），一个专注于 UI 点击热区识别与验证的视觉智能模型。"],
  ["你今天开心吗", "我没有真实情绪，但当前运行正常。"],
  ["谢谢", "不客气。"],
  ["今天天气怎么样", "我当前不提供实时天气查询。"],
  ["1+2等于多少", "1 + 2 = 3。"],
  ["候选框是什么", "候选框是 detector 提出的待复核区域，不能自动覆盖 visual_bbox 或 hit_bbox。"],
  ["OpenCV", "OpenCV 是计算机视觉库；在本项目中，它只参与生成可复核的 candidates。"],
  ["YOLO", "YOLO 是一类单阶段目标检测方法；在这里，模型输出仍然只能作为候选建议。"],
]);

for (const [input, expected] of examples) {
  const intent = matchIntent(input);
  assert.ok(intent, input);
  assert.equal(getResponse(intent, input), expected, input);
}

assert.equal(matchIntent("量子纠缠能做饭吗"), null);
console.log("chat intents: 25 intents and routing examples passed");
