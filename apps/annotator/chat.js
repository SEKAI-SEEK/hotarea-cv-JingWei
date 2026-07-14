(() => {
  "use strict";

  const chatForm = document.querySelector("#chatForm");
  const chatInput = document.querySelector("#chatInput");
  const chatMessages = document.querySelector("#chatMessages");
  const headerImageName = document.querySelector("#headerImageName");
  const imageName = document.querySelector("#imageName");
  const stage = document.querySelector("#stage");
  const statusText = document.querySelector("#statusText");
  const workbench = document.querySelector("#workbench");
  const toggleChatButton = document.querySelector("#toggleChatButton");
  const runtimeStatus = document.querySelector("#runtimeStatus");
  const runtimeStatusText = document.querySelector("#runtimeStatusText");
  const railRuntime = document.querySelector("#railRuntime");
  const dailyIntents = window.JingweiChatIntents;

  if (!chatForm || !chatInput || !chatMessages || !statusText) {
    return;
  }

  const buttons = {
    chooseImage: document.querySelector("label[for='imageInput']"),
    imageInput: document.querySelector("#imageInput"),
    detect: document.querySelector("#generateCandidatesButton"),
    showOverlay: document.querySelector("#showOverlayButton"),
    hideOverlay: document.querySelector("#hideOverlayButton"),
    exportOverlay: document.querySelector("#exportOverlayButton"),
    validate: document.querySelector("#runValidationButton"),
    loadJson: document.querySelector("label[for='jsonInput']"),
    downloadJson: document.querySelector("#downloadButton"),
    newAnnotation: document.querySelector("#newAnnotationButton"),
    saveDataset: document.querySelector("#saveDatasetAnnotationButton"),
  };

  let pendingStatus = false;
  let pendingTimer = null;
  let lastReportedStatus = "";

  function appendMessage(role, text, hint = "") {
    const article = document.createElement("article");
    article.className = `message ${role === "user" ? "user-message" : "assistant-message"}`;

    if (role !== "user") {
      const avatar = document.createElement("span");
      avatar.className = "message-avatar";
      avatar.setAttribute("aria-hidden", "true");
      avatar.textContent = "J";
      article.append(avatar);
    }

    const bubble = document.createElement("div");
    bubble.className = "message-bubble";
    const paragraph = document.createElement("p");
    paragraph.textContent = text;
    bubble.append(paragraph);

    if (hint) {
      const hintParagraph = document.createElement("p");
      hintParagraph.className = "message-hint";
      hintParagraph.textContent = hint;
      bubble.append(hintParagraph);
    }

    article.append(bubble);
    chatMessages.append(article);
    chatMessages.scrollTo({ top: chatMessages.scrollHeight, behavior: "smooth" });
  }

  function hasImage() {
    return Boolean(stage?.classList.contains("has-image"));
  }

  function trigger(button, runningMessage, { requiresImage = false, watchStatus = true } = {}) {
    if (requiresImage && !hasImage()) {
      appendMessage("assistant", "还没有选择图片。请先选择一张本地图片。", "支持 PNG、JPG 和 WebP。");
      buttons.imageInput?.click();
      return;
    }
    if (!button || button.disabled) {
      appendMessage("assistant", "这个操作当前不可用，请完成当前步骤后再试。");
      return;
    }

    appendMessage("assistant", runningMessage);
    if (watchStatus) {
      pendingStatus = true;
      lastReportedStatus = statusText.textContent.trim();
      window.clearTimeout(pendingTimer);
      pendingTimer = window.setTimeout(() => {
        if (pendingStatus) {
          pendingStatus = false;
          appendMessage("assistant", "操作仍在本地处理中，你可以在画布顶部查看实时状态。");
        }
      }, 20000);
    }
    button.click();
  }

  function normalize(value) {
    return value.trim().toLowerCase().replace(/[，。！？、,.!?\s]+/g, "");
  }

  function includesAny(value, words) {
    return words.some((word) => value.includes(word));
  }

  function routeDailyIntent(rawCommand) {
    const intent = dailyIntents?.matchIntent(rawCommand);
    if (!intent) {
      return false;
    }
    appendMessage("assistant", dailyIntents.getResponse(intent, rawCommand));
    return true;
  }

  function routeProjectCommand(command) {
    if (["帮助", "命令", "help"].includes(command) || includesAny(command, ["支持什么命令", "能执行什么", "命令列表"])) {
      appendMessage(
        "assistant",
        "我支持选择图片、检测当前图片、显示或隐藏复核图、导出复核图、运行规则质检，以及加载或下载标注 JSON。",
        "项目命令优先执行；其他输入会进入本地日常问答，不会执行 Shell。",
      );
      return true;
    }

    if (includesAny(command, ["选择图片", "上传图片", "打开图片", "导入图片"])) {
      appendMessage("assistant", "请选择一张本地图片。图片只在当前设备中处理。");
      buttons.imageInput?.click();
      return true;
    }

    const detectCommand = ["检测", "识别", "生成候选"].includes(command) || includesAny(command, [
      "检测当前图片",
      "检测这张图",
      "检测图片",
      "检测按钮",
      "检测点击区域",
      "检测所有按钮",
      "识别当前图片",
      "识别图片",
      "识别所有按钮",
      "找点击区域",
      "找热区",
      "生成候选框",
      "生成候选区域",
    ]);
    if (detectCommand) {
      trigger(buttons.detect, "开始检测当前图片中的候选点击区域。", { requiresImage: true });
      return true;
    }

    if (includesAny(command, ["隐藏复核", "隐藏overlay", "隐藏框"])) {
      trigger(buttons.hideOverlay, "已隐藏复核图。", { requiresImage: true, watchStatus: false });
      return true;
    }

    if (includesAny(command, ["显示复核", "查看复核", "显示质检图", "显示overlay", "显示框"])) {
      trigger(buttons.showOverlay, "已显示复核图。", { requiresImage: true, watchStatus: false });
      return true;
    }

    if (includesAny(command, ["导出复核", "保存复核", "导出overlay", "导出png"])) {
      trigger(buttons.exportOverlay, "正在运行最新 detector 并导出复核产物。", { requiresImage: true });
      return true;
    }

    if (command === "质检" || includesAny(command, ["运行质检", "执行质检", "校验标注", "检查标注", "验证标注"])) {
      trigger(buttons.validate, "正在运行本地规则质检。", { requiresImage: true });
      return true;
    }

    if (includesAny(command, ["加载json", "打开json", "导入json", "加载标注"])) {
      appendMessage("assistant", "请选择本地 annotation JSON。");
      buttons.loadJson?.click();
      return true;
    }

    if (includesAny(command, ["下载json", "导出json", "下载标注", "导出标注"])) {
      trigger(buttons.downloadJson, "正在生成 annotation JSON 下载。", { requiresImage: true });
      return true;
    }

    if (includesAny(command, ["新建标注", "添加标注", "手动画框"])) {
      trigger(buttons.newAnnotation, "已进入手动标注模式，请在图片上拖动绘制。", {
        requiresImage: true,
        watchStatus: false,
      });
      return true;
    }

    if (includesAny(command, ["保存训练集", "保存到训练集", "保存标注"])) {
      trigger(buttons.saveDataset, "正在保存到已选择的本地训练集。", { requiresImage: true });
      return true;
    }

    return false;
  }

  function routeCommand(rawCommand) {
    const command = normalize(rawCommand);
    if (!command) {
      return;
    }

    appendMessage("user", rawCommand.trim());

    if (routeProjectCommand(command)) {
      return;
    }
    if (routeDailyIntent(rawCommand)) {
      return;
    }

    appendMessage(
      "assistant",
      "这个问题我暂时无法回答。",
      "可以输入“帮助”查看项目命令，或换一种更具体的问法。",
    );
  }

  chatForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const command = chatInput.value;
    chatInput.value = "";
    chatInput.style.height = "auto";
    routeCommand(command);
  });

  chatInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      chatForm.requestSubmit();
    }
  });

  chatInput.addEventListener("input", () => {
    chatInput.style.height = "auto";
    chatInput.style.height = `${Math.min(chatInput.scrollHeight, 96)}px`;
  });

  document.querySelectorAll("[data-chat-command]").forEach((button) => {
    button.addEventListener("click", () => routeCommand(button.dataset.chatCommand || ""));
  });

  function setChatOpen(open) {
    workbench?.classList.toggle("chat-open", open);
    toggleChatButton?.setAttribute("aria-expanded", String(open));
  }

  toggleChatButton?.addEventListener("click", () => {
    setChatOpen(!workbench?.classList.contains("chat-open"));
  });

  function activateRailItem(target) {
    document.querySelectorAll(".rail-item").forEach((item) => {
      const active = item === target;
      item.classList.toggle("is-active", active);
      if (active) {
        item.setAttribute("aria-current", "page");
      } else {
        item.removeAttribute("aria-current");
      }
    });
  }

  document.querySelectorAll("[data-panel-target]").forEach((control) => {
    control.addEventListener("click", () => {
      const panel = document.querySelector(`#${control.dataset.panelTarget}`);
      if (!panel) {
        return;
      }
      if (panel instanceof HTMLDetailsElement) {
        panel.open = true;
      }
      panel.scrollIntoView({ block: "nearest", behavior: "smooth" });
      if (control.classList.contains("rail-item")) {
        activateRailItem(control);
      }
    });
  });

  document.querySelectorAll("[data-workspace-target]").forEach((control) => {
    control.addEventListener("click", () => {
      const targetId = control.dataset.workspaceTarget;
      if (targetId === "commandPanel") {
        setChatOpen(true);
        chatInput.focus();
      } else {
        document.querySelector(`#${targetId}`)?.scrollIntoView({ block: "nearest", behavior: "smooth" });
      }
      if (control.classList.contains("rail-item")) {
        activateRailItem(control);
      }
    });
  });

  async function refreshRuntimeStatus() {
    let online = false;
    try {
      const response = await fetch("/api/health", { cache: "no-store" });
      const payload = await response.json();
      online = response.ok && payload.app === "hotarea-cv" && payload.capabilities?.includes("detect");
    } catch (_error) {
      online = false;
    }
    runtimeStatus?.classList.toggle("is-checking", false);
    runtimeStatus?.classList.toggle("is-offline", !online);
    if (runtimeStatusText) {
      runtimeStatusText.textContent = online ? "本地运行" : "后端离线";
    }
    if (railRuntime) {
      railRuntime.lastChild.textContent = online ? "本地模式" : "后端离线";
      railRuntime.classList.toggle("is-offline", !online);
    }
  }

  refreshRuntimeStatus();

  buttons.imageInput?.addEventListener("change", (event) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    window.setTimeout(() => {
      appendMessage(
        "assistant",
        `已载入 ${file.name}。现在可以输入“检测这张图”。`,
        "detector 的输出只会作为 candidates 等待人工复核。",
      );
    }, 120);
  });

  const statusObserver = new MutationObserver(() => {
    const nextStatus = statusText.textContent.trim();
    if (!pendingStatus || !nextStatus || nextStatus === lastReportedStatus) {
      return;
    }
    lastReportedStatus = nextStatus;
    const isTerminal = /(完成|成功|失败|已生成|已保存|已覆盖|已下载|请选择|请先|不存在|过期|归档)/.test(nextStatus);
    if (!isTerminal) {
      return;
    }
    window.clearTimeout(pendingTimer);
    pendingStatus = false;
    window.setTimeout(() => appendMessage("assistant", nextStatus), 180);
  });
  statusObserver.observe(statusText, { childList: true, characterData: true, subtree: true });

  const imageNameObserver = new MutationObserver(() => {
    if (headerImageName) {
      headerImageName.textContent = imageName?.textContent?.trim() || "等待选择图片";
    }
  });
  if (imageName) {
    imageNameObserver.observe(imageName, { childList: true, characterData: true, subtree: true });
  }
})();
