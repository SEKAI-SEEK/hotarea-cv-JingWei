const BBOX_FIELDS = ["visual_bbox", "hit_bbox"];
const IGNORE_REASONS = ["false_positive", "decorative", "duplicate", "too_small", "other"];
const DATASET_PROJECT_SLUG = "mini_mart";
const DATASET_HANDLE_DB = "hotarea-cv-dataset-handles";
const DATASET_HANDLE_STORE = "handles";
const DATASET_ROOT_HANDLE_KEY = "datasetRoot";
const DATASET_REQUIRED_DIRS = ["images", "annotations", "overlays", "reports"];
const BACKEND_API = "/api";
const VALIDATION_MIN_BBOX_SIZE = 8;
const VALIDATION_HIT_OFFSET_RATIO = 0.75;
const VALIDATION_OVERLAP_IOU = 0.75;
const POINTER_DRAG_THRESHOLD = 4;
const OVERLAP_CYCLE_TOLERANCE = 6;
const ANNOTATION_SCHEMA_VERSION = "hotarea-annotation-v0.2.2";
const LABEL_PLACEHOLDER_VALUES = new Set(["无", "none", "null", "n/a", "na", "没有", "空"]);
const SIMPLE_CANDIDATE_CONFIG = Object.freeze({
  detector: "simple_ai_candidates",
  version: "0.2.0",
  maxAnalysisDimension: 420,
  minWidth: 26,
  minHeight: 26,
  minAreaRatio: 0.0006,
  maxAreaRatio: 0.18,
  minScore: 0.38,
  minComponentPixels: 10,
  edgeMarginRatio: 0.012,
});
const MOMENT_HANDOFF_DB = "hotarea-cv-moment";
const MOMENT_HANDOFF_STORE = "handoff";
const MOMENT_HANDOFF_KEY = "latest";

const CANDIDATE_REASON_LABELS = Object.freeze({
  high_saturation_region: "高饱和色块",
  high_contrast_region: "高对比度区域",
  button_like_aspect_ratio: "按钮比例合理",
  button_like_ratio: "按钮比例合理",
  rounded_rect_like_area: "圆角矩形特征",
  large_rect: "大尺寸矩形区域",
  strong_edge_boundary: "边缘轮廓完整",
  bottom_navigation_region: "位于底部导航",
  bottom_nav_position: "位于底部导航",
  modal_action_area: "位于弹窗操作区",
  wide_action_button: "宽幅主操作按钮",
  icon_button_like_region: "图标按钮区域",
  icon_button_size: "图标按钮尺寸",
  merged_nearby_regions: "已合并相近区域",
  merged_text_and_icon: "已合并文字和图标",
});

const DATASET_SCENE_OPTIONS = [
  ["home", "首页"],
  ["settings", "设置"],
  ["game", "游戏"],
  ["shop", "商店"],
  ["modal", "弹窗"],
  ["upgrade", "升级"],
  ["daily_reward", "每日奖励"],
  ["other", "其他"],
];

const CLASS_OPTIONS = [
  ["start_button", "开始按钮"],
  ["close_button", "关闭按钮"],
  ["back_button", "返回按钮"],
  ["settings_button", "设置按钮"],
  ["mail_button", "邮箱按钮"],
  ["buy_button", "购买按钮"],
  ["claim_button", "领取按钮"],
  ["level_button", "关卡按钮"],
  ["upgrade_button", "升级按钮"],
  ["shop_button", "商店按钮"],
  ["mode_button", "模式按钮"],
  ["nav_button", "底部导航"],
  ["modal_button", "弹窗按钮"],
  ["tab_button", "标签按钮"],
  ["profile_button", "头像/我的按钮"],
  ["mascot_button", "宠物/角色按钮"],
  ["unknown_button", "未知按钮"],
];

const SCENE_OPTIONS = [
  ["home", "首页"],
  ["settings", "设置"],
  ["game", "游戏"],
  ["shop", "商店"],
  ["modal", "弹窗"],
  ["upgrade", "升级"],
  ["daily_reward", "每日奖励"],
  ["other", "其他"],
  ["main_menu", "主界面"],
  ["game_screen", "游戏界面"],
  ["level_select", "关卡选择"],
  ["shop_screen", "商店界面"],
  ["upgrade_screen", "升级界面"],
  ["settings_panel", "设置面板"],
  ["reward_panel", "奖励面板"],
  ["task_screen", "任务界面"],
  ["achievement_screen", "成就界面"],
  ["mail_screen", "邮箱界面"],
  ["leaderboard_screen", "排行榜界面"],
  ["modal_dialog", "弹窗"],
  ["unknown_scene", "未知页面"],
];

const ACTION_OPTIONS = [
  ["start_game", "开始游戏"],
  ["open_level_select", "打开关卡选择"],
  ["open_settings", "打开设置"],
  ["open_mail", "打开邮箱"],
  ["open_shop", "打开商店"],
  ["open_upgrade", "打开升级页"],
  ["open_daily_reward", "打开每日奖励"],
  ["open_endless_mode", "打开无尽模式"],
  ["open_leaderboard", "打开排行榜"],
  ["open_community", "打开社区"],
  ["open_tasks", "打开任务"],
  ["open_profile", "打开我的"],
  ["close_modal", "关闭弹窗"],
  ["go_back", "返回上一页"],
  ["claim_reward", "领取奖励"],
  ["buy_item", "购买道具"],
  ["unknown_action", "未知动作"],
];

const ISSUE_OPTIONS = [
  ["none", "无问题"],
  ["missing_hotarea", "缺失热区"],
  ["offset_hotarea", "热区偏移"],
  ["tiny_hotarea", "热区过小"],
  ["oversized_hotarea", "热区过大"],
  ["overlap_hotarea", "热区重叠"],
  ["edge_clipped", "贴边/被裁切"],
  ["wrong_action", "动作错误"],
  ["false_positive", "误识别"],
];

const QUALITY_OPTIONS = [
  ["predicted", "自动预测"],
  ["draft", "草稿"],
  ["reviewed", "已人工检查"],
  ["confirmed", "已确认可用"],
  ["needs_review", "待复查"],
];

const LABEL_TYPE_OPTIONS = [
  ["visible_text", "有文字"],
  ["icon_only", "图标按钮"],
  ["image_only", "图片按钮"],
  ["transparent_area", "透明热区"],
  ["unknown", "未知"],
];

const CHINESE_CLASS_MAP = new Map([
  ["开始游戏", "start_button"],
  ["继续游戏", "start_button"],
  ["开始按钮", "start_button"],
  ["设置", "settings_button"],
  ["商店", "shop_button"],
  ["购买", "buy_button"],
  ["领取", "claim_button"],
  ["升级", "upgrade_button"],
  ["返回", "back_button"],
  ["关闭", "close_button"],
  ["邮箱", "mail_button"],
]);

const state = {
  annotation: createEmptyAnnotation(),
  imageObjectUrl: null,
  imageFile: null,
  selectedType: null,
  selectedId: null,
  mode: "visual_bbox",
  drawing: null,
  imageLoaded: false,
  draftCandidateBox: null,
  manualDrawPending: false,
  candidateGenerationRunning: false,
  candidateSummary: null,
  backendRunId: null,
  hitSelectionCycle: null,
  overlayPreviewVisible: false,
  validationReport: createEmptyValidationReport(),
  dataset: {
    rootHandle: null,
    rootName: "",
    manifest: null,
    currentSample: null,
    savedHandleAvailable: false,
    projectSlug: DATASET_PROJECT_SLUG,
  },
};

const els = {
  imageInput: document.querySelector("#imageInput"),
  jsonInput: document.querySelector("#jsonInput"),
  downloadButton: document.querySelector("#downloadButton"),
  generateCandidatesButton: document.querySelector("#generateCandidatesButton"),
  newAnnotationButton: document.querySelector("#newAnnotationButton"),
  deleteAnnotationButton: document.querySelector("#deleteAnnotationButton"),
  clearButton: document.querySelector("#clearButton"),
  showOverlayButton: document.querySelector("#showOverlayButton"),
  hideOverlayButton: document.querySelector("#hideOverlayButton"),
  exportOverlayButton: document.querySelector("#exportOverlayButton"),
  runValidationButton: document.querySelector("#runValidationButton"),
  exportValidationButton: document.querySelector("#exportValidationButton"),
  exportValidationMarkdownButton: document.querySelector("#exportValidationMarkdownButton"),
  validationSummary: document.querySelector("#validationSummary"),
  validationNarrative: document.querySelector("#validationNarrative"),
  validationList: document.querySelector("#validationList"),
  selectDatasetRootButton: document.querySelector("#selectDatasetRootButton"),
  restoreDatasetRootButton: document.querySelector("#restoreDatasetRootButton"),
  importDatasetImageButton: document.querySelector("#importDatasetImageButton"),
  saveDatasetAnnotationButton: document.querySelector("#saveDatasetAnnotationButton"),
  datasetSceneSelect: document.querySelector("#datasetSceneSelect"),
  datasetRootState: document.querySelector("#datasetRootState"),
  datasetSampleState: document.querySelector("#datasetSampleState"),
  acceptCandidateButton: document.querySelector("#acceptCandidateButton"),
  adjustCandidateButton: document.querySelector("#adjustCandidateButton"),
  ignoreCandidateButton: document.querySelector("#ignoreCandidateButton"),
  ignoreReason: document.querySelector("#ignoreReason"),
  syncHitButton: document.querySelector("#syncHitButton"),
  expandButtons: document.querySelectorAll(".expand-button"),
  sourceImage: document.querySelector("#sourceImage"),
  overlay: document.querySelector("#overlay"),
  stage: document.querySelector("#stage"),
  stageWrap: document.querySelector("#stageWrap"),
  momentEntryBadge: document.querySelector("#momentEntryBadge"),
  imageName: document.querySelector("#imageName"),
  imageSize: document.querySelector("#imageSize"),
  statusText: document.querySelector("#statusText"),
  candidateCount: document.querySelector("#candidateCount"),
  candidateSummary: document.querySelector("#candidateSummary"),
  annotationCount: document.querySelector("#annotationCount"),
  candidateList: document.querySelector("#candidateList"),
  annotationList: document.querySelector("#annotationList"),
  selectionState: document.querySelector("#selectionState"),
  hints: document.querySelector("#hints"),
  jsonPreview: document.querySelector("#jsonPreview"),
  fields: {
    id: document.querySelector("#fieldId"),
    class: document.querySelector("#fieldClass"),
    label: document.querySelector("#fieldLabel"),
    label_type: document.querySelector("#fieldLabelType"),
    scene_type: document.querySelector("#fieldSceneType"),
    interactive: document.querySelector("#fieldInteractive"),
    action: document.querySelector("#fieldAction"),
    issue_type: document.querySelector("#fieldIssueType"),
    quality: document.querySelector("#fieldQuality"),
    notes: document.querySelector("#fieldNotes"),
  },
};

function createEmptyAnnotation() {
  const now = new Date().toISOString();
  return {
    schema_version: ANNOTATION_SCHEMA_VERSION,
    task_type: "ui_hitarea_annotation",
    image: {
      path: "",
      width: 0,
      height: 0,
    },
    auto_detection: {
      enabled: false,
      notes: "No automatic detection was run in the browser annotator.",
    },
    candidates: [],
    annotations: [],
    label_mappings: defaultLabelMappings(),
    review: {
      status: "draft",
      created_by: "hotarea-cv-annotator",
      created_at: now,
      updated_at: now,
      notes: "",
    },
  };
}

function createEmptyValidationReport() {
  return {
    schema_version: "hotarea-validation-v0.1",
    image_id: "",
    generated_at: "",
    summary: {
      errors: 0,
      warnings: 0,
      infos: 0,
    },
    issues: [],
  };
}

function defaultLabelMappings() {
  return {
    classes: CLASS_OPTIONS.map(([value]) => value),
    scene_types: SCENE_OPTIONS.map(([value]) => value),
    actions: ACTION_OPTIONS.map(([value]) => value),
    issue_types: ISSUE_OPTIONS.map(([value]) => value),
    qualities: QUALITY_OPTIONS.map(([value]) => value),
  };
}

function createEmptyBbox() {
  return {
    x: 0,
    y: 0,
    width: 0,
    height: 0,
  };
}

function createHitRule(mode = "same_as_visual", expandPx = 0, syncEnabled = true) {
  return {
    mode,
    expand_px: expandPx,
    sync_enabled: syncEnabled,
  };
}

function createManualAnnotation() {
  const box = createEmptyBbox();
  return {
    id: nextAnnotationId(),
    class: "unknown_button",
    label: "",
    label_type: "visible_text",
    scene_type: state.dataset.currentSample?.scene_type || "unknown_scene",
    interactive: true,
    action: "unknown_action",
    visual_bbox: { ...box },
    hit_bbox: { ...box },
    hit_bbox_rule: createHitRule(),
    source: {
      type: "manual",
    },
    correction_type: "manual_added",
    issue_type: "none",
    quality: "reviewed",
    notes: "",
  };
}

function createAnnotationFromCandidate(candidate, options = {}) {
  const visual = normalizeBbox(options.visual_bbox || candidate.bbox);
  return {
    id: nextAnnotationId(),
    class: "unknown_button",
    label: "",
    label_type: "visible_text",
    scene_type: "unknown_scene",
    interactive: true,
    action: "unknown_action",
    visual_bbox: visual,
    hit_bbox: { ...visual },
    hit_bbox_rule: createHitRule(),
    source: {
      type: "auto_candidate",
      candidate_id: candidate.id,
    },
    correction_type: options.correction_type || "accepted_as_is",
    issue_type: "none",
    quality: "reviewed",
    notes: "",
  };
}

function nextAnnotationId() {
  const max = maxNumericId(state.annotation.annotations.map((item) => item.id), "ann");
  return formatId("ann", max + 1);
}

function formatId(prefix, number) {
  return `${prefix}_${String(number).padStart(6, "0")}`;
}

function maxNumericId(ids, prefix) {
  const pattern = new RegExp(`^${prefix}_(\\d{6})$`);
  return ids.reduce((max, id) => {
    const match = String(id || "").match(pattern);
    return match ? Math.max(max, Number(match[1])) : max;
  }, 0);
}

function selectedCandidate() {
  if (state.selectedType !== "candidate") {
    return null;
  }
  return state.annotation.candidates.find((candidate) => candidate.id === state.selectedId) || null;
}

function selectedAnnotation() {
  if (state.selectedType !== "annotation") {
    return null;
  }
  return state.annotation.annotations.find((item) => item.id === state.selectedId) || null;
}

function setUpdatedAt() {
  state.annotation.review.updated_at = new Date().toISOString();
}

function normalizeAnnotation(input) {
  if (input?.schema_version === ANNOTATION_SCHEMA_VERSION) {
    return normalizeV022Annotation(input);
  }
  if (input?.schema_version === "hotarea-annotation-v0.2.1") {
    setStatus("已加载 v0.2.1 JSON，并迁移为 v0.2.2；建议重新下载保存。");
    return normalizeV022Annotation(input);
  }
  if (input?.schema_version === "hotarea-annotation-v0.2") {
    setStatus("已加载 v0.2 JSON，并迁移为 v0.2.2；建议重新下载保存。");
    return normalizeV022Annotation(input);
  }
  if (input?.version === "1.0.0" && Array.isArray(input.items)) {
    setStatus("已加载旧格式 JSON，并迁移为 v0.2.2；建议重新下载保存。");
    return convertV01ToV022(input);
  }
  return normalizeV022Annotation(input || {});
}

function normalizeV022Annotation(input) {
  const base = createEmptyAnnotation();
  const candidateIdMap = new Map();
  const annotationIdSet = new Set();
  const normalized = {
    ...base,
    ...pickObject(input),
    image: {
      ...base.image,
      ...pickObject(input?.image),
    },
    auto_detection: {
      ...base.auto_detection,
      ...pickObject(input?.auto_detection),
    },
    candidates: [],
    annotations: [],
    label_mappings: {
      ...base.label_mappings,
      ...pickObject(input?.label_mappings),
    },
    review: {
      ...base.review,
      ...pickObject(input?.review),
    },
  };

  normalized.candidates = Array.isArray(input?.candidates)
    ? input.candidates.map((candidate, index) => normalizeCandidate(candidate, index, candidateIdMap))
    : [];
  normalized.annotations = Array.isArray(input?.annotations)
    ? input.annotations.map((item, index) => normalizeAnnotationItem(item, index, candidateIdMap, annotationIdSet))
    : [];

  normalized.schema_version = ANNOTATION_SCHEMA_VERSION;
  normalized.task_type = "ui_hitarea_annotation";
  normalized.image.path = String(normalized.image.path || "");
  normalized.image.width = Math.max(0, Math.round(Number(normalized.image.width) || 0));
  normalized.image.height = Math.max(0, Math.round(Number(normalized.image.height) || 0));
  normalized.label_mappings = normalizeLabelMappings(normalized.label_mappings);
  return normalized;
}

