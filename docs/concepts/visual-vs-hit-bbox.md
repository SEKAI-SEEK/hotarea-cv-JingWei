# visual_bbox 与 hit_bbox

> 查询关键词：visual_bbox、hit_bbox、视觉范围、点击热区、人工确认

`visual_bbox` 和 `hit_bbox` 是 Jingwei / 经纬的核心数据对象。为兼容历史生态，既有 Schema ID、version 和 JSON 字段名称保持不变。二者必须分开记录，不能混用。

## visual_bbox

`visual_bbox` 表示用户视觉上看到的按钮、控件或可点击元素范围。

例如一个按钮的蓝色背景、边框、文字区域整体，通常属于 visual 范围。

## hit_bbox

`hit_bbox` 表示推荐或实际可点击热区。

它可能大于 `visual_bbox`，例如移动端按钮为了更容易点击，实际热区会向四周扩展。它也可能小于视觉范围，例如某些装饰边框不可点击。

## 共同规则

- 坐标基于原始图片像素。
- 不使用百分比。
- bbox 格式为 `x`、`y`、`width`、`height`。
- 二者都应该由人工确认。
- OpenCV candidates 只能作为参考，不能自动覆盖二者。

## 示例

```json
{
  "visual_bbox": { "x": 120, "y": 300, "width": 160, "height": 48 },
  "hit_bbox": { "x": 108, "y": 292, "width": 184, "height": 64 }
}
```
