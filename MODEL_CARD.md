# Model Distribution Notice: clickable-v0-v2.0-frozen

## Status

The code release is completed and frozen. Model weights are intentionally not distributed in this public MIT repository.

## Task

The associated model predicts one visual class, `clickable`: UI regions that were human-confirmed as visually interactive during the release training process. It is a candidate generator, not a UI automation system and not a source of truth about an application's actual hit targets.

## Artifact policy

No model artifact is included in this repository or its Git history. The public release is source-only.

## Intended use

- Generate candidate regions for human review of UI screenshots.
- Assist annotation workflows where people retain final control of the labels.
- Explore broad UI affordances such as buttons, tabs, rows, cards and navigation regions.

## Not intended use

- Executing clicks or controlling third-party applications.
- Inferring the actual hit target behind a screenshot.
- Replacing human confirmation of `visual_bbox`, `hit_bbox`, or interaction intent.
- Safety-critical, access-control, or compliance decisions.

## Human judgment remains essential

A UI image does not reveal all of the author's intent. A cat may be an illustration, a hidden door button, or a non-interactive state indicator. Visual similarity is useful evidence, but it is not proof of clickability. This release therefore keeps AI outputs as candidates and preserves human judgment as the final authority.

## Privacy and data boundary

The public repository intentionally excludes training screenshots, annotations, private evaluation assets, cloud logs, training manifests and model weights. No raw dataset is redistributed.