function convertV01ToV022(input) {
  const base = createEmptyAnnotation();
  const annotationIdSet = new Set();
  base.image = {
    path: String(input.image?.path || ""),
    width: Math.max(0, Math.round(Number(input.image?.width) || 0)),
    height: Math.max(0, Math.round(Number(input.image?.height) || 0)),
  };
  base.annotations = input.items.map((item, index) =>
    normalizeAnnotationItem(
      {
        ...item,
        source: {
          type: "imported",
          notes: "Converted from v0.1 items[].",
        },
        correction_type: "manual_added",
        hit_bbox_rule: boxesEqual(item.visual_bbox, item.hit_bbox) ? "same_as_visual" : "custom",
      },
      index,
      new Map(),
      annotationIdSet,
    ),
  );
  base.review.created_by = "hotarea-cv-annotator";
  base.review.notes = "Converted from v0.1 annotation JSON in the browser annotator.";
  return base;
}

function normalizeCandidate(input, index, candidateIdMap) {
  const originalId = String(input?.id || "");
  const normalizedId = /^cand_\d{6}$/.test(originalId) ? originalId : formatId("cand", index + 1);
  if (originalId) {
    candidateIdMap.set(originalId, normalizedId);
  }
  const candidate = {
    id: normalizedId,
    bbox: normalizeBbox(input?.bbox),
    score: clampNumber(input?.score, 0, 1),
    source: String(input?.source || "imported"),
    detector: input?.detector ? String(input.detector) : undefined,
    reasons: arrayOfStrings(input?.reasons),
    review_status: ["pending", "accepted", "ignored"].includes(input?.review_status)
      ? input.review_status
      : "pending",
    notes: String(input?.notes || ""),
  };
  if (IGNORE_REASONS.includes(input?.ignore_reason)) {
    candidate.ignore_reason = input.ignore_reason;
  }
  if (!candidate.detector) {
    delete candidate.detector;
  }
  if (candidate.review_status !== "ignored") {
    delete candidate.ignore_reason;
  }
  return candidate;
}

function normalizeAnnotationItem(input, index, candidateIdMap, annotationIdSet) {
  const classAndLabel = normalizeClassAndLabel(input?.class, input?.label);
  const id = normalizeAnnotationId(input?.id, index, annotationIdSet);
  const missingClass = !String(input?.class || "").trim();
  const missingLabelType = !String(input?.label_type || "").trim();
  const missingSourceType = !input?.source?.type;
  const item = {
    id,
    class: classAndLabel.className,
    label: classAndLabel.label,
    label_type: normalizeLabelType(input?.label_type),
    scene_type: normalizeOption(input?.scene_type, SCENE_OPTIONS, "unknown_scene"),
    interactive: Boolean(input?.interactive ?? true),
    action: normalizeOption(input?.action, ACTION_OPTIONS, "unknown_action"),
    visual_bbox: normalizeBbox(input?.visual_bbox),
    hit_bbox: normalizeBbox(input?.hit_bbox || input?.visual_bbox),
    hit_bbox_rule: normalizeHitRule(input?.hit_bbox_rule, input?.visual_bbox, input?.hit_bbox),
    source: normalizeSource(input?.source, candidateIdMap),
    correction_type: normalizeEnum(input?.correction_type, [
      "accepted_as_is",
      "adjusted_visual",
      "expanded_hit_area",
      "custom_hit_area",
      "manual_added",
    ], "manual_added"),
    issue_type: normalizeOption(input?.issue_type, ISSUE_OPTIONS, "none"),
    quality: normalizeQuality(input?.quality),
    notes: String(input?.notes || ""),
  };
  if (item.hit_bbox_rule.mode === "same_as_visual") {
    item.hit_bbox = { ...item.visual_bbox };
  }
  if (item.hit_bbox_rule.mode === "custom" && item.correction_type !== "manual_added") {
    item.correction_type = "custom_hit_area";
  }
  Object.defineProperties(item, {
    __missingClass: {
      value: missingClass,
      enumerable: false,
    },
    __missingSourceType: {
      value: missingSourceType,
      enumerable: false,
    },
    __missingLabelType: {
      value: missingLabelType,
      enumerable: false,
    },
  });
  return item;
}

function normalizeAnnotationId(value, index, used) {
  const raw = String(value || "");
  let id = /^ann_\d{6}$/.test(raw) ? raw : formatId("ann", index + 1);
  while (used.has(id)) {
    id = formatId("ann", maxNumericId([...used, id], "ann") + 1);
  }
  used.add(id);
  return id;
}

function normalizeClassAndLabel(rawClass, rawLabel) {
  const classText = String(rawClass || "").trim();
  const labelText = String(rawLabel ?? "").trim();
  if (CHINESE_CLASS_MAP.has(classText)) {
    return {
      className: CHINESE_CLASS_MAP.get(classText),
      label: labelText || classText,
    };
  }
  return {
    className: normalizeOption(classText, CLASS_OPTIONS, "unknown_button"),
    label: labelText,
  };
}

function normalizeLabelType(value) {
  return normalizeEnum(value, LABEL_TYPE_OPTIONS.map(([option]) => option), "visible_text");
}

function normalizeHitRule(value, visualBox, hitBox) {
  if (typeof value === "string") {
    if (value === "expanded_from_visual") {
      return createHitRule("expanded_from_visual", inferExpandPx(visualBox, hitBox), true);
    }
    if (value === "custom") {
      return createHitRule("custom", 0, false);
    }
    return createHitRule();
  }
  const rule = pickObject(value);
  const mode = normalizeEnum(rule.mode, ["same_as_visual", "expanded_from_visual", "custom"], "same_as_visual");
  return createHitRule(
    mode,
    Math.max(0, Math.round(Number(rule.expand_px) || 0)),
    Boolean(rule.sync_enabled ?? mode !== "custom"),
  );
}

function inferExpandPx(visualBox, hitBox) {
  const visual = normalizeBbox(visualBox);
  const hit = normalizeBbox(hitBox);
  if (!hasPositiveBbox(visual) || !hasPositiveBbox(hit)) {
    return 0;
  }
  return Math.max(0, Math.round(Math.max(visual.x - hit.x, visual.y - hit.y, (hit.width - visual.width) / 2, (hit.height - visual.height) / 2)));
}

function normalizeSource(input, candidateIdMap) {
  const source = pickObject(input);
  let type = source.type === "candidate" ? "auto_candidate" : source.type;
  type = normalizeEnum(type, ["manual", "auto_candidate", "imported"], "manual");
  const result = { type };
  if (type === "auto_candidate" && source.candidate_id) {
    result.candidate_id = candidateIdMap.get(String(source.candidate_id)) || String(source.candidate_id);
    if (!/^cand_\d{6}$/.test(result.candidate_id)) {
      result.type = "imported";
      delete result.candidate_id;
    }
  } else if (type === "auto_candidate") {
    result.type = "imported";
  }
  if (result.type === "imported" && source.import_path) {
    result.import_path = String(source.import_path);
  }
  if (source.notes) {
    result.notes = String(source.notes);
  }
  return result;
}

function normalizeLabelMappings(value) {
  const defaults = defaultLabelMappings();
  return {
    classes: unionStrings(defaults.classes, value?.classes),
    scene_types: unionStrings(defaults.scene_types, value?.scene_types),
    actions: unionStrings(defaults.actions, value?.actions),
    issue_types: unionStrings(defaults.issue_types, value?.issue_types),
    qualities: unionStrings(defaults.qualities, value?.qualities),
  };
}

function unionStrings(a, b) {
  return [...new Set([...arrayOfStrings(a), ...arrayOfStrings(b)])];
}

function pickObject(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}

function arrayOfStrings(value) {
  return Array.isArray(value) ? value.map(String).filter(Boolean) : [];
}

function normalizeBbox(value) {
  const box = {
    ...createEmptyBbox(),
    ...pickObject(value),
  };
  return {
    x: Math.max(0, Math.round(Number(box.x) || 0)),
    y: Math.max(0, Math.round(Number(box.y) || 0)),
    width: Math.max(0, Math.round(Number(box.width) || 0)),
    height: Math.max(0, Math.round(Number(box.height) || 0)),
  };
}

function normalizeEnum(value, allowed, fallback) {
  return allowed.includes(value) ? value : fallback;
}

function normalizeOption(value, options, fallback) {
  const allowed = options.map(([option]) => option);
  return allowed.includes(value) ? value : fallback;
}

function normalizeQuality(value) {
  const legacy = {
    approved: "confirmed",
    rejected: "needs_review",
  };
  return normalizeOption(legacy[value] || value, QUALITY_OPTIONS, "reviewed");
}

function clampNumber(value, min, max) {
  const number = Number(value);
  if (!Number.isFinite(number)) {
    return min;
  }
  return Math.min(max, Math.max(min, number));
}

function setSelection(type, id) {
  state.selectedType = type;
  state.selectedId = id;
  state.draftCandidateBox = null;
  state.manualDrawPending = false;
  state.hitSelectionCycle = null;
  render();
}

function selectNextPendingCandidate(processedCandidate, fallbackAnnotation = null) {
  const candidates = state.annotation.candidates;
  const processedIndex = candidates.findIndex((candidate) => candidate.id === processedCandidate.id);
  for (let offset = 1; offset <= candidates.length; offset += 1) {
    const candidate = candidates[(processedIndex + offset + candidates.length) % candidates.length];
    if (candidate?.review_status === "pending") {
      state.selectedType = "candidate";
      state.selectedId = candidate.id;
      state.hitSelectionCycle = null;
      return candidate;
    }
  }

  state.selectedType = fallbackAnnotation ? "annotation" : "candidate";
  state.selectedId = fallbackAnnotation?.id || processedCandidate.id;
  state.hitSelectionCycle = null;
  return null;
}

function revealSelectedCandidate() {
  requestAnimationFrame(() => {
    const row = els.candidateList.querySelector(".item-row.is-selected");
    row?.scrollIntoView({ block: "nearest" });
  });
}

function setDrawMode(mode) {
  state.mode = mode;
  document.querySelectorAll("input[name='drawMode']").forEach((input) => {
    input.checked = input.value === mode;
  });
}

function setStatus(message) {
  els.statusText.textContent = message;
}

function supportsFileSystemAccess() {
  return "showDirectoryPicker" in window && "showOpenFilePicker" in window && "indexedDB" in window;
}

function nowIso() {
  return new Date().toISOString();
}

function sceneLabel(sceneType) {
  return DATASET_SCENE_OPTIONS.find(([value]) => value === sceneType)?.[1] || sceneType;
}

function openDatasetHandleDb() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATASET_HANDLE_DB, 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore(DATASET_HANDLE_STORE);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function saveDatasetRootHandle(handle) {
  const db = await openDatasetHandleDb();
  await new Promise((resolve, reject) => {
    const tx = db.transaction(DATASET_HANDLE_STORE, "readwrite");
    tx.objectStore(DATASET_HANDLE_STORE).put(handle, DATASET_ROOT_HANDLE_KEY);
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}

async function loadDatasetRootHandle() {
  const db = await openDatasetHandleDb();
  const handle = await new Promise((resolve, reject) => {
    const tx = db.transaction(DATASET_HANDLE_STORE, "readonly");
    const request = tx.objectStore(DATASET_HANDLE_STORE).get(DATASET_ROOT_HANDLE_KEY);
    request.onsuccess = () => resolve(request.result || null);
    request.onerror = () => reject(request.error);
  });
  db.close();
  return handle;
}

async function hasReadWritePermission(handle) {
  return (await handle.queryPermission({ mode: "readwrite" })) === "granted";
}

async function ensureReadWritePermission(handle) {
  if (await hasReadWritePermission(handle)) {
    return true;
  }
  return (await handle.requestPermission({ mode: "readwrite" })) === "granted";
}

async function selectDatasetRoot() {
  if (!supportsFileSystemAccess()) {
    setStatus("当前浏览器不支持目录授权。请使用 Chrome / Edge，或继续使用旧的手动保存流程。");
    return;
  }

  try {
    const handle = await window.showDirectoryPicker({ mode: "readwrite" });
    if (!(await ensureReadWritePermission(handle))) {
      setStatus("无法访问训练集目录，请重新选择目录。");
      return;
    }
    await saveDatasetRootHandle(handle);
    await setupDatasetRoot(handle, "训练集根目录已授权。");
  } catch (error) {
    if (error.name !== "AbortError") {
      setStatus(`训练集目录选择失败：${error.message}`);
    }
  }
}

async function restoreDatasetRoot() {
  if (!supportsFileSystemAccess()) {
    setStatus("当前浏览器不支持目录授权。请使用 Chrome / Edge。");
    return;
  }

  try {
    const handle = await loadDatasetRootHandle();
    if (!handle) {
      setStatus("没有可恢复的训练集目录，请先选择训练集根目录。");
      return;
    }
    if (!(await ensureReadWritePermission(handle))) {
      state.dataset.savedHandleAvailable = true;
      renderDatasetState();
      setStatus("无法访问训练集目录，请重新选择目录。");
      return;
    }
    await setupDatasetRoot(handle, "已恢复上次训练集目录。");
  } catch (error) {
    setStatus(`恢复训练集目录失败：${error.message}`);
  }
}

async function initializeDatasetRootHandle() {
  if (!supportsFileSystemAccess()) {
    renderDatasetState();
    return;
  }
  try {
    const handle = await loadDatasetRootHandle();
    if (!handle) {
      renderDatasetState();
      return;
    }
    state.dataset.savedHandleAvailable = true;
    if (await hasReadWritePermission(handle)) {
      await setupDatasetRoot(handle, "已自动恢复训练集目录。");
    } else {
      renderDatasetState();
    }
  } catch {
    renderDatasetState();
  }
}

async function setupDatasetRoot(handle, message) {
  state.dataset.rootHandle = handle;
  state.dataset.rootName = handle.name || "已授权目录";
  state.dataset.savedHandleAvailable = true;
  await ensureDatasetDirectories(handle);
  state.dataset.manifest = await readDatasetManifest(handle);
  await saveDatasetManifest();
  renderDatasetState();
  setStatus(message);
}

async function ensureDatasetDirectories(rootHandle) {
  for (const name of DATASET_REQUIRED_DIRS) {
    await rootHandle.getDirectoryHandle(name, { create: true });
  }
}

async function readDatasetManifest(rootHandle) {
  const existing = await readJsonFile(rootHandle, "manifest.json");
  return normalizeDatasetManifest(existing);
}

function normalizeDatasetManifest(input) {
  const manifest = pickObject(input);
  const now = nowIso();
  const samples = Array.isArray(manifest.samples) ? manifest.samples.map(normalizeManifestSample) : [];
  return {
    ...manifest,
    schema_version: "hotarea-dataset-manifest-v0.1",
    dataset_name: manifest.dataset_name || "training_images",
    project_slug: manifest.project_slug || DATASET_PROJECT_SLUG,
    created_at: manifest.created_at || now,
    updated_at: manifest.updated_at || now,
    samples,
  };
}

function normalizeManifestSample(input) {
  const sample = pickObject(input);
  const imagePath = sample.image_path || sample.image || "";
  const annotationPath = sample.annotation_path || sample.annotation || "";
  const overlayPath = sample.overlay_path || sample.overlay || "";
  const sourceFilename = sample.source_filename || sample.original_filename || "";
  const now = nowIso();
  return {
    ...sample,
    image_id: String(sample.image_id || "").trim(),
    scene_type: String(sample.scene_type || "other"),
    scene_label: String(sample.scene_label || sceneLabel(sample.scene_type || "other")),
    image_path: imagePath,
    annotation_path: annotationPath,
    overlay_path: overlayPath,
    status: String(sample.status || "imported"),
    source_filename: sourceFilename,
    created_at: sample.created_at || now,
    updated_at: sample.updated_at || now,
  };
}

async function readJsonFile(directoryHandle, fileName) {
  try {
    const fileHandle = await directoryHandle.getFileHandle(fileName);
    const file = await fileHandle.getFile();
    return JSON.parse(await file.text());
  } catch (error) {
    if (error.name === "NotFoundError") {
      return null;
    }
    throw error;
  }
}

async function writeTextFile(directoryHandle, fileName, text) {
  const fileHandle = await directoryHandle.getFileHandle(fileName, { create: true });
  const writable = await fileHandle.createWritable();
  await writable.write(text);
  await writable.close();
  return fileHandle;
}

async function writeBlobFile(directoryHandle, fileName, blob) {
  const fileHandle = await directoryHandle.getFileHandle(fileName, { create: true });
  const writable = await fileHandle.createWritable();
  await writable.write(blob);
  await writable.close();
  return fileHandle;
}

async function saveDatasetManifest() {
  if (!state.dataset.rootHandle || !state.dataset.manifest) {
    return;
  }
  state.dataset.manifest.updated_at = nowIso();
  await writeTextFile(state.dataset.rootHandle, "manifest.json", `${JSON.stringify(state.dataset.manifest, null, 2)}\n`);
}

function currentDatasetSample() {
  const sample = state.dataset.currentSample;
  if (!sample?.image_id || !state.dataset.manifest) {
    return null;
  }
  return state.dataset.manifest.samples.find((item) => item.image_id === sample.image_id) || sample;
}

async function updateManifestSample(imageId, updates) {
  const manifest = state.dataset.manifest;
  if (!manifest) {
    return null;
  }
  const index = manifest.samples.findIndex((sample) => sample.image_id === imageId);
  if (index < 0) {
    return null;
  }
  const updated = {
    ...manifest.samples[index],
    ...updates,
    updated_at: nowIso(),
  };
  manifest.samples[index] = updated;
  state.dataset.currentSample = updated;
  await saveDatasetManifest();
  renderDatasetState();
  return updated;
}

async function importDatasetImage() {
  if (!state.dataset.rootHandle || !state.dataset.manifest) {
    setStatus("请先选择训练集根目录。");
    return;
  }
  if (!supportsFileSystemAccess()) {
    setStatus("当前浏览器不支持导入向导。请使用 Chrome / Edge。");
    return;
  }

  try {
    if (!(await ensureReadWritePermission(state.dataset.rootHandle))) {
      setStatus("无法访问训练集目录，请重新选择目录。");
      return;
    }
    const [sourceHandle] = await window.showOpenFilePicker({
      multiple: false,
      types: [
        {
          description: "图片",
          accept: {
            "image/png": [".png"],
            "image/jpeg": [".jpg", ".jpeg"],
            "image/webp": [".webp"],
          },
        },
      ],
    });
    if (!sourceHandle) {
      return;
    }
    const sourceFile = await sourceHandle.getFile();
    const extension = imageFileExtension(sourceFile.name);
    if (!extension) {
      setStatus("导入失败：仅支持 png、jpg、jpeg、webp。");
      return;
    }

    const sceneType = els.datasetSceneSelect.value || "other";
    const imagesDir = await state.dataset.rootHandle.getDirectoryHandle("images", { create: true });
    const imageId = await nextDatasetImageId(sceneType, extension, imagesDir);
    const imageFileName = `${imageId}.${extension}`;
    await writeBlobFile(imagesDir, imageFileName, sourceFile);

    const now = nowIso();
    const sample = {
      image_id: imageId,
      scene_type: sceneType,
      scene_label: sceneLabel(sceneType),
      image_path: `images/${imageFileName}`,
      annotation_path: `annotations/${imageId}.annotation.json`,
      overlay_path: `overlays/${imageId}.overlay.png`,
      status: "imported",
      source_filename: sourceFile.name,
      created_at: now,
      updated_at: now,
      notes: "Imported through the browser annotator dataset wizard.",
    };
    state.dataset.manifest.samples.push(sample);
    state.dataset.currentSample = sample;
    await saveDatasetManifest();

    const copiedHandle = await imagesDir.getFileHandle(imageFileName);
    const copiedFile = await copiedHandle.getFile();
    state.annotation = createEmptyAnnotation();
    state.annotation.image.path = imageFileName;
    state.annotation.review.notes = `Dataset sample: ${imageId}`;
    state.selectedType = null;
    state.selectedId = null;
    state.draftCandidateBox = null;
    loadImageFile(copiedFile, {
      imagePath: imageFileName,
      keepDatasetSample: true,
      status: `导入成功：${imageId}。图片已复制到 images/，manifest.json 已更新。`,
    });
    renderDatasetState();
  } catch (error) {
    if (error.name !== "AbortError") {
      setStatus(`导入新图片失败：${error.message}`);
    }
  }
}

function imageFileExtension(fileName) {
  const match = String(fileName || "").toLowerCase().match(/\.([a-z0-9]+)$/);
  if (!match) {
    return "";
  }
  const extension = match[1] === "jpeg" ? "jpg" : match[1];
  return ["png", "jpg", "webp"].includes(extension) ? extension : "";
}

async function nextDatasetImageId(sceneType, extension, imagesDir) {
  let next = maxDatasetSceneNumber(sceneType) + 1;
  while (true) {
    const imageId = `${state.dataset.projectSlug}_${sceneType}_${String(next).padStart(3, "0")}`;
    if (!state.dataset.manifest.samples.some((sample) => sample.image_id === imageId) && !(await fileExists(imagesDir, `${imageId}.${extension}`))) {
      return imageId;
    }
    next += 1;
  }
}

function maxDatasetSceneNumber(sceneType) {
  const prefix = `${state.dataset.projectSlug}_${sceneType}_`;
  return (state.dataset.manifest?.samples || []).reduce((max, sample) => {
    const id = String(sample.image_id || "");
    if (!id.startsWith(prefix)) {
      return max;
    }
    const number = Number(id.slice(prefix.length));
    return Number.isFinite(number) ? Math.max(max, number) : max;
  }, 0);
}

async function fileExists(directoryHandle, fileName) {
  try {
    await directoryHandle.getFileHandle(fileName);
    return true;
  } catch (error) {
    if (error.name === "NotFoundError") {
      return false;
    }
    throw error;
  }
}

async function saveAnnotationToDataset() {
  const sample = currentDatasetSample();
  if (!state.dataset.rootHandle || !sample) {
    setStatus("当前图片不是训练集导入样本，请使用“下载标注 JSON”手动保存。");
    return;
  }

  try {
    if (!(await ensureReadWritePermission(state.dataset.rootHandle))) {
      setStatus("无法访问训练集目录，请重新选择目录。");
      return;
    }
    updateLabelMappings();
    setUpdatedAt();
    const annotationsDir = await state.dataset.rootHandle.getDirectoryHandle("annotations", { create: true });
    const fileName = `${sample.image_id}.annotation.json`;
    state.annotation.image.path = sample.image_path.split("/").pop() || state.annotation.image.path;
    await writeTextFile(annotationsDir, fileName, formatAnnotation());
    await updateManifestSample(sample.image_id, {
      annotation_path: `annotations/${fileName}`,
      status: "annotated",
      annotation_count: state.annotation.annotations.length,
    });
    setStatus(`标注已保存：annotations/${fileName}，manifest.json 已更新。`);
    render();
  } catch (error) {
    setStatus(`保存到训练集失败：${error.message}`);
  }
}

async function archiveOverlayToDataset(blob) {
  const sample = currentDatasetSample();
  if (!state.dataset.rootHandle || !sample) {
    return false;
  }
  if (!(await ensureReadWritePermission(state.dataset.rootHandle))) {
    setStatus("无法访问训练集目录，请重新选择目录。");
    return true;
  }
  const overlaysDir = await state.dataset.rootHandle.getDirectoryHandle("overlays", { create: true });
  const fileName = `${sample.image_id}.overlay.png`;
  await writeBlobFile(overlaysDir, fileName, blob);
  await updateManifestSample(sample.image_id, {
    overlay_path: `overlays/${fileName}`,
    status: "overlay_exported",
  });
  setStatus(`Overlay 复核图已保存：overlays/${fileName}，manifest.json 已更新。`);
  return true;
}

function runValidation() {
  state.validationReport = buildValidationReport();
  const { errors, warnings, infos } = state.validationReport.summary;
  setStatus(`规则质检完成：错误 ${errors}，警告 ${warnings}，提示 ${infos}。质检报告只报告问题，不会修改 annotation JSON。`);
  render();
}

function buildValidationReport() {
  const issues = [];
  const image = state.annotation.image;
  state.annotation.annotations.forEach((item) => {
    validateAnnotationItem(item, image, issues);
  });
  validateIgnoredCandidates(issues);
  validateHitBboxOverlap(issues);
  const summary = summarizeValidationIssues(issues);
  return {
    schema_version: "hotarea-validation-v0.1",
    image_id: validationImageId(),
    image: {
      path: image.path,
      width: image.width,
      height: image.height,
    },
    generated_at: nowIso(),
    summary,
    issues,
  };
}

function validationImageId() {
  const sample = currentDatasetSample();
  if (sample?.image_id) {
    return sample.image_id;
  }
  return (state.annotation.image.path || "annotation").replace(/\.[^.]+$/, "") || "annotation";
}

function validateAnnotationItem(item, image, issues) {
  const label = String(item.label || "").trim();
  const labelType = normalizeLabelType(item.label_type);
  if (isPlaceholderLabel(label)) {
    addValidationIssue(issues, {
      level: "warning",
      code: "placeholder_label",
      target_type: "annotation",
      target_id: item.id,
      message: "label 使用了占位文本",
      suggestion: "不要把 label 写成“无”。请改为空字符串，并把 label_type 设为 icon_only、image_only 或 transparent_area。",
    });
  }
  if (item.__missingLabelType) {
    addValidationIssue(issues, {
      level: "info",
      code: "missing_label_type",
      target_type: "annotation",
      target_id: item.id,
      message: "旧标注缺少显示文字类型 label_type",
      suggestion: "请确认该对象是有文字、图标按钮、图片按钮、透明热区还是未知。",
    });
  }
  if (labelType === "visible_text" && !label) {
    addValidationIssue(issues, {
      level: "warning",
      code: "missing_label",
      target_type: "annotation",
      target_id: item.id,
      message: "标注缺少按钮显示文字",
      suggestion: "该对象标记为有文字按钮，请填写 UI 上实际可见的文字。",
    });
  }
  if (["icon_only", "image_only", "transparent_area"].includes(labelType) && !label) {
    addValidationIssue(issues, {
      level: "info",
      code: "label_empty_allowed",
      target_type: "annotation",
      target_id: item.id,
      message: `${labelTypeLabel(labelType)}的 label 为空可以接受`,
      suggestion: "请在 notes 中说明图标、图片或透明热区的含义，不要把 label 写成“无”。",
    });
  }
  if (labelType === "unknown" && !label) {
    addValidationIssue(issues, {
      level: "info",
      code: "unknown_label_type",
      target_type: "annotation",
      target_id: item.id,
      message: "显示文字类型仍为未知",
      suggestion: "请复核该对象是否有文字；如果没有文字，请改为图标按钮、图片按钮或透明热区。",
    });
  }
  if (item.__missingClass || !String(item.class || "").trim()) {
    addValidationIssue(issues, {
      level: "error",
      code: "missing_class",
      target_type: "annotation",
      target_id: item.id,
      message: "标注缺少 UI 元素类型",
      suggestion: "请选择 class，用于后续大模型训练数据准备。",
    });
  }
  validateBboxField(item, "visual_bbox", "视觉框", image, issues);
  validateBboxField(item, "hit_bbox", "点击热区", image, issues);
  if (hasPositiveBbox(item.visual_bbox) && hasPositiveBbox(item.hit_bbox) && isHitBboxFarFromVisual(item.visual_bbox, item.hit_bbox)) {
    addValidationIssue(issues, {
      level: "warning",
      code: "visual_hit_offset",
      target_type: "annotation",
      target_id: item.id,
      message: "visual_bbox 与 hit_bbox 偏离较大",
      suggestion: "请检查点击区是否仍然覆盖对应视觉元素，避免热区错位。",
    });
  }
  if (item.__missingSourceType || !item.source?.type) {
    addValidationIssue(issues, {
      level: "warning",
      code: "missing_source_type",
      target_type: "annotation",
      target_id: item.id,
      message: "标注缺少来源类型 source.type",
      suggestion: "请确认该标注来自 manual、auto_candidate 或 imported。",
    });
  }
}

function isPlaceholderLabel(label) {
  return LABEL_PLACEHOLDER_VALUES.has(String(label || "").trim().toLowerCase());
}

function labelTypeLabel(value) {
  return labelForValue(LABEL_TYPE_OPTIONS, value);
}

function validateBboxField(item, field, label, image, issues) {
  const box = item[field];
  if (!hasPositiveBbox(box)) {
    addValidationIssue(issues, {
      level: "error",
      code: `missing_${field}`,
      target_type: "annotation",
      target_id: item.id,
      message: `标注缺少有效${label}`,
      suggestion: `请重新绘制 ${field}，确保宽高大于 0。`,
    });
    return;
  }
  if (isBboxOutOfBounds(box, image)) {
    addValidationIssue(issues, {
      level: "error",
      code: "out_of_bounds",
      target_type: "annotation",
      target_id: item.id,
      message: `${label}超出图片边界`,
      suggestion: "请检查 bbox 坐标是否仍然对应当前原图尺寸。",
    });
  }
  if (box.width < VALIDATION_MIN_BBOX_SIZE || box.height < VALIDATION_MIN_BBOX_SIZE) {
    addValidationIssue(issues, {
      level: "warning",
      code: "bbox_too_small",
      target_type: "annotation",
      target_id: item.id,
      message: `${label}尺寸可能过小`,
      suggestion: "请检查该按钮视觉范围是否完整覆盖。",
    });
  }
}

function validateIgnoredCandidates(issues) {
  state.annotation.candidates.forEach((candidate) => {
    if (candidate.review_status === "ignored" && !candidate.ignore_reason) {
      addValidationIssue(issues, {
        level: "warning",
        code: "missing_ignore_reason",
        target_type: "candidate",
        target_id: candidate.id,
        message: "已忽略 candidate 缺少忽略原因",
        suggestion: "请选择 AI误识别、装饰元素、重复候选、太小或其他原因。",
      });
    }
  });
}

function validateHitBboxOverlap(issues) {
  const annotations = state.annotation.annotations.filter((item) => hasPositiveBbox(item.hit_bbox));
  for (let i = 0; i < annotations.length; i += 1) {
    for (let j = i + 1; j < annotations.length; j += 1) {
      const overlap = bboxIou(annotations[i].hit_bbox, annotations[j].hit_bbox);
      if (overlap >= VALIDATION_OVERLAP_IOU) {
        addValidationIssue(issues, {
          level: "warning",
          code: "hit_bbox_overlap",
          target_type: "annotation",
          target_id: `${annotations[i].id},${annotations[j].id}`,
          message: "同一图片内存在明显重叠的点击热区",
          suggestion: "请检查两个按钮是否重复标注，或点击热区是否过大。",
        });
      }
    }
  }
}

function addValidationIssue(issues, issue) {
  issues.push({
    ...issue,
    message: issue.message,
    suggestion: issue.suggestion,
  });
}

function summarizeValidationIssues(issues) {
  return issues.reduce(
    (summary, issue) => {
      if (issue.level === "error") {
        summary.errors += 1;
      } else if (issue.level === "warning") {
        summary.warnings += 1;
      } else {
        summary.infos += 1;
      }
      return summary;
    },
    { errors: 0, warnings: 0, infos: 0 },
  );
}

function isBboxOutOfBounds(box, image) {
  if (!image.width || !image.height) {
    return false;
  }
  return box.x < 0 || box.y < 0 || box.x + box.width > image.width || box.y + box.height > image.height;
}

function isHitBboxFarFromVisual(visualBox, hitBox) {
  const visualCenter = bboxCenter(visualBox);
  const hitCenter = bboxCenter(hitBox);
  const distance = Math.hypot(visualCenter.x - hitCenter.x, visualCenter.y - hitCenter.y);
  const tolerance = Math.max(visualBox.width, visualBox.height) * VALIDATION_HIT_OFFSET_RATIO;
  return distance > tolerance;
}

function bboxCenter(box) {
  return {
    x: box.x + box.width / 2,
    y: box.y + box.height / 2,
  };
}

function bboxIou(a, b) {
  const x1 = Math.max(a.x, b.x);
  const y1 = Math.max(a.y, b.y);
  const x2 = Math.min(a.x + a.width, b.x + b.width);
  const y2 = Math.min(a.y + a.height, b.y + b.height);
  const intersection = Math.max(0, x2 - x1) * Math.max(0, y2 - y1);
  if (intersection <= 0) {
    return 0;
  }
  const areaA = a.width * a.height;
  const areaB = b.width * b.height;
  return intersection / (areaA + areaB - intersection);
}

async function exportValidationReport() {
  if (!state.validationReport.generated_at) {
    state.validationReport = buildValidationReport();
  }
  const reportText = `${JSON.stringify(state.validationReport, null, 2)}\n`;
  const blob = new Blob([reportText], { type: "application/json" });
  try {
    if (await archiveValidationReportToDataset(reportText)) {
      return;
    }
  } catch (error) {
    setStatus(`质检报告归档失败：${error.message}`);
    return;
  }
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = validationReportDownloadName();
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(link.href);
  setStatus("质检报告已生成下载，annotation JSON 未改变。");
  render();
}

async function archiveValidationReportToDataset(reportText) {
  const sample = currentDatasetSample();
  if (!state.dataset.rootHandle || !sample) {
    return false;
  }
  if (!(await ensureReadWritePermission(state.dataset.rootHandle))) {
    setStatus("无法访问训练集目录，请重新选择目录。");
    return true;
  }
  const reportsDir = await state.dataset.rootHandle.getDirectoryHandle("reports", { create: true });
  const fileName = `${sample.image_id}.validation.json`;
  await writeTextFile(reportsDir, fileName, reportText);
  await updateManifestSample(sample.image_id, {
    validation_report_path: `reports/${fileName}`,
    validation_summary: state.validationReport.summary,
    status: state.validationReport.summary.errors || state.validationReport.summary.warnings ? "needs_review" : currentDatasetSample().status,
  });
  setStatus(`质检报告已保存：reports/${fileName}，manifest.json 已更新。`);
  render();
  return true;
}

function validationReportDownloadName() {
  return `${validationImageId()}.validation.json`;
}

async function exportValidationMarkdownReport() {
  if (!state.validationReport.generated_at) {
    state.validationReport = buildValidationReport();
  }
  const reportText = buildValidationMarkdown(state.validationReport);
  const blob = new Blob([reportText], { type: "text/markdown;charset=utf-8" });
  try {
    if (await archiveValidationMarkdownToDataset(reportText)) {
      return;
    }
  } catch (error) {
    setStatus(`中文质检报告归档失败：${error.message}`);
    return;
  }
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = validationMarkdownDownloadName();
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(link.href);
  setStatus("中文质检报告已生成下载，结构化 validation JSON 未改变。");
  render();
}

async function archiveValidationMarkdownToDataset(reportText) {
  const sample = currentDatasetSample();
  if (!state.dataset.rootHandle || !sample) {
    return false;
  }
  if (!(await ensureReadWritePermission(state.dataset.rootHandle))) {
    setStatus("无法访问训练集目录，请重新选择目录。");
    return true;
  }
  const reportsDir = await state.dataset.rootHandle.getDirectoryHandle("reports", { create: true });
  const fileName = `${sample.image_id}.validation.md`;
  await writeTextFile(reportsDir, fileName, reportText);
  await updateManifestSample(sample.image_id, {
    validation_markdown_path: `reports/${fileName}`,
  });
  setStatus(`中文质检报告已保存：reports/${fileName}，manifest.json 已更新。`);
  render();
  return true;
}

function validationMarkdownDownloadName() {
  return `${validationImageId()}.validation.md`;
}

function buildValidationMarkdown(report) {
  const narrative = buildValidationNarrative(report);
  return [
    `# ${report.image_id} 规则质检中文报告`,
    "",
    ...narrative.lines,
    "",
    "## 质检分类",
    ...narrative.facts.map((fact) => `- ${fact}`),
    "",
    "## 建议检查",
    ...(narrative.recommendations.length ? narrative.recommendations.map((item, index) => `${index + 1}. ${item}`) : ["无需要优先处理的问题。"]),
    "",
    "## 报告说明",
    "- 本报告给人工阅读，基于结构化 validation issues 规则汇总生成。",
    "- 结构化 `.validation.json` 仍然保留，供后续工具和流程使用。",
    "",
  ].join("\n");
}

function buildValidationNarrative(report) {
  const issues = report.issues || [];
  const summary = report.summary || { errors: 0, warnings: 0, infos: 0 };
  const annotationCount = state.annotation.annotations.length;
  const codeSet = new Set(issues.map((issue) => issue.code));
  const seriousText = summary.errors > 0 ? "这张图存在需要优先处理的严重问题。" : "这张图整体没有严重问题。";
  const nextStatus = recommendedValidationStatus(summary);
  const lines = [
    seriousText,
    `共有 ${annotationCount} 个标注对象。`,
    `发现 ${summary.errors || 0} 个严重错误，${summary.warnings || 0} 个建议检查项，${summary.infos || 0} 个提示。`,
    `建议当前样本状态：${nextStatus}。`,
  ];
  const facts = [
    `缺字段：${hasAnyCode(codeSet, ["missing_label", "missing_class", "missing_visual_bbox", "missing_hit_bbox", "missing_source_type", "missing_label_type"]) ? "有" : "无"}`,
    `bbox 越界：${codeSet.has("out_of_bounds") ? "有" : "无"}`,
    `bbox 过小：${codeSet.has("bbox_too_small") ? "有" : "无"}`,
    `visual_bbox / hit_bbox 偏离：${codeSet.has("visual_hit_offset") ? "有" : "无"}`,
    `明显重叠：${codeSet.has("hit_bbox_overlap") ? "有" : "无"}`,
    `无文字按钮 label 提醒：${hasAnyCode(codeSet, ["label_empty_allowed", "placeholder_label", "unknown_label_type"]) ? "有" : "无"}`,
  ];
  const priorityIssues = issues.filter((issue) => issue.level !== "info");
  const readableIssues = priorityIssues.length ? priorityIssues : issues;
  return {
    lines,
    facts,
    recommendations: readableIssues.slice(0, 6).map(issueToNaturalSentence),
  };
}

function recommendedValidationStatus(summary) {
  if ((summary.errors || 0) > 0) {
    return "needs_review，需要先修正严重问题";
  }
  if ((summary.warnings || 0) > 0) {
    return "draft，复核建议项后再升级为 reviewed";
  }
  return "reviewed，可进入人工复核后的可用状态";
}

function hasAnyCode(codeSet, codes) {
  return codes.some((code) => codeSet.has(code));
}

function issueToNaturalSentence(issue) {
  const target = issue.target_id || "当前样本";
  if (issue.code === "missing_label") {
    return `${target} 标记为有文字按钮，但 label 为空，建议填写按钮上实际显示的文字。`;
  }
  if (issue.code === "placeholder_label") {
    return `${target} 的 label 写成了“无/none/null”一类占位文本，建议改为空字符串，并设置正确 label_type。`;
  }
  if (issue.code === "out_of_bounds") {
    return `${target} 的 bbox 超出图片边界，建议按原图重新贴合。`;
  }
  if (issue.code === "bbox_too_small") {
    return `${target} 的 bbox 可能过小，建议确认是否完整覆盖按钮。`;
  }
  if (issue.code === "visual_hit_offset") {
    return `${target} 的 visual_bbox 与 hit_bbox 偏离较大，建议检查点击区是否错位。`;
  }
  if (issue.code === "hit_bbox_overlap") {
    return `${target} 的点击热区明显重叠，建议检查是否重复标注或热区过大。`;
  }
  return `${target}：${issue.message}。${issue.suggestion}`;
}

function renderDatasetState() {
  const rootText = state.dataset.rootHandle
    ? `当前训练集：${state.dataset.rootName}（已授权）`
    : state.dataset.savedHandleAvailable
      ? "当前训练集：未授权，可尝试恢复上次目录"
      : "当前训练集：未选择";
  const sample = currentDatasetSample();
  const sampleText = sample
    ? `当前样本：${sample.image_id} / 场景：${sample.scene_label || sceneLabel(sample.scene_type)} / 状态：${sample.status}`
    : "当前样本：未导入";
  els.datasetRootState.textContent = rootText;
  els.datasetSampleState.textContent = sampleText;
  els.importDatasetImageButton.disabled = !state.dataset.rootHandle;
  els.saveDatasetAnnotationButton.disabled = !state.dataset.rootHandle || !sample || !state.imageLoaded;
}

function loadImageFile(file, options = {}) {
  if (!file) {
    return;
  }

  if (state.imageObjectUrl) {
    URL.revokeObjectURL(state.imageObjectUrl);
  }

  state.imageFile = file;
  state.imageObjectUrl = URL.createObjectURL(file);
  els.sourceImage.onload = () => {
    const previousWidth = state.annotation.image.width;
    const previousHeight = state.annotation.image.height;
    state.annotation.image = {
      ...state.annotation.image,
      path: options.imagePath || file.name,
      width: els.sourceImage.naturalWidth,
      height: els.sourceImage.naturalHeight,
    };
    if (!options.keepDatasetSample) {
      state.dataset.currentSample = null;
    }
    state.imageLoaded = true;
    state.manualDrawPending = false;
    state.candidateSummary = null;
    state.hitSelectionCycle = null;
    state.validationReport = createEmptyValidationReport();
    els.stage.classList.add("has-image");
    updateViewBox();
    setUpdatedAt();

    if (
      (state.annotation.annotations.length > 0 || state.annotation.candidates.length > 0) &&
      previousWidth > 0 &&
      previousHeight > 0 &&
      (previousWidth !== state.annotation.image.width || previousHeight !== state.annotation.image.height)
    ) {
      setStatus("图片尺寸与已加载 JSON 不一致，请人工确认 bbox 是否仍然对应。");
    } else if (options.status) {
      setStatus(options.status);
    } else {
      setStatus("图片已加载，坐标按原始图片像素保存。");
    }

    if (typeof options.onLoad === "function") {
      options.onLoad();
    }
    render();
  };
  els.sourceImage.src = state.imageObjectUrl;
}

function openMomentHandoffDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(MOMENT_HANDOFF_DB, 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(MOMENT_HANDOFF_STORE)) {
        request.result.createObjectStore(MOMENT_HANDOFF_STORE);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function consumeMomentHandoff() {
  if (new URLSearchParams(window.location.search).get("from") !== "moment") {
    return;
  }
  try {
    const database = await openMomentHandoffDatabase();
    const record = await new Promise((resolve, reject) => {
      const transaction = database.transaction(MOMENT_HANDOFF_STORE, "readwrite");
      const store = transaction.objectStore(MOMENT_HANDOFF_STORE);
      const request = store.get(MOMENT_HANDOFF_KEY);
      request.onsuccess = () => {
        const value = request.result;
        store.delete(MOMENT_HANDOFF_KEY);
        resolve(value);
      };
      request.onerror = () => reject(request.error);
    });
    database.close();
    if (!record?.image || !record?.payload?.candidate_document) {
      throw new Error("交接数据不存在或已过期。");
    }
    const file = record.image instanceof File
      ? record.image
      : new File([record.image], record.image_name || "moment-image.png", { type: record.image_type || "image/png" });
    loadImageFile(file, {
      imagePath: record.payload.candidate_document.image?.path || file.name,
      onLoad: () => applyMomentHandoff(record.payload, record),
    });
  } catch (error) {
    document.documentElement.classList.remove("from-moment-pending", "from-moment-ready");
    if (els.momentEntryBadge) els.momentEntryBadge.hidden = true;
    setStatus(`无法载入 Jingwei Moment 结果：${error.message}`);
  }
}

function applyMomentHandoff(payload, handoff = {}) {
  const backendCandidates = payload.candidate_document?.candidates || [];
  const candidateIdMap = new Map();
  state.annotation.candidates = backendCandidates.map((candidate, index) => normalizeCandidate(
    {
      ...candidate,
      detector: "hotarea-cv-opencv-detector",
      review_status: "pending",
      notes: "Transferred from Jingwei Moment; requires human confirmation.",
    },
    index,
    candidateIdMap,
  ));
  const diagnostics = payload.report?.diagnostics || {};
  const visualCount = Number(diagnostics.visual_candidate_count || backendCandidates.length);
  state.candidateSummary = {
    rawRegionCount: visualCount,
    retainedCount: state.annotation.candidates.length,
    preservedCount: 0,
    filteredCount: Array.isArray(diagnostics.suppressed_candidates)
      ? diagnostics.suppressed_candidates.length
      : Math.max(0, visualCount - backendCandidates.length),
    mergedCount: 0,
    highCount: state.annotation.candidates.filter((candidate) => candidate.score >= 0.75).length,
    mediumCount: state.annotation.candidates.filter((candidate) => candidate.score >= 0.45 && candidate.score < 0.75).length,
    lowCount: state.annotation.candidates.filter((candidate) => candidate.score < 0.45).length,
  };
  state.annotation.auto_detection = {
    enabled: true,
    detector: "hotarea-cv-opencv-detector",
    detector_version: "latest-local",
    run_id: payload.run_id,
    created_at: payload.report?.created_at || nowIso(),
    notes: "Transferred from Jingwei Moment; candidates remain pending until human review.",
  };
  state.backendRunId = payload.run_id;
  const transferredSelection = candidateIdMap.get(String(handoff.selected_candidate_id || ""));
  state.selectedType = state.annotation.candidates.length ? "candidate" : null;
  state.selectedId = state.annotation.candidates.some((candidate) => candidate.id === transferredSelection)
    ? transferredSelection
    : state.annotation.candidates[0]?.id || null;
  state.overlayPreviewVisible = state.annotation.candidates.length > 0;
  state.validationReport = createEmptyValidationReport();
  setUpdatedAt();
  setStatus(`已从 Jingwei Moment 带入 ${state.annotation.candidates.length} 个 candidates，仍需人工确认。`);
  if (els.momentEntryBadge) {
    els.momentEntryBadge.hidden = false;
    const selectedText = state.selectedId ? ` · 已保持 ${state.selectedId}` : "";
    els.momentEntryBadge.querySelector("span").textContent = `图像坐标已接管${selectedText}`;
  }
  requestAnimationFrame(() => requestAnimationFrame(() => {
    document.documentElement.classList.add("from-moment-ready");
    updateViewBox();
    window.setTimeout(() => {
      document.documentElement.classList.remove("from-moment-pending", "from-moment-ready");
      if (els.momentEntryBadge) els.momentEntryBadge.hidden = true;
      updateViewBox();
      renderOverlay();
    }, 980);
  }));
}

async function loadJsonFile(file) {
  if (!file) {
    return;
  }

  try {
    const text = await file.text();
    const parsed = JSON.parse(text);
    state.annotation = normalizeAnnotation(parsed);
    state.selectedType = state.annotation.candidates[0] ? "candidate" : state.annotation.annotations[0] ? "annotation" : null;
    state.selectedId = state.annotation.candidates[0]?.id || state.annotation.annotations[0]?.id || null;
    state.draftCandidateBox = null;
    state.manualDrawPending = false;
    state.candidateSummary = null;
    state.hitSelectionCycle = null;
    state.validationReport = createEmptyValidationReport();
    setUpdatedAt();
    updateViewBox();
    if (parsed?.schema_version === ANNOTATION_SCHEMA_VERSION) {
      setStatus("v0.2.2 标注 JSON 已加载，请选择对应图片。");
    }
    render();
  } catch (error) {
    setStatus(`JSON 加载失败：${error.message}`);
  } finally {
    els.jsonInput.value = "";
  }
}

function updateViewBox() {
  const image = state.annotation.image;
  if (image.width > 0 && image.height > 0) {
    els.overlay.setAttribute("viewBox", `0 0 ${image.width} ${image.height}`);
    const availableWidth = Math.max(1, els.stageWrap.clientWidth);
    const availableHeight = Math.max(1, els.stageWrap.clientHeight);
    const scale = Math.min(availableWidth / image.width, availableHeight / image.height);
    els.stage.style.width = `${Math.floor(image.width * scale)}px`;
    els.stage.style.height = `${Math.floor(image.height * scale)}px`;
  }
}

function addAnnotation() {
  if (!state.imageLoaded) {
    setStatus("请先选择或导入图片。");
    return;
  }
  const item = createManualAnnotation();
  state.annotation.annotations.push(item);
  state.selectedType = "annotation";
  state.selectedId = item.id;
  state.draftCandidateBox = null;
  state.manualDrawPending = true;
  state.hitSelectionCycle = null;
  state.overlayPreviewVisible = true;
  setDrawMode("visual_bbox");
  setUpdatedAt();
  setStatus(`已新建手动标注 ${item.id}，请在图片上拖拽绘制视觉框。`);
  render();
}

function deleteSelectedAnnotation() {
  const item = selectedAnnotation();
  if (!item) {
    setStatus("请先选择一条人工确认标注。");
    return;
  }

  const index = state.annotation.annotations.findIndex((annotation) => annotation.id === item.id);
  state.annotation.annotations.splice(index, 1);
  const next = state.annotation.annotations[index] || state.annotation.annotations[index - 1] || null;
  state.selectedType = next ? "annotation" : state.annotation.candidates[0] ? "candidate" : null;
  state.selectedId = next?.id || state.annotation.candidates[0]?.id || null;
  state.manualDrawPending = false;
  setUpdatedAt();
  setStatus(`已删除人工确认标注 ${item.id}。`);
  render();
}

function clearAnnotations() {
  state.annotation.candidates = [];
  state.annotation.annotations = [];
  state.selectedType = null;
  state.selectedId = null;
  state.draftCandidateBox = null;
  state.manualDrawPending = false;
  state.candidateSummary = null;
  setUpdatedAt();
  setStatus("已清空当前图片的候选框和人工确认标注。");
  render();
}

async function generateAiCandidates() {
  if (!state.imageLoaded || !els.sourceImage.complete || !els.sourceImage.naturalWidth) {
    setStatus("请先选择或导入图片，再运行检测。");
    return;
  }
  if (state.candidateGenerationRunning) {
    return;
  }

  if (
    state.annotation.candidates.length > 0 &&
    !window.confirm("当前已有候选框。将保留已确认、已忽略和已被正式标注引用的候选，并替换其余待处理候选。是否继续？")
  ) {
    setStatus("已取消检测，现有 candidates 未改变。");
    return;
  }

  state.candidateGenerationRunning = true;
  setStatus("正在调用本地 detector 分析图片...");
  renderActions();
  await new Promise((resolve) => requestAnimationFrame(resolve));

  try {
    await refreshCandidatesFromBackend();

    if (state.annotation.candidates.length > 0) {
      const preservedCount = state.candidateSummary.preservedCount;
      const preservedText = preservedCount > 0 ? `，并保留 ${preservedCount} 个已复核候选` : "";
      setStatus(`检测完成：当前保留 ${state.candidateSummary.retainedCount} 个 candidates${preservedText}。请优先复核高置信度候选。`);
    } else {
      setStatus("检测完成：暂未发现明显 candidates，你可以手动新建标注。");
    }
  } catch (error) {
    setStatus(`检测失败：${error.message}`);
  } finally {
    state.candidateGenerationRunning = false;
    render();
  }
}

async function discardBackendRun() {
  if (!state.backendRunId) {
    return;
  }
  const runId = state.backendRunId;
  state.backendRunId = null;
  try {
    await fetch(`${BACKEND_API}/discard?run_id=${encodeURIComponent(runId)}`, {
      method: "POST",
      keepalive: true,
    });
  } catch (_error) {
    // 后端还会按 TTL 清理；关闭或重载页面时不阻塞用户。
  }
}

async function requestLatestDetectorRun() {
  if (window.location.protocol === "file:") {
    throw new Error("当前页面未连接本地后端，请通过“启动 hotarea-cv 标注平台”打开。");
  }
  if (!state.imageFile) {
    throw new Error("缺少当前图片文件，请重新选择或导入图片。");
  }

  const imageBlob = state.imageFile;
  const imageName = state.annotation.image.path || "image.png";
  let response;
  try {
    response = await fetch(
      `${BACKEND_API}/detect?image_name=${encodeURIComponent(imageName)}`,
      { method: "POST", headers: { "Content-Type": imageBlob.type || "application/octet-stream" }, body: imageBlob },
    );
  } catch (_error) {
    throw new Error("无法连接本地检测后端，请关闭页面后重新运行启动脚本。");
  }
  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload.error || "最新 detector 运行失败。");
  }
  await discardBackendRun();
  state.backendRunId = payload.run_id;
  return payload;
}

async function refreshCandidatesFromBackend() {
  const payload = await requestLatestDetectorRun();
  const preserved = candidatesRequiredForReviewHistory();
  const backendCandidates = payload.candidate_document?.candidates || [];
  const proposals = backendCandidates
    .map((candidate) => ({
      bbox: normalizeBbox(candidate.bbox),
      score: Number(candidate.score || 0),
      source: candidate.source || "opencv_contour",
      detector: "hotarea-cv-opencv-detector",
      reasons: Array.isArray(candidate.reasons) ? candidate.reasons : [],
    }))
    .filter((proposal) => !preserved.some((candidate) => candidateOverlapRatio(proposal.bbox, candidate.bbox) >= 0.7));
  const detected = createCandidatesFromProposals(proposals, preserved);
  state.annotation.candidates = [...preserved, ...detected];
  const diagnostics = payload.report?.diagnostics || {};
  const visualCount = Number(diagnostics.visual_candidate_count || backendCandidates.length);
  state.candidateSummary = {
    rawRegionCount: visualCount,
    retainedCount: state.annotation.candidates.length,
    preservedCount: preserved.length,
    filteredCount: Math.max(0, visualCount - backendCandidates.length),
    mergedCount: 0,
    highCount: state.annotation.candidates.filter((candidate) => candidate.score >= 0.75).length,
    mediumCount: state.annotation.candidates.filter((candidate) => candidate.score >= 0.45 && candidate.score < 0.75).length,
    lowCount: state.annotation.candidates.filter((candidate) => candidate.score < 0.45).length,
  };
  state.annotation.auto_detection = {
    enabled: true,
    detector: "hotarea-cv-opencv-detector",
    detector_version: "latest-local",
    run_id: payload.run_id,
    created_at: payload.report?.created_at || nowIso(),
    notes: "Latest local OpenCV detector generated candidates for human review only.",
  };
  state.selectedType = detected[0] || preserved[0] ? "candidate" : state.annotation.annotations[0] ? "annotation" : null;
  state.selectedId = detected[0]?.id || preserved[0]?.id || state.annotation.annotations[0]?.id || null;
  state.draftCandidateBox = null;
  state.manualDrawPending = false;
  state.hitSelectionCycle = null;
  state.overlayPreviewVisible = detected.length > 0 || preserved.length > 0;
  state.validationReport = createEmptyValidationReport();
  setUpdatedAt();
  return detected;
}

function candidatesRequiredForReviewHistory() {
  const referencedIds = new Set(
    state.annotation.annotations
      .filter((item) => item.source?.type === "auto_candidate")
      .map((item) => item.source.candidate_id),
  );
  return state.annotation.candidates.filter(
    (candidate) => candidate.review_status !== "pending" || referencedIds.has(candidate.id),
  );
}

function createCandidatesFromProposals(proposals, preserved) {
  const usedIds = new Set(preserved.map((candidate) => candidate.id));
  let nextId = 1;
  return proposals.map((proposal) => {
    while (usedIds.has(formatId("cand", nextId))) {
      nextId += 1;
    }
    const id = formatId("cand", nextId);
    usedIds.add(id);
    nextId += 1;
    return {
      id,
      bbox: proposal.bbox,
      score: proposal.score,
      source: proposal.source || "browser_canvas_rules",
      detector: proposal.detector || `${SIMPLE_CANDIDATE_CONFIG.detector}_v${SIMPLE_CANDIDATE_CONFIG.version}`,
      reasons: proposal.reasons,
      review_status: "pending",
      notes: "Detector candidate; requires human confirmation.",
    };
  });
}

function buildCandidateSummary(detection, candidates, preservedCount, overlapFilteredCount) {
  return {
    rawRegionCount: detection.rawRegionCount,
    retainedCount: candidates.length,
    preservedCount,
    filteredCount: detection.filteredCount + overlapFilteredCount,
    mergedCount: detection.mergedCount,
    highCount: candidates.filter((candidate) => candidate.score >= 0.75).length,
    mediumCount: candidates.filter((candidate) => candidate.score >= 0.45 && candidate.score < 0.75).length,
    lowCount: candidates.filter((candidate) => candidate.score < 0.45).length,
  };
}

function detectSimpleCandidateRegions(image) {
  const imageWidth = image.naturalWidth;
  const imageHeight = image.naturalHeight;
  const analysisScale = Math.min(1, SIMPLE_CANDIDATE_CONFIG.maxAnalysisDimension / Math.max(imageWidth, imageHeight));
  const width = Math.max(1, Math.round(imageWidth * analysisScale));
  const height = Math.max(1, Math.round(imageHeight * analysisScale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  context.drawImage(image, 0, 0, width, height);

  const pixels = context.getImageData(0, 0, width, height).data;
  const features = buildCandidateFeatureMasks(pixels, width, height);
  const colorComponents = connectedMaskComponents(dilateMask(features.colorMask, width, height, 1), width, height);
  const contrastComponents = connectedMaskComponents(dilateMask(features.contrastMask, width, height, 1), width, height);
  const rawRegionCount = colorComponents.length + contrastComponents.length;
  const componentProposals = [
    ...colorComponents.map((component) => componentToCandidateProposal(component, "color", features, width, height, imageWidth, imageHeight)),
    ...contrastComponents.map((component) => componentToCandidateProposal(component, "contrast", features, width, height, imageWidth, imageHeight)),
  ].filter(Boolean);
  const mergeResult = mergeCandidateProposals(componentProposals, imageWidth, imageHeight);
  const containerResult = suppressContainerProposals(mergeResult.proposals);
  const qualityProposals = containerResult.proposals.filter(candidateProposalPassesQuality);
  const proposals = qualityProposals
    .sort((a, b) =>
      candidateConfidenceRank(b.score) - candidateConfidenceRank(a.score) ||
      b.priority - a.priority ||
      b.score - a.score ||
      b.bbox.width * b.bbox.height - a.bbox.width * a.bbox.height,
    );

  return {
    proposals,
    rawRegionCount,
    filteredCount:
      rawRegionCount - componentProposals.length +
      containerResult.removedCount +
      containerResult.proposals.length - qualityProposals.length,
    mergedCount: mergeResult.mergedCount,
  };
}

function candidateConfidenceRank(score) {
  return score >= 0.75 ? 2 : score >= 0.45 ? 1 : 0;
}

function buildCandidateFeatureMasks(pixels, width, height) {
  const total = width * height;
  const gray = new Uint8Array(total);
  const saturation = new Uint8Array(total);
  const colorMask = new Uint8Array(total);
  const contrastMask = new Uint8Array(total);

  for (let index = 0; index < total; index += 1) {
    const offset = index * 4;
    const red = pixels[offset];
    const green = pixels[offset + 1];
    const blue = pixels[offset + 2];
    const maximum = Math.max(red, green, blue);
    const minimum = Math.min(red, green, blue);
    const channelSpread = maximum - minimum;
    gray[index] = Math.round(red * 0.299 + green * 0.587 + blue * 0.114);
    saturation[index] = maximum > 0 ? Math.round((channelSpread / maximum) * 255) : 0;
    if (saturation[index] >= 80 && maximum >= 46 && maximum <= 250) {
      colorMask[index] = 1;
    }
  }

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const index = y * width + x;
      let contrast = 0;
      if (x + 1 < width) {
        contrast = Math.max(contrast, Math.abs(gray[index] - gray[index + 1]));
      }
      if (y + 1 < height) {
        contrast = Math.max(contrast, Math.abs(gray[index] - gray[index + width]));
      }
      if (x > 0) {
        contrast = Math.max(contrast, Math.abs(gray[index] - gray[index - 1]));
      }
      if (y > 0) {
        contrast = Math.max(contrast, Math.abs(gray[index] - gray[index - width]));
      }
      if (contrast >= 54) {
        contrastMask[index] = 1;
      }
    }
  }

  return { gray, saturation, colorMask, contrastMask };
}

function dilateMask(mask, width, height, radius) {
  const result = new Uint8Array(mask.length);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const index = y * width + x;
      if (!mask[index]) {
        continue;
      }
      for (let offsetY = -radius; offsetY <= radius; offsetY += 1) {
        const nextY = y + offsetY;
        if (nextY < 0 || nextY >= height) {
          continue;
        }
        for (let offsetX = -radius; offsetX <= radius; offsetX += 1) {
          const nextX = x + offsetX;
          if (nextX >= 0 && nextX < width) {
            result[nextY * width + nextX] = 1;
          }
        }
      }
    }
  }
  return result;
}

function connectedMaskComponents(mask, width, height) {
  const visited = new Uint8Array(mask.length);
  const queue = new Int32Array(mask.length);
  const components = [];

  for (let start = 0; start < mask.length; start += 1) {
    if (!mask[start] || visited[start]) {
      continue;
    }
    let head = 0;
    let tail = 0;
    let minX = width;
    let minY = height;
    let maxX = 0;
    let maxY = 0;
    visited[start] = 1;
    queue[tail++] = start;

    while (head < tail) {
      const index = queue[head++];
      const x = index % width;
      const y = Math.floor(index / width);
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);

      for (let offsetY = -1; offsetY <= 1; offsetY += 1) {
        const nextY = y + offsetY;
        if (nextY < 0 || nextY >= height) {
          continue;
        }
        for (let offsetX = -1; offsetX <= 1; offsetX += 1) {
          const nextX = x + offsetX;
          if (nextX < 0 || nextX >= width || (offsetX === 0 && offsetY === 0)) {
            continue;
          }
          const nextIndex = nextY * width + nextX;
          if (mask[nextIndex] && !visited[nextIndex]) {
            visited[nextIndex] = 1;
            queue[tail++] = nextIndex;
          }
        }
      }
    }

    if (tail >= SIMPLE_CANDIDATE_CONFIG.minComponentPixels) {
      components.push({ minX, minY, maxX, maxY, pixels: tail });
    }
  }

  return components;
}

function componentToCandidateProposal(component, kind, features, analysisWidth, analysisHeight, imageWidth, imageHeight) {
  const scaleX = imageWidth / analysisWidth;
  const scaleY = imageHeight / analysisHeight;
  const padding = kind === "contrast" ? 2 : 1;
  const minX = Math.max(0, component.minX - padding);
  const minY = Math.max(0, component.minY - padding);
  const maxX = Math.min(analysisWidth - 1, component.maxX + padding);
  const maxY = Math.min(analysisHeight - 1, component.maxY + padding);
  const bbox = normalizeBbox({
    x: Math.floor(minX * scaleX),
    y: Math.floor(minY * scaleY),
    width: Math.ceil((maxX - minX + 1) * scaleX),
    height: Math.ceil((maxY - minY + 1) * scaleY),
  });
  const imageArea = imageWidth * imageHeight;
  const areaRatio = (bbox.width * bbox.height) / imageArea;
  const aspectRatio = bbox.width / Math.max(1, bbox.height);
  const minDimension = Math.min(bbox.width, bbox.height);
  const edgeMargin = Math.min(imageWidth, imageHeight) * SIMPLE_CANDIDATE_CONFIG.edgeMarginRatio;
  const nearEdge = bbox.x < edgeMargin || bbox.y < edgeMargin || bbox.x + bbox.width > imageWidth - edgeMargin || bbox.y + bbox.height > imageHeight - edgeMargin;
  const touchesHorizontalEdges = bbox.x <= 1 && bbox.x + bbox.width >= imageWidth - 1;
  const touchesVerticalEdges = bbox.y <= 1 && bbox.y + bbox.height >= imageHeight - 1;
  if (
    bbox.width < SIMPLE_CANDIDATE_CONFIG.minWidth ||
    bbox.height < SIMPLE_CANDIDATE_CONFIG.minHeight ||
    areaRatio > SIMPLE_CANDIDATE_CONFIG.maxAreaRatio ||
    areaRatio < SIMPLE_CANDIDATE_CONFIG.minAreaRatio ||
    aspectRatio < 0.2 ||
    aspectRatio > 10 ||
    (nearEdge && areaRatio < 0.0009) ||
    ((touchesHorizontalEdges || touchesVerticalEdges) && areaRatio > 0.08)
  ) {
    return null;
  }

  const stats = candidateRegionStats(minX, minY, maxX, maxY, features, analysisWidth);
  const componentArea = (component.maxX - component.minX + 1) * (component.maxY - component.minY + 1);
  const fillRatio = component.pixels / Math.max(1, componentArea);
  const reasons = [];
  if (kind === "color" || stats.averageSaturation >= 0.3) {
    reasons.push("high_saturation_region");
  }
  if (kind === "contrast" || stats.contrastDensity >= 0.08) {
    reasons.push("high_contrast_region");
  }
  if (aspectRatio >= 0.55 && aspectRatio <= 7) {
    reasons.push("button_like_ratio");
  }
  if (aspectRatio >= 0.65 && aspectRatio <= 7 && fillRatio >= 0.18 && stats.borderContrastDensity >= 0.06) {
    reasons.push("rounded_rect_like_area");
  }
  if (areaRatio >= 0.006 && areaRatio <= 0.06 && aspectRatio >= 1.4 && aspectRatio <= 7) {
    reasons.push("large_rect");
  }
  if (stats.borderContrastDensity >= 0.1) {
    reasons.push("strong_edge_boundary");
  }
  const hasPortraitNavigationLayout = imageHeight >= imageWidth * 1.25;
  if (hasPortraitNavigationLayout && bbox.y + bbox.height >= imageHeight * 0.84 && areaRatio <= 0.05) {
    reasons.push("bottom_nav_position");
  }
  const centerXRatio = (bbox.x + bbox.width / 2) / imageWidth;
  const centerYRatio = (bbox.y + bbox.height / 2) / imageHeight;
  if (centerXRatio >= 0.25 && centerXRatio <= 0.75 && centerYRatio >= 0.48 && centerYRatio <= 0.8 && aspectRatio >= 1.2 && aspectRatio <= 8 && areaRatio >= 0.001 && areaRatio <= 0.05) {
    reasons.push("modal_action_area");
  }
  const hasButtonSurfaceEvidence =
    stats.averageSaturation >= 0.16 ||
    reasons.includes("rounded_rect_like_area") ||
    reasons.includes("strong_edge_boundary");
  if (centerXRatio >= 0.18 && centerXRatio <= 0.82 && centerYRatio >= 0.42 && centerYRatio <= 0.85 && aspectRatio >= 1.5 && aspectRatio <= 8 && areaRatio >= 0.004 && areaRatio <= 0.06 && hasButtonSurfaceEvidence) {
    reasons.push("wide_action_button");
  }
  if (aspectRatio >= 0.65 && aspectRatio <= 1.55 && areaRatio >= 0.001 && areaRatio <= 0.018) {
    reasons.push("icon_button_size");
  }
  if (reasons.length === 0) {
    return null;
  }

  let score =
    0.2 +
    Math.min(0.12, stats.averageSaturation * 0.2) +
    Math.min(0.15, stats.contrastDensity * 0.75) +
    (reasons.includes("button_like_ratio") ? 0.16 : 0) +
    (reasons.includes("rounded_rect_like_area") ? 0.1 : 0) +
    (reasons.includes("large_rect") ? 0.12 : 0) +
    (reasons.includes("strong_edge_boundary") ? 0.12 : 0) +
    (reasons.includes("bottom_nav_position") ? 0.08 : 0) +
    (reasons.includes("modal_action_area") ? 0.06 : 0) +
    (reasons.includes("wide_action_button") ? 0.1 : 0) +
    (reasons.includes("icon_button_size") ? 0.05 : 0);
  if (areaRatio < 0.0015) {
    score -= 0.18;
  }
  if (minDimension < 34) {
    score -= 0.12;
  }
  if (nearEdge && areaRatio < 0.003) {
    score -= 0.1;
  }
  if (areaRatio > 0.1) {
    score -= 0.14;
  }
  if (aspectRatio < 0.4 || aspectRatio > 8) {
    score -= 0.14;
  }
  score = clampNumber(score, 0.05, 0.95);
  const priority =
    score +
    (reasons.includes("large_rect") ? 0.16 : 0) +
    (reasons.includes("modal_action_area") ? 0.13 : 0) +
    (reasons.includes("wide_action_button") ? 0.2 : 0) +
    (reasons.includes("bottom_nav_position") ? 0.11 : 0) +
    (reasons.includes("rounded_rect_like_area") ? 0.08 : 0) +
    (reasons.includes("strong_edge_boundary") ? 0.06 : 0) -
    (areaRatio < 0.0015 ? 0.16 : 0);
  const hasClearBoundary = reasons.includes("rounded_rect_like_area") || reasons.includes("strong_edge_boundary");
  const wideButtonExpansion = hasClearBoundary ? 0.2 : imageHeight > imageWidth ? 0.85 : 0.25;
  const outputBbox = reasons.includes("wide_action_button")
    ? expandCandidateBbox(
      bbox,
      Math.round(bbox.height * wideButtonExpansion),
      Math.round(bbox.height * 0.14),
      imageWidth,
      imageHeight,
    )
    : bbox;
  const outputAreaRatio = (outputBbox.width * outputBbox.height) / imageArea;
  const outputAspectRatio = outputBbox.width / Math.max(1, outputBbox.height);
  const outputMinDimension = Math.min(outputBbox.width, outputBbox.height);
  const outputNearEdge =
    outputBbox.x < edgeMargin ||
    outputBbox.y < edgeMargin ||
    outputBbox.x + outputBbox.width > imageWidth - edgeMargin ||
    outputBbox.y + outputBbox.height > imageHeight - edgeMargin;
  return {
    bbox: outputBbox,
    score: Number(score.toFixed(2)),
    priority: Number(priority.toFixed(3)),
    reasons,
    areaRatio: outputAreaRatio,
    aspectRatio: outputAspectRatio,
    minDimension: outputMinDimension,
    heightRatio: outputBbox.height / imageHeight,
    nearEdge: outputNearEdge,
  };
}

function expandCandidateBbox(bbox, horizontalPadding, verticalPadding, imageWidth, imageHeight) {
  return normalizeBbox({
    x: Math.max(0, bbox.x - horizontalPadding),
    y: Math.max(0, bbox.y - verticalPadding),
    width: Math.min(imageWidth, bbox.x + bbox.width + horizontalPadding) - Math.max(0, bbox.x - horizontalPadding),
    height: Math.min(imageHeight, bbox.y + bbox.height + verticalPadding) - Math.max(0, bbox.y - verticalPadding),
  });
}

function candidateRegionStats(minX, minY, maxX, maxY, features, width) {
  let saturationTotal = 0;
  let contrastPixels = 0;
  let borderContrastPixels = 0;
  let borderSamples = 0;
  let samples = 0;
  for (let y = minY; y <= maxY; y += 2) {
    for (let x = minX; x <= maxX; x += 2) {
      const index = y * width + x;
      saturationTotal += features.saturation[index] / 255;
      contrastPixels += features.contrastMask[index];
      if (x === minX || x >= maxX - 1 || y === minY || y >= maxY - 1) {
        borderContrastPixels += features.contrastMask[index];
        borderSamples += 1;
      }
      samples += 1;
    }
  }
  return {
    averageSaturation: saturationTotal / Math.max(1, samples),
    contrastDensity: contrastPixels / Math.max(1, samples),
    borderContrastDensity: borderContrastPixels / Math.max(1, borderSamples),
  };
}

function candidateProposalPassesQuality(proposal) {
  if (proposal.areaRatio > SIMPLE_CANDIDATE_CONFIG.maxAreaRatio) {
    return false;
  }
  if (proposal.score < SIMPLE_CANDIDATE_CONFIG.minScore) {
    return false;
  }
  if (proposal.areaRatio < 0.0012 && proposal.score < 0.62) {
    return false;
  }
  if (proposal.minDimension < 32 && proposal.score < 0.65) {
    return false;
  }
  if (proposal.nearEdge && proposal.areaRatio < 0.002 && proposal.score < 0.7) {
    return false;
  }
  if (proposal.areaRatio > 0.05 && proposal.aspectRatio < 1.4) {
    return false;
  }
  if (proposal.reasons.includes("wide_action_button") && proposal.heightRatio > 0.11) {
    return false;
  }
  return true;
}

function mergeCandidateProposals(proposals, imageWidth, imageHeight) {
  const merged = [];
  let mergedCount = 0;
  const mergeDistance = Math.max(3, Math.round(Math.min(imageWidth, imageHeight) * 0.008));
  proposals
    .sort((a, b) => b.priority - a.priority || b.score - a.score)
    .forEach((proposal) => {
      const existing = merged.find((item) => candidateBoxesShouldMerge(item, proposal, mergeDistance, imageWidth * imageHeight));
      if (!existing) {
        merged.push({ ...proposal, reasons: [...proposal.reasons] });
        return;
      }
      const overlapsExisting = bboxIntersectionArea(existing.bbox, proposal.bbox) > 0;
      existing.bbox = unionBboxes(existing.bbox, proposal.bbox, imageWidth, imageHeight);
      existing.score = Math.max(existing.score, proposal.score);
      existing.priority = Math.max(existing.priority, proposal.priority);
      existing.reasons = [...new Set([
        ...existing.reasons,
        ...proposal.reasons,
        "merged_nearby_regions",
        ...(!overlapsExisting ? ["merged_text_and_icon"] : []),
      ])];
      refreshProposalGeometry(existing, imageWidth, imageHeight);
      mergedCount += 1;
    });
  return {
    proposals: merged.filter((proposal) => proposal.areaRatio <= SIMPLE_CANDIDATE_CONFIG.maxAreaRatio),
    mergedCount,
  };
}

function suppressContainerProposals(proposals) {
  const kept = proposals.filter((proposal) => {
    const proposalArea = proposal.bbox.width * proposal.bbox.height;
    if (proposal.areaRatio < 0.01) {
      return true;
    }
    const contained = proposals.filter((other) => {
      if (other === proposal) {
        return false;
      }
      const otherArea = other.bbox.width * other.bbox.height;
      const relativeArea = otherArea / Math.max(1, proposalArea);
      return relativeArea >= 0.18 && relativeArea <= 0.7 && candidateOverlapRatio(proposal.bbox, other.bbox) >= 0.85;
    });
    return !contained.some((first, index) =>
      contained.slice(index + 1).some((second) => bboxIou(first.bbox, second.bbox) < 0.15),
    );
  });
  return {
    proposals: kept,
    removedCount: proposals.length - kept.length,
  };
}

function candidateBoxesShouldMerge(first, second, mergeDistance, imageArea) {
  const a = first.bbox;
  const b = second.bbox;
  const areaA = a.width * a.height;
  const areaB = b.width * b.height;
  const areaScale = Math.max(areaA, areaB) / Math.max(1, Math.min(areaA, areaB));
  const overlap = candidateOverlapRatio(a, b);
  const iou = bboxIou(a, b);
  const firstIsAction = first.reasons.includes("modal_action_area") || first.reasons.includes("wide_action_button");
  const secondIsAction = second.reasons.includes("modal_action_area") || second.reasons.includes("wide_action_button");
  if (firstIsAction !== secondIsAction) {
    const actionBox = firstIsAction ? a : b;
    const neighborBox = firstIsAction ? b : a;
    const neighborCenterX = neighborBox.x + neighborBox.width / 2;
    const neighborCenterY = neighborBox.y + neighborBox.height / 2;
    const neighborCenterInsideAction =
      neighborCenterX >= actionBox.x &&
      neighborCenterX <= actionBox.x + actionBox.width &&
      neighborCenterY >= actionBox.y &&
      neighborCenterY <= actionBox.y + actionBox.height;
    if (!neighborCenterInsideAction && overlap < 0.65) {
      return false;
    }
  }
  if (iou >= 0.35 && areaScale <= 4) {
    return true;
  }
  if (overlap >= 0.78 && areaScale <= 6) {
    const larger = areaA >= areaB ? a : b;
    const largerAreaRatio = (larger.width * larger.height) / imageArea;
    const largerAspectRatio = larger.width / Math.max(1, larger.height);
    return largerAreaRatio <= 0.03 && largerAspectRatio >= 0.4 && largerAspectRatio <= 8;
  }
  const horizontalGap = Math.max(0, Math.max(a.x, b.x) - Math.min(a.x + a.width, b.x + b.width));
  const verticalOverlap = Math.max(0, Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y));
  const combined = unionBboxes(a, b, Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER);
  const combinedAreaRatio = (combined.width * combined.height) / imageArea;
  const combinedAspectRatio = combined.width / Math.max(1, combined.height);
  const heightSimilarity = Math.min(a.height, b.height) / Math.max(1, Math.max(a.height, b.height));
  const firstHasControlSurface = ["rounded_rect_like_area", "large_rect", "strong_edge_boundary", "wide_action_button"]
    .some((reason) => first.reasons.includes(reason));
  const secondHasControlSurface = ["rounded_rect_like_area", "large_rect", "strong_edge_boundary", "wide_action_button"]
    .some((reason) => second.reasons.includes(reason));
  const bothHaveButtonShape =
    first.reasons.includes("button_like_ratio") &&
    second.reasons.includes("button_like_ratio");
  const oneIsModalAction =
    first.reasons.includes("modal_action_area") ||
    second.reasons.includes("modal_action_area") ||
    first.reasons.includes("wide_action_button") ||
    second.reasons.includes("wide_action_button");
  const likelySiblingSurfaces =
    firstHasControlSurface &&
    secondHasControlSurface &&
    areaScale <= 3.5 &&
    heightSimilarity >= 0.65;
  const likelyModalSiblings =
    oneIsModalAction &&
    Math.min(first.aspectRatio, second.aspectRatio) >= 1.2 &&
    areaScale <= 6 &&
    heightSimilarity >= 0.45;
  const bothLookLikeSeparateControls =
    bothHaveButtonShape &&
    (likelySiblingSurfaces || likelyModalSiblings) &&
    horizontalGap <= Math.max(mergeDistance, Math.min(a.height, b.height) * 0.75) &&
    verticalOverlap >= Math.min(a.height, b.height) * 0.65;
  if (bothLookLikeSeparateControls) {
    return false;
  }
  const iconTextPair =
    first.reasons.includes("icon_button_size") !== second.reasons.includes("icon_button_size");
  if (
    iconTextPair &&
    combinedAreaRatio <= 0.05 &&
    combinedAspectRatio >= 1.2 &&
    combinedAspectRatio <= 8 &&
    horizontalGap <= Math.max(mergeDistance, Math.min(a.height, b.height) * 0.75) &&
    verticalOverlap >= Math.min(a.height, b.height) * 0.6
  ) {
    return true;
  }
  const bothLookComplete =
    (first.reasons.includes("large_rect") || first.reasons.includes("rounded_rect_like_area")) &&
    (second.reasons.includes("large_rect") || second.reasons.includes("rounded_rect_like_area"));
  return !bothLookComplete &&
    combinedAreaRatio <= 0.035 &&
    combinedAspectRatio >= 0.4 &&
    combinedAspectRatio <= 8 &&
    horizontalGap <= mergeDistance &&
    verticalOverlap >= Math.min(a.height, b.height) * 0.7;
}

function refreshProposalGeometry(proposal, imageWidth, imageHeight) {
  proposal.areaRatio = (proposal.bbox.width * proposal.bbox.height) / (imageWidth * imageHeight);
  proposal.aspectRatio = proposal.bbox.width / Math.max(1, proposal.bbox.height);
  proposal.minDimension = Math.min(proposal.bbox.width, proposal.bbox.height);
  proposal.heightRatio = proposal.bbox.height / imageHeight;
  const edgeMargin = Math.min(imageWidth, imageHeight) * SIMPLE_CANDIDATE_CONFIG.edgeMarginRatio;
  proposal.nearEdge =
    proposal.bbox.x < edgeMargin ||
    proposal.bbox.y < edgeMargin ||
    proposal.bbox.x + proposal.bbox.width > imageWidth - edgeMargin ||
    proposal.bbox.y + proposal.bbox.height > imageHeight - edgeMargin;
}

function candidateOverlapRatio(a, b) {
  const intersection = bboxIntersectionArea(a, b);
  return intersection / Math.max(1, Math.min(a.width * a.height, b.width * b.height));
}

function bboxIntersectionArea(a, b) {
  const width = Math.max(0, Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x));
  const height = Math.max(0, Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y));
  return width * height;
}

function unionBboxes(a, b, imageWidth, imageHeight) {
  const x = Math.max(0, Math.min(a.x, b.x));
  const y = Math.max(0, Math.min(a.y, b.y));
  const right = Math.min(imageWidth, Math.max(a.x + a.width, b.x + b.width));
  const bottom = Math.min(imageHeight, Math.max(a.y + a.height, b.y + b.height));
  return normalizeBbox({ x, y, width: right - x, height: bottom - y });
}

function acceptCandidate() {
  const candidate = selectedCandidate();
  if (!candidate || candidate.review_status !== "pending") {
    setStatus("请选择一个待处理的 candidate。");
    return;
  }

  const annotation = createAnnotationFromCandidate(candidate, {
    visual_bbox: candidate.bbox,
    correction_type: "accepted_as_is",
  });
  candidate.review_status = "accepted";
  delete candidate.ignore_reason;
  state.annotation.annotations.push(annotation);
  state.draftCandidateBox = null;
  state.manualDrawPending = false;
  setUpdatedAt();
  const nextCandidate = selectNextPendingCandidate(candidate, annotation);
  setStatus(nextCandidate
    ? `Jingwei candidate ${candidate.id} 已确认，已自动选择下一个待处理候选 ${nextCandidate.id}。`
    : `Jingwei candidate ${candidate.id} 已确认。当前图片 candidates 已全部处理完成。`);
  render();
  revealSelectedCandidate();
}

function adjustCandidate() {
  const candidate = selectedCandidate();
  if (!candidate || candidate.review_status !== "pending") {
    setStatus("请选择一个待处理的 candidate。");
    return;
  }

  const visual = hasPositiveBbox(state.draftCandidateBox) ? state.draftCandidateBox : candidate.bbox;
  const annotation = createAnnotationFromCandidate(candidate, {
    visual_bbox: visual,
    correction_type: "adjusted_visual",
  });
  candidate.review_status = "accepted";
  delete candidate.ignore_reason;
  state.annotation.annotations.push(annotation);
  state.draftCandidateBox = null;
  state.manualDrawPending = false;
  setUpdatedAt();
  const nextCandidate = selectNextPendingCandidate(candidate, annotation);
  setStatus(nextCandidate
    ? `Jingwei candidate ${candidate.id} 已矫正后确认，已自动选择下一个待处理候选 ${nextCandidate.id}。`
    : `Jingwei candidate ${candidate.id} 已矫正后确认。当前图片 candidates 已全部处理完成。`);
  render();
  revealSelectedCandidate();
}

function ignoreCandidate() {
  const candidate = selectedCandidate();
  if (!candidate || candidate.review_status !== "pending") {
    setStatus("请选择一个待处理的 candidate。");
    return;
  }
  candidate.review_status = "ignored";
  candidate.ignore_reason = els.ignoreReason.value;
  state.draftCandidateBox = null;
  state.manualDrawPending = false;
  setUpdatedAt();
  const nextCandidate = selectNextPendingCandidate(candidate);
  setStatus(nextCandidate
    ? `Jingwei candidate ${candidate.id} 已忽略，已自动选择下一个待处理候选 ${nextCandidate.id}。`
    : `Jingwei candidate ${candidate.id} 已忽略。当前图片 candidates 已全部处理完成。`);
  render();
  revealSelectedCandidate();
}

function syncHitToVisual() {
  const item = selectedAnnotation();
  if (!item || !hasPositiveBbox(item.visual_bbox)) {
    setStatus("请选择已有视觉框的人工确认标注。");
    return;
  }
  item.hit_bbox = { ...item.visual_bbox };
  item.hit_bbox_rule = createHitRule();
  if (item.source.type === "manual") {
    item.correction_type = "manual_added";
  }
  setUpdatedAt();
  setStatus("已设置为“看哪点哪”：点击热区同步视觉框。");
  render();
}

function expandHitArea(px) {
  const item = selectedAnnotation();
  if (!item || !hasPositiveBbox(item.visual_bbox)) {
    setStatus("请选择已有视觉框的人工确认标注。");
    return;
  }
  item.hit_bbox = expandBox(item.visual_bbox, px, state.annotation.image);
  item.hit_bbox_rule = createHitRule("expanded_from_visual", px, true);
  item.correction_type = "expanded_hit_area";
  setUpdatedAt();
  setStatus(`已基于视觉框扩大点击区 ${px}px。`);
  render();
}

function expandBox(box, px, image) {
  const x1 = clamp(box.x - px, 0, image.width);
  const y1 = clamp(box.y - px, 0, image.height);
  const x2 = clamp(box.x + box.width + px, 0, image.width);
  const y2 = clamp(box.y + box.height + px, 0, image.height);
  return {
    x: x1,
    y: y1,
    width: Math.max(0, x2 - x1),
    height: Math.max(0, y2 - y1),
  };
}

function updateField(name, value) {
  const item = selectedAnnotation();
  if (!item || name === "id") {
    return;
  }

  if (name === "interactive") {
    item.interactive = value === "true";
  } else {
    item[name] = value;
  }

  state.validationReport = createEmptyValidationReport();
  updateLabelMappings();
  setUpdatedAt();
  render({ keepFocus: document.activeElement });
}

function updateLabelMappings() {
  state.annotation.label_mappings = normalizeLabelMappings({
    classes: state.annotation.annotations.map((item) => item.class),
    scene_types: state.annotation.annotations.map((item) => item.scene_type),
    actions: state.annotation.annotations.map((item) => item.action),
    issue_types: state.annotation.annotations.map((item) => item.issue_type),
    qualities: state.annotation.annotations.map((item) => item.quality),
  });
}

function downloadAnnotation() {
  updateLabelMappings();
  setUpdatedAt();
  const blob = new Blob([formatAnnotation()], { type: "application/json" });
  const link = document.createElement("a");
  const imageStem = (state.annotation.image.path || "annotation").replace(/\.[^.]+$/, "");
  link.href = URL.createObjectURL(blob);
  link.download = `${imageStem || "annotation"}.annotation.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(link.href);
  setStatus("标注 JSON 已生成下载。");
  render();
}

function showOverlayPreview() {
  if (!state.imageLoaded) {
    setStatus("请先选择本地图片，再显示 Overlay 复核图。");
    return;
  }
  state.overlayPreviewVisible = true;
  setStatus("Overlay 复核图已显示，可复核待确认、已确认、人工调整、已忽略和点击区状态。");
  render();
}

function hideOverlayPreview() {
  state.overlayPreviewVisible = false;
  setStatus("Overlay 复核图已隐藏，annotation JSON 未改变。");
  render();
}

async function downloadOverlayPng() {
  if (!state.imageLoaded || !els.sourceImage.complete) {
    setStatus("请先选择本地图片，再导出 Overlay 复核图 PNG。");
    return;
  }

  state.candidateGenerationRunning = true;
  setStatus("正在运行 Jingwei detector 并生成 Overlay 复核图...");
  renderActions();
  try {
    await refreshCandidatesFromBackend();
  } catch (error) {
    state.candidateGenerationRunning = false;
    setStatus(`Overlay 复核图生成失败：${error.message}`);
    render();
    return;
  }
  state.candidateGenerationRunning = false;
  render();

  const image = state.annotation.image;
  const canvas = document.createElement("canvas");
  canvas.width = image.width;
  canvas.height = image.height;
  const context = canvas.getContext("2d");
  context.drawImage(els.sourceImage, 0, 0, image.width, image.height);
  drawOverlayToCanvas(context);

  canvas.toBlob(async (blob) => {
    if (!blob) {
      setStatus("Overlay 复核图 PNG 导出失败。");
      return;
    }
    try {
      const result = await exportBackendArtifacts(blob);
      setStatus(`本次产品已覆盖保存：${result.image_id}.candidates.json、${result.image_id}.overlay.png、${result.image_id}.report.json。`);
      return;
    } catch (error) {
      setStatus(`Overlay 复核图归档失败：${error.message}`);
      return;
    }
  }, "image/png");
}

async function exportBackendArtifacts(blob) {
  if (!state.backendRunId) {
    throw new Error("缺少 detector run_id，请重新导出。");
  }
  const sample = currentDatasetSample();
  const imageId = sample?.image_id || (state.annotation.image.path || "image").replace(/\.[^.]+$/, "");
  const response = await fetch(
    `${BACKEND_API}/export?run_id=${encodeURIComponent(state.backendRunId)}&image_id=${encodeURIComponent(imageId)}`,
    { method: "POST", headers: { "Content-Type": "image/png" }, body: blob },
  );
  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload.error || "三份产物保存失败。");
  }
  state.backendRunId = null;
  return payload;
}

function overlayDownloadName() {
  const imageStem = (state.annotation.image.path || "overlay").replace(/\.[^.]+$/, "");
  return `${imageStem || "overlay"}.overlay.png`;
}

function formatAnnotation() {
  return `${JSON.stringify(state.annotation, null, 2)}\n`;
}

function pointerToImagePoint(event) {
  const rect = els.sourceImage.getBoundingClientRect();
  const image = state.annotation.image;
  const x = ((event.clientX - rect.left) * image.width) / rect.width;
  const y = ((event.clientY - rect.top) * image.height) / rect.height;
  return {
    x: clamp(Math.round(x), 0, image.width),
    y: clamp(Math.round(y), 0, image.height),
  };
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function boxFromPoints(a, b) {
  return {
    x: Math.min(a.x, b.x),
    y: Math.min(a.y, b.y),
    width: Math.abs(b.x - a.x),
    height: Math.abs(b.y - a.y),
  };
}

function bboxContainsPoint(box, point) {
  return hasPositiveBbox(box) &&
    point.x >= box.x &&
    point.x <= box.x + box.width &&
    point.y >= box.y &&
    point.y <= box.y + box.height;
}

function overlayHitTargetsAtPoint(point) {
  const targets = new Map();
  const addTarget = (type, id, rank, box, label) => {
    if (!bboxContainsPoint(box, point)) {
      return;
    }
    const key = `${type}:${id}`;
    const area = box.width * box.height;
    const existing = targets.get(key);
    if (!existing || area < existing.area) {
      targets.set(key, { type, id, rank, area, label });
    }
  };

  state.annotation.candidates
    .filter((candidate) => candidate.review_status === "pending")
    .forEach((candidate) => addTarget("candidate", candidate.id, 0, candidate.bbox, `待处理候选 ${candidate.id}`));

  state.annotation.annotations.forEach((annotation) => {
    addTarget("annotation", annotation.id, 1, annotation.visual_bbox, `正式标注 ${annotation.id}`);
    if (shouldShowHitBox(annotation)) {
      addTarget("annotation", annotation.id, 1, annotation.hit_bbox, `正式标注 ${annotation.id}`);
    }
  });

  const linkedCandidateIds = new Set(
    state.annotation.annotations
      .filter((annotation) => annotation.source?.type === "auto_candidate")
      .map((annotation) => annotation.source.candidate_id),
  );
  state.annotation.candidates
    .filter((candidate) => candidate.review_status === "accepted" && !linkedCandidateIds.has(candidate.id))
    .forEach((candidate) => addTarget("candidate", candidate.id, 1, candidate.bbox, `已确认候选 ${candidate.id}`));

  state.annotation.candidates
    .filter((candidate) => candidate.review_status === "ignored")
    .forEach((candidate) => addTarget("candidate", candidate.id, 2, candidate.bbox, `已忽略候选 ${candidate.id}`));

  return [...targets.values()].sort((a, b) => a.rank - b.rank || a.area - b.area || a.id.localeCompare(b.id));
}

function selectOverlayAtPointer(event) {
  const targets = overlayHitTargetsAtPoint(pointerToImagePoint(event));
  if (targets.length === 0) {
    state.hitSelectionCycle = null;
    setStatus("点击位置没有可选择的候选框或正式标注。");
    render();
    return;
  }

  const signature = `${state.annotation.image.path}|${targets.map((target) => `${target.type}:${target.id}`).join("|")}`;
  const previous = state.hitSelectionCycle;
  const nearPreviousClick = previous && Math.hypot(event.clientX - previous.clientX, event.clientY - previous.clientY) <= OVERLAP_CYCLE_TOLERANCE;
  const index = previous && previous.signature === signature && nearPreviousClick
    ? (previous.index + 1) % targets.length
    : 0;
  const target = targets[index];

  state.selectedType = target.type;
  state.selectedId = target.id;
  state.draftCandidateBox = null;
  state.manualDrawPending = false;
  state.overlayPreviewVisible = true;
  state.hitSelectionCycle = {
    signature,
    index,
    clientX: event.clientX,
    clientY: event.clientY,
  };
  setStatus(targets.length > 1
    ? `已选中${target.label}；再次点击同一位置可切换其余 ${targets.length - 1} 个重叠框。`
    : `已选中${target.label}。`);
  render();
}

function startDrawing(event) {
  if (!state.imageLoaded) {
    setStatus("请先选择本地图片。");
    return;
  }

  state.overlayPreviewVisible = true;
  state.drawing = {
    pointerId: event.pointerId,
    start: pointerToImagePoint(event),
    startClientX: event.clientX,
    startClientY: event.clientY,
    dragging: false,
    cancelled: false,
    original: null,
  };
  els.overlay.setPointerCapture(event.pointerId);
  event.preventDefault();
}

function moveDrawing(event) {
  if (!state.drawing || event.pointerId !== state.drawing.pointerId) {
    return;
  }
  if (state.drawing.cancelled) {
    return;
  }

  if (!state.drawing.dragging) {
    const distance = Math.hypot(event.clientX - state.drawing.startClientX, event.clientY - state.drawing.startClientY);
    if (distance < POINTER_DRAG_THRESHOLD) {
      return;
    }

    const annotation = selectedAnnotation();
    const candidate = selectedCandidate();
    if (!annotation && candidate?.review_status !== "pending") {
      state.drawing.cancelled = true;
      setStatus("请先点击选择一个待处理候选或正式标注，再拖拽调整框。");
      return;
    }

    state.drawing.dragging = true;
    state.hitSelectionCycle = null;
    if (annotation) {
      state.drawing.original = {
        type: "annotation",
        item: annotation,
        field: state.mode,
        box: { ...annotation[state.mode] },
        hitBox: { ...annotation.hit_bbox },
        hitRule: { ...annotation.hit_bbox_rule },
      };
      annotation[state.mode] = createEmptyBbox();
      if (state.mode === "visual_bbox" && annotation.hit_bbox_rule.mode === "same_as_visual") {
        annotation.hit_bbox = createEmptyBbox();
      }
    } else {
      state.drawing.original = {
        type: "candidate",
        draftBox: state.draftCandidateBox ? { ...state.draftCandidateBox } : null,
      };
      state.draftCandidateBox = createEmptyBbox();
    }
  }

  if (state.drawing.cancelled) {
    return;
  }

  const box = boxFromPoints(state.drawing.start, pointerToImagePoint(event));
  const annotation = selectedAnnotation();
  const candidate = selectedCandidate();
  if (annotation) {
    annotation[state.mode] = box;
    if (state.mode === "visual_bbox" && annotation.hit_bbox_rule.mode === "same_as_visual") {
      annotation.hit_bbox = { ...box };
    }
  } else if (candidate) {
    state.draftCandidateBox = box;
  }

  setUpdatedAt();
  render({ keepFocus: document.activeElement });
}

function endDrawing(event) {
  if (!state.drawing || event.pointerId !== state.drawing.pointerId) {
    return;
  }

  if (els.overlay.hasPointerCapture(event.pointerId)) {
    els.overlay.releasePointerCapture(event.pointerId);
  }

  const interaction = state.drawing;
  state.drawing = null;
  if (event.type === "pointercancel") {
    if (interaction.original?.type === "annotation") {
      interaction.original.item[interaction.original.field] = interaction.original.box;
      interaction.original.item.hit_bbox = interaction.original.hitBox;
      interaction.original.item.hit_bbox_rule = interaction.original.hitRule;
    } else if (interaction.original?.type === "candidate") {
      state.draftCandidateBox = interaction.original.draftBox;
    }
    render();
    return;
  }
  if (interaction.cancelled) {
    render();
    return;
  }
  if (!interaction.dragging) {
    if (state.manualDrawPending) {
      setStatus("请按住鼠标并拖拽至少 4px 绘制视觉框。");
      render();
      return;
    }
    selectOverlayAtPointer(event);
    return;
  }
  const annotation = selectedAnnotation();
  const candidate = selectedCandidate();
  if (annotation) {
    annotation[state.mode] = normalizeBbox(annotation[state.mode]);
    if (!hasPositiveBbox(annotation[state.mode])) {
      if (state.mode === "visual_bbox" && annotation.hit_bbox_rule.mode === "same_as_visual") {
        annotation.hit_bbox = createEmptyBbox();
      }
      state.manualDrawPending = state.mode === "visual_bbox";
      setStatus(state.mode === "visual_bbox" ? "拖拽范围太小，请在图片上重新拖拽绘制视觉框。" : "拖拽范围太小，请重新拖拽绘制点击热区。");
      render();
      return;
    }
    if (state.mode === "visual_bbox" && annotation.hit_bbox_rule.mode === "same_as_visual") {
      annotation.hit_bbox = { ...annotation.visual_bbox };
      annotation.hit_bbox_rule = createHitRule();
    }
    if (state.mode === "hit_bbox") {
      annotation.hit_bbox_rule = createHitRule("custom", 0, false);
      annotation.correction_type = "custom_hit_area";
    }
    state.manualDrawPending = false;
    setStatus(state.mode === "visual_bbox" ? "已创建手动标注，可继续编辑字段。" : `${annotation.id} 的 ${state.mode} 已更新。`);
  } else if (candidate) {
    state.draftCandidateBox = normalizeBbox(state.draftCandidateBox);
    setStatus(`已为 Jingwei candidate ${candidate.id} 暂存调整框，可点击“矫正后确认”。`);
  }
  setUpdatedAt();
  render();
}

function render(options = {}) {
  renderImageMeta();
  renderDatasetState();
  renderLists();
  renderCandidateSummary();
  renderActions();
  renderFields(options.keepFocus);
  renderHints();
  renderValidationReport();
  renderOverlay();
  els.jsonPreview.value = formatAnnotation();
}

function renderImageMeta() {
  const image = state.annotation.image;
  els.imageName.textContent = image.path || "未选择图片";
  els.imageSize.textContent = `${image.width || 0} x ${image.height || 0}`;
  els.candidateCount.textContent = String(state.annotation.candidates.length);
  els.annotationCount.textContent = String(state.annotation.annotations.length);
}

function renderLists() {
  renderCandidateList();
  renderAnnotationList();
}

function renderCandidateList() {
  els.candidateList.innerHTML = "";
  if (state.annotation.candidates.length === 0) {
    appendEmptyRow(els.candidateList, "暂无 candidates");
    return;
  }

  state.annotation.candidates.forEach((candidate) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `item-row${state.selectedType === "candidate" && candidate.id === state.selectedId ? " is-selected" : ""}${candidate.review_status === "ignored" ? " is-ignored" : ""}`;
    const reasonLabels = candidate.reasons.map(candidateReasonLabel);
    button.title = reasonLabels.length > 0 ? `生成原因：${reasonLabels.join(" / ")}\n${candidate.reasons.join(" / ")}` : "未记录生成原因";
    button.addEventListener("click", () => setSelection("candidate", candidate.id));

    const text = document.createElement("div");
    const title = document.createElement("div");
    title.className = "item-title";
    title.textContent = candidate.id;
    const subtitle = document.createElement("div");
    subtitle.className = "item-subtitle";
    subtitle.textContent = `score ${candidate.score.toFixed(2)} / ${candidate.source}`;
    const reasons = document.createElement("div");
    reasons.className = "item-reasons";
    reasons.textContent = reasonLabels.slice(0, 2).join(" · ") || "未记录生成原因";
    text.append(title, subtitle, reasons);

    const flags = document.createElement("div");
    flags.className = "item-flags";
    flags.append(createFlag(candidate.review_status, candidate.review_status === "accepted" ? "ok" : candidate.review_status === "ignored" ? "muted" : "warn"));
    if (candidate.ignore_reason) {
      flags.append(createFlag(candidate.ignore_reason, "muted"));
    }

    button.append(text, flags);
    els.candidateList.appendChild(button);
  });
}

function renderCandidateSummary() {
  els.candidateSummary.replaceChildren();
  const summary = state.candidateSummary;
  if (!summary) {
    els.candidateSummary.textContent = state.annotation.candidates.length > 0
      ? `当前已加载 ${state.annotation.candidates.length} 个候选；原始过滤与合并统计不可用。`
      : "尚未运行检测。";
    return;
  }

  const title = document.createElement("strong");
  title.textContent = `本次保留 ${summary.retainedCount} 个 candidates`;
  const confidence = document.createElement("span");
  confidence.textContent = `高置信度 ${summary.highCount} 个，中置信度 ${summary.mediumCount} 个，低置信度 ${summary.lowCount} 个。`;
  const processing = document.createElement("span");
  processing.textContent = `原始区域 ${summary.rawRegionCount} 个；过滤 ${summary.filteredCount} 个；合并 ${summary.mergedCount} 次；过滤、去重后的有效候选已全部保留。`;
  const guidance = document.createElement("span");
  guidance.className = "summary-guidance";
  guidance.textContent = summary.retainedCount <= 5
    ? "候选较少，遗漏区域请使用“新建标注”手动补充。"
    : "建议优先确认高置信度候选；AI遗漏区域请使用“新建标注”手动补充。";
  els.candidateSummary.append(title, confidence, processing, guidance);
}

function candidateReasonLabel(reason) {
  return CANDIDATE_REASON_LABELS[reason] || reason;
}

function renderAnnotationList() {
  els.annotationList.innerHTML = "";
  if (state.annotation.annotations.length === 0) {
    appendEmptyRow(els.annotationList, "暂无人工确认标注");
    return;
  }

  state.annotation.annotations.forEach((item) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `item-row${state.selectedType === "annotation" && item.id === state.selectedId ? " is-selected" : ""}`;
    button.addEventListener("click", () => setSelection("annotation", item.id));

    const text = document.createElement("div");
    const title = document.createElement("div");
    title.className = "item-title";
    title.textContent = item.id;
    const subtitle = document.createElement("div");
    subtitle.className = "item-subtitle";
    subtitle.textContent = `${labelForValue(CLASS_OPTIONS, item.class)} / ${annotationDisplayLabel(item)}`;
    text.append(title, subtitle);

    const flags = document.createElement("div");
    flags.className = "item-flags";
    flags.append(createFlag(item.hit_bbox_rule.mode, "muted"));
    flags.append(createFlag(item.correction_type, "muted"));

    button.append(text, flags);
    els.annotationList.appendChild(button);
  });
}

function appendEmptyRow(parent, text) {
  const empty = document.createElement("div");
  empty.className = "item-row";
  empty.textContent = text;
  parent.appendChild(empty);
}

function createFlag(label, tone) {
  const span = document.createElement("span");
  span.className = `flag ${tone}`;
  span.textContent = label;
  return span;
}

function annotationDisplayLabel(item) {
  if (item.label) {
    return item.label;
  }
  return labelTypeLabel(item.label_type || "visible_text");
}

function renderActions() {
  const pendingCandidateSelected = selectedCandidate()?.review_status === "pending";
  const annotationSelected = Boolean(selectedAnnotation());
  els.selectionState.textContent = state.selectedType && state.selectedId ? `${state.selectedType === "candidate" ? "Candidate" : "人工确认标注"}：${state.selectedId}` : "未选择";

  [els.acceptCandidateButton, els.adjustCandidateButton, els.ignoreCandidateButton, els.ignoreReason].forEach((element) => {
    element.disabled = !pendingCandidateSelected;
  });
  [els.syncHitButton, ...els.expandButtons, els.deleteAnnotationButton].forEach((element) => {
    element.disabled = !annotationSelected;
  });
  els.showOverlayButton.disabled = !state.imageLoaded || state.overlayPreviewVisible;
  els.hideOverlayButton.disabled = !state.overlayPreviewVisible;
  els.exportOverlayButton.disabled = !state.imageLoaded;
  els.runValidationButton.disabled = !state.imageLoaded;
  els.exportValidationButton.disabled = !state.imageLoaded;
  els.exportValidationMarkdownButton.disabled = !state.imageLoaded;
  els.generateCandidatesButton.disabled = state.candidateGenerationRunning;
  els.generateCandidatesButton.textContent = state.candidateGenerationRunning ? "检测中..." : "开始检测";
}

function renderFields(keepFocus) {
  const item = selectedAnnotation();
  const disabled = !item;
  Object.values(els.fields).forEach((field) => {
    field.disabled = disabled || field.name === "id";
  });

  if (!item) {
    Object.values(els.fields).forEach((field) => {
      field.value = "";
    });
    return;
  }

  els.fields.id.value = item.id;
  els.fields.class.value = item.class;
  els.fields.label.value = item.label;
  els.fields.label_type.value = item.label_type;
  els.fields.scene_type.value = item.scene_type;
  els.fields.interactive.value = String(item.interactive);
  els.fields.action.value = item.action;
  els.fields.issue_type.value = item.issue_type;
  els.fields.quality.value = item.quality;
  els.fields.notes.value = item.notes;

  if (keepFocus && keepFocus instanceof HTMLElement && keepFocus.name) {
    const field = els.fields[keepFocus.name];
    field?.focus();
    if ("selectionStart" in field) {
      const end = field.value.length;
      field.setSelectionRange(end, end);
    }
  }
}

function renderHints() {
  els.hints.innerHTML = "";
  getHints().forEach((message) => {
    const div = document.createElement("div");
    div.className = "hint";
    div.textContent = message;
    els.hints.appendChild(div);
  });
}

function renderValidationReport() {
  const report = state.validationReport || createEmptyValidationReport();
  const summary = report.summary || { errors: 0, warnings: 0, infos: 0 };
  els.validationSummary.innerHTML = "";
  [
    ["错误", summary.errors || 0],
    ["警告", summary.warnings || 0],
    ["提示", summary.infos || 0],
  ].forEach(([label, count]) => {
    const span = document.createElement("span");
    span.textContent = `${label} ${count}`;
    els.validationSummary.appendChild(span);
  });

  els.validationNarrative.innerHTML = "";
  if (!report.generated_at) {
    els.validationNarrative.textContent = "尚未运行规则质检。";
  } else {
    const narrative = buildValidationNarrative(report);
    narrative.lines.forEach((line) => {
      const paragraph = document.createElement("p");
      paragraph.textContent = line;
      els.validationNarrative.appendChild(paragraph);
    });
    if (narrative.recommendations.length) {
      const list = document.createElement("ol");
      narrative.recommendations.slice(0, 4).forEach((text) => {
        const item = document.createElement("li");
        item.textContent = text;
        list.appendChild(item);
      });
      els.validationNarrative.appendChild(list);
    }
  }

  els.validationList.innerHTML = "";
  if (!report.generated_at) {
    appendValidationEmpty("尚未运行规则质检");
    return;
  }
  if (report.issues.length === 0) {
    appendValidationEmpty("未发现基础质检问题");
    return;
  }
  report.issues.forEach((issue) => {
    const row = document.createElement("div");
    row.className = `validation-issue ${issue.level}`;
    row.setAttribute("role", "listitem");

    const title = document.createElement("div");
    title.className = "validation-issue-title";
    const level = document.createElement("span");
    level.textContent = levelLabel(issue.level);
    const code = document.createElement("span");
    code.textContent = issue.code;
    title.append(level, code);

    const target = document.createElement("div");
    target.className = "validation-issue-target";
    target.textContent = `${issue.target_type}：${issue.target_id || "全局"}`;

    const message = document.createElement("div");
    message.textContent = issue.message;

    const suggestion = document.createElement("div");
    suggestion.className = "validation-issue-suggestion";
    suggestion.textContent = `建议：${issue.suggestion}`;

    row.append(title, target, message, suggestion);
    els.validationList.appendChild(row);
  });
}

function appendValidationEmpty(text) {
  const empty = document.createElement("div");
  empty.className = "validation-issue info";
  empty.textContent = text;
  els.validationList.appendChild(empty);
}

function levelLabel(level) {
  if (level === "error") {
    return "错误";
  }
  if (level === "warning") {
    return "警告";
  }
  return "提示";
}

function getHints() {
  const hints = [];
  if (!state.imageLoaded) {
    hints.push("图片未加载。加载 JSON 后仍需要重新选择对应本地图片。");
  }

  const candidate = selectedCandidate();
  if (candidate) {
    if (candidate.review_status === "ignored") {
      hints.push("当前 candidate 已忽略，不会生成人工确认标注。");
    }
    if (hasPositiveBbox(state.draftCandidateBox)) {
      hints.push("当前 candidate 已有暂存调整框，可点击“矫正后确认”。");
    }
    return hints;
  }

  const item = selectedAnnotation();
  if (!item) {
    hints.push("当前没有选中对象。");
    return hints;
  }
  if (state.manualDrawPending && state.mode === "visual_bbox") {
    hints.push("请在图片上拖拽绘制视觉框。AI漏掉的按钮，可以用新建标注手动补充。");
  }
  if (!item.label.trim() && item.label_type === "visible_text") {
    hints.push("当前标注是有文字按钮，建议填写按钮上的实际显示文字。");
  }
  if (!item.label.trim() && ["icon_only", "image_only", "transparent_area"].includes(item.label_type)) {
    hints.push("当前对象允许 label 为空，请在 notes 中说明图标、图片或透明热区含义。");
  }
  if (isPlaceholderLabel(item.label)) {
    hints.push("不要把 label 写成“无”。无文字按钮请留空 label，并设置正确的显示文字类型。");
  }
  BBOX_FIELDS.forEach((field) => {
    if (!hasPositiveBbox(item[field])) {
      hints.push(`当前人工确认标注缺少有效 ${field}，或 bbox 宽高为 0。`);
    }
  });
  return hints;
}

function renderOverlay() {
  els.overlay.innerHTML = "";
  updateViewBox();

  if (!state.overlayPreviewVisible) {
    els.overlay.classList.remove("has-selection");
    return;
  }

  const items = overlayItems();
  els.overlay.classList.toggle("has-selection", items.some((item) => item.selected));
  items.forEach((item) => appendBox(item));
}

function overlayItems() {
  const items = [];
  const linkedCandidateIds = new Set(
    state.annotation.annotations
      .filter((item) => item.source?.type === "auto_candidate")
      .map((item) => item.source.candidate_id),
  );

  state.annotation.candidates.forEach((candidate) => {
    if (candidate.review_status === "accepted" && linkedCandidateIds.has(candidate.id)) {
      return;
    }
    const ignored = candidate.review_status === "ignored";
    const accepted = candidate.review_status === "accepted";
    items.push({
      box: candidate.bbox,
      kind: ignored ? "candidate-ignored" : accepted ? "candidate-accepted" : "candidate-pending",
      selected: state.selectedType === "candidate" && state.selectedId === candidate.id && !hasPositiveBbox(state.draftCandidateBox),
      label: ignored ? `已忽略 ${candidate.id}` : accepted ? `已同意 ${candidate.id}` : `待确认 ${candidate.id}`,
    });
  });

  if (hasPositiveBbox(state.draftCandidateBox)) {
    items.push({
      box: state.draftCandidateBox,
      kind: "draft",
      selected: true,
      label: "调整框",
    });
  }

  state.annotation.annotations.forEach((item) => {
    const selected =
      (state.selectedType === "annotation" && state.selectedId === item.id) ||
      (state.selectedType === "candidate" && item.source?.candidate_id === state.selectedId);
    const showHitBox = shouldShowHitBox(item);
    const adjusted = item.correction_type === "adjusted_visual";
    const accepted = item.source?.type === "auto_candidate" && !adjusted;
    const kind = adjusted ? "candidate-adjusted" : accepted ? "candidate-accepted" : "visual";
    const prefix = adjusted ? "人工矫正" : accepted ? "已同意" : "人工新增";
    items.push({
      box: item.visual_bbox,
      kind,
      selected,
      label: `${prefix} ${item.id}${showHitBox ? " 视觉" : ""}`,
    });
    if (showHitBox) {
      items.push({
        box: item.hit_bbox,
        kind: "hit",
        selected,
        label: `${item.id} 点击区`,
      });
    }
  });

  return items;
}

function shouldShowHitBox(item) {
  return !boxesEqual(item.visual_bbox, item.hit_bbox);
}

function appendBox({ box, kind, selected, label }) {
  if (!hasPositiveBbox(box)) {
    return;
  }

  const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
  rect.setAttribute("x", box.x);
  rect.setAttribute("y", box.y);
  rect.setAttribute("width", box.width);
  rect.setAttribute("height", box.height);
  rect.setAttribute("class", `bbox ${kind}${selected ? " selected" : ""}`);
  els.overlay.appendChild(rect);

  const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
  text.setAttribute("x", box.x + 4);
  text.setAttribute("y", Math.max(14, box.y - 5));
  text.setAttribute("class", `bbox-label ${kind}${selected ? " selected" : ""}`);
  text.textContent = label;
  els.overlay.appendChild(text);
}

function drawOverlayToCanvas(context) {
  const items = overlayItems();
  const hasSelection = items.some((item) => item.selected);
  items.forEach((item) => drawCanvasBox(context, {
    ...item,
    dimmed: hasSelection && !item.selected && item.kind !== "candidate-pending",
  }));
}

function drawCanvasBox(context, { box, kind, selected, dimmed, label }) {
  if (!hasPositiveBbox(box)) {
    return;
  }

  const style = canvasOverlayStyle(kind);
  context.save();
  context.lineJoin = "round";
  context.setLineDash(style.dash);
  if (dimmed) {
    context.globalAlpha = 0.2;
  }

  if (selected) {
    context.fillStyle = "rgba(250, 204, 21, 0.2)";
    context.fillRect(box.x, box.y, box.width, box.height);
    context.setLineDash([]);
    context.strokeStyle = "#7e22ce";
    context.lineWidth = 9;
    context.globalAlpha = 0.75;
    context.strokeRect(box.x, box.y, box.width, box.height);
    context.strokeStyle = "#facc15";
    context.lineWidth = 5;
    context.globalAlpha = 1;
    context.strokeRect(box.x, box.y, box.width, box.height);
  }

  if (!selected) {
    context.globalAlpha = dimmed ? 0.2 : style.alpha;
    context.strokeStyle = style.stroke;
    context.lineWidth = style.width;
    context.strokeRect(box.x, box.y, box.width, box.height);
  }

  context.globalAlpha = dimmed ? 0.25 : 1;
  context.setLineDash([]);
  context.font = "700 14px system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif";
  context.textBaseline = "alphabetic";
  const labelX = box.x + 4;
  const labelY = Math.max(16, box.y - 6);
  context.lineWidth = 4;
  context.strokeStyle = selected ? "#4c1d95" : "#ffffff";
  context.strokeText(label, labelX, labelY);
  context.fillStyle = selected ? "#facc15" : style.label;
  context.fillText(label, labelX, labelY);
  context.restore();
}

function canvasOverlayStyle(kind) {
  const styles = {
    "candidate-pending": {
      stroke: "#38bdf8",
      label: "#0369a1",
      dash: [8, 6],
      width: 2,
      alpha: 0.7,
    },
    "candidate-accepted": {
      stroke: "#2563eb",
      label: "#1d4ed8",
      dash: [],
      width: 3,
      alpha: 0.95,
    },
    "candidate-adjusted": {
      stroke: "#e64832",
      label: "#c2412d",
      dash: [],
      width: 3,
      alpha: 1,
    },
    "candidate-ignored": {
      stroke: "#94a3b8",
      label: "#64748b",
      dash: [4, 6],
      width: 2,
      alpha: 0.55,
    },
    visual: {
      stroke: "#0891b2",
      label: "#0e7490",
      dash: [],
      width: 2,
      alpha: 1,
    },
    hit: {
      stroke: "#f59e0b",
      label: "#b45309",
      dash: [8, 5],
      width: 2,
      alpha: 1,
    },
    draft: {
      stroke: "#e64832",
      label: "#c2412d",
      dash: [5, 5],
      width: 2,
      alpha: 1,
    },
  };
  return styles[kind] || styles.visual;
}

function hasPositiveBbox(box) {
  return Number(box?.width) > 0 && Number(box?.height) > 0;
}

function boxesEqual(a, b) {
  return a?.x === b?.x && a?.y === b?.y && a?.width === b?.width && a?.height === b?.height;
}

function populateSelect(select, options) {
  select.innerHTML = "";
  options.forEach(([value, label]) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = label;
    select.appendChild(option);
  });
}

function labelForValue(options, value) {
  return options.find(([option]) => option === value)?.[1] || value;
}

  populateSelect(els.fields.class, CLASS_OPTIONS);
populateSelect(els.fields.label_type, LABEL_TYPE_OPTIONS);
populateSelect(els.fields.scene_type, SCENE_OPTIONS);
populateSelect(els.fields.action, ACTION_OPTIONS);
populateSelect(els.fields.issue_type, ISSUE_OPTIONS);
populateSelect(els.fields.quality, QUALITY_OPTIONS);
populateSelect(els.datasetSceneSelect, DATASET_SCENE_OPTIONS);

els.imageInput.addEventListener("change", (event) => {
  loadImageFile(event.target.files[0]);
});

els.jsonInput.addEventListener("change", (event) => {
  loadJsonFile(event.target.files[0]);
});

els.downloadButton.addEventListener("click", downloadAnnotation);
els.selectDatasetRootButton.addEventListener("click", selectDatasetRoot);
els.restoreDatasetRootButton.addEventListener("click", restoreDatasetRoot);
els.importDatasetImageButton.addEventListener("click", importDatasetImage);
els.saveDatasetAnnotationButton.addEventListener("click", saveAnnotationToDataset);
els.runValidationButton.addEventListener("click", runValidation);
els.exportValidationButton.addEventListener("click", exportValidationReport);
els.exportValidationMarkdownButton.addEventListener("click", exportValidationMarkdownReport);
els.generateCandidatesButton.addEventListener("click", generateAiCandidates);
els.newAnnotationButton.addEventListener("click", addAnnotation);
els.deleteAnnotationButton.addEventListener("click", deleteSelectedAnnotation);
els.clearButton.addEventListener("click", clearAnnotations);
els.showOverlayButton.addEventListener("click", showOverlayPreview);
els.hideOverlayButton.addEventListener("click", hideOverlayPreview);
els.exportOverlayButton.addEventListener("click", downloadOverlayPng);
els.acceptCandidateButton.addEventListener("click", acceptCandidate);
els.adjustCandidateButton.addEventListener("click", adjustCandidate);
els.ignoreCandidateButton.addEventListener("click", ignoreCandidate);
els.syncHitButton.addEventListener("click", syncHitToVisual);
els.expandButtons.forEach((button) => {
  button.addEventListener("click", () => expandHitArea(Number(button.dataset.expand)));
});

document.querySelectorAll("input[name='drawMode']").forEach((input) => {
  input.addEventListener("change", (event) => {
    setDrawMode(event.target.value);
    state.manualDrawPending = false;
    setStatus(`当前绘制模式：${state.mode === "visual_bbox" ? "视觉框" : "自定义点击热区"}`);
    render();
  });
});

window.addEventListener("resize", updateViewBox);

Object.entries(els.fields).forEach(([name, field]) => {
  field.addEventListener("input", (event) => updateField(name, event.target.value));
  field.addEventListener("change", (event) => updateField(name, event.target.value));
});

els.overlay.addEventListener("pointerdown", startDrawing);
els.overlay.addEventListener("pointermove", moveDrawing);
els.overlay.addEventListener("pointerup", endDrawing);
els.overlay.addEventListener("pointercancel", endDrawing);

window.addEventListener("beforeunload", () => {
  if (!state.backendRunId) {
    return;
  }
  navigator.sendBeacon(`${BACKEND_API}/discard?run_id=${encodeURIComponent(state.backendRunId)}`, new Blob([]));
});

render();
initializeDatasetRootHandle();
consumeMomentHandoff();
