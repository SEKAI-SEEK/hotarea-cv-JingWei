<div align="center">
  <img src="./apps/annotator/assets/jingwei-logo.png" alt="Jingwei" width="420">

  <h1>Jingwei / 经纬</h1>
  <p><strong>Visual Perception &amp; Interaction Intelligence</strong></p>
  <p><strong>XUANSHU AI — Perception</strong></p>

  <p><a href="./README.md">简体中文</a> · <strong>English</strong></p>

  <p>
    <a href="https://github.com/PowellWells/jingwei/actions/workflows/ci.yml"><img src="./docs/assets/badges/ci.svg" alt="View CI status"></a>
    <a href="./LICENSE"><img src="./docs/assets/badges/license.svg" alt="MIT License"></a>
    <a href="https://github.com/PowellWells/jingwei/stargazers"><img src="./docs/assets/badges/stars.svg" alt="View stars"></a>
    <a href="https://github.com/PowellWells/jingwei/issues"><img src="./docs/assets/badges/issues.svg" alt="View issues"></a>
    <img src="./docs/assets/badges/python.svg" alt="Python 3.11+">
    <img src="./docs/assets/badges/opencv.svg" alt="OpenCV 4.10+">
  </p>
</div>

> The screenshots below come from this repository's current local application. CI, stars, and issues badges link to live pages without freezing or inventing a status or count.

## Overview

Jingwei is the perception product in XUANSHU AI, focused on **Visual Perception & Interaction Intelligence**. This repository contains annotation-first tooling, an OpenCV candidate detector, JSON schemas, the local Moment and professional annotation interfaces, and automated tests. It intentionally excludes model weights, weight checksums, training screenshots, human annotations, private evaluation assets, cloud logs, internal training manifests, and third-party model code.

### Origin & Compatibility

Hotarea CV is Jingwei's original project name, technical starting point, and current core foundation; it is no longer a separate product line. To preserve ecosystem compatibility, the Python package `hotarea_cv`, the `hotarea-cv` distribution and CLI, Schema IDs and versions, internal APIs, detector IDs, storage keys, and JSON contracts remain unchanged for now.

Historical releases such as `clickable-v0-v2.0-frozen`, existing tags, the CHANGELOG, and the MODEL_CARD retain their original meaning. The brand migration does not alter Candidate Detection, Moment, Annotator, Validator, or the semantics of `visual_bbox` and `hit_bbox`.

### XUANSHU AI ecosystem

```text
Jingwei — Perception
Hetu    — Predictive World Model
Gongshu — Embodied Action

Jingwei → Hetu → Gongshu
```

This describes a future ecosystem relationship; it does not claim that the three products currently form a completed end-to-end integration.

The associated model predicts one visual class, `clickable`: UI regions confirmed as visually interactive during the release training process. It is a candidate generator, not a UI automation system or proof of an application's real hit targets.

A star may be decoration or a hidden entrance; a card may be entirely clickable or expose only one icon. Pixel similarity is evidence, not design intent. The project therefore keeps these concepts separate:

- `visual_bbox`: the visible bounds of a button, control, or clickable element.
- `hit_bbox`: the recommended or actual hit area, stored separately.
- `candidates`: OpenCV or model proposals awaiting human review.
- `overlay`: a review image combining visual, hit, candidate, and warning regions.

Both box types use original-pixel coordinates `{ "x", "y", "width", "height" }`. One annotation JSON file maps to one image, and candidates can never overwrite human annotations automatically.

## Demo

```text
UI screenshot
    ↓
OpenCV candidate detection
    ↓  candidates.json (review required)
Human review / dual-box annotation
    ↓  annotation.json (human confirmed)
Read-only validation + overlay
```

Detect candidates for one image:

```bash
hotarea-cv detect \
  --image path/to/ui.png \
  --output path/to/ui.candidates.json
```

The detector preserves `score`, `source`, and `reasons`, including explainable evidence for active dialogs, tiny fragments, and text-line-like regions. Reasons are not interaction actions and never write back to formal annotations.

## Screenshots

<div align="center">
  <img src="./docs/assets/readme/jingwei-moment.png" alt="Current Jingwei Moment local interface" width="100%">
  <p><sub>Jingwei Moment processes one image locally, calls no cloud LLM, and requires human review.</sub></p>
  <img src="./docs/assets/readme/annotation-workbench.png" alt="Current Jingwei professional annotation workbench" width="100%">
  <p><sub>The workbench separates candidate detection, human confirmation, dual-box annotation, read-only checks, and export.</sub></p>
</div>

## Core features

| Capability | Current behavior | Boundary |
| --- | --- | --- |
| OpenCV candidate detector | Generate candidates and explainable reasons from one image | Never reads or modifies formal annotations |
| Jingwei Moment | Import local PNG, JPG, or WebP files and inspect candidate explanations | No cloud LLM and no fabricated progress |
| Professional workbench | Edit visual/hit boxes, labels, scenes, and review state | Formal annotations require human confirmation |
| Validator | Emit error, warning, info, and structured reports | Read-only; no automatic repair |
| Overlay | Visualize visual, hit, candidate, and warning regions | Never changes annotation facts |
| CLI | Provide `detect`, `validate`, and read-only `benchmark` commands | The public package includes no private benchmark data |
| Release boundary | Publish source, schemas, tests, and generic documentation | No model weights, private data, or internal material |

See [visual versus hit bounds](./docs/concepts/visual-vs-hit-bbox.md) and [capability boundaries](./docs/architecture/capability-extension-boundaries.md).

## Quick start

Python 3.11 or later is required.

```bash
git clone https://github.com/PowellWells/jingwei.git
cd jingwei
python -m pip install -e ".[dev]"
hotarea-cv --help
```

The module entry point is also available:

```bash
python -m hotarea_cv detect --image path/to/ui.png --output path/to/ui.candidates.json
```

Validate an annotation without modifying it:

```bash
hotarea-cv validate \
  --annotation path/to/ui.annotation.json \
  --image path/to/ui.png \
  --output path/to/ui.report.json
```

Start the local annotation UI:

```bash
python -m hotarea_cv.server \
  --annotator-dir apps/annotator \
  --dataset-root ./data \
  --open-browser
```

The default address is `http://127.0.0.1:8765/`. Do not open `apps/annotator/index.html` directly: a `file://` page cannot call the detector. Windows users may run `启动 Jingwei 经纬标注平台.cmd` from the repository root. The service starts only the annotation UI and OpenCV detector; it does not load or download any `best.pt` weight. See the [local deployment guide](./docs/deployment/local-annotator.md).

## Project structure

```text
apps/annotator/          Jingwei Moment and professional workbench
src/hotarea_cv/          Detector, validator, server, and CLI
schemas/                 Annotation, candidate, and validation-report schemas
examples/                Generic annotation example
tests/                   Tool, contract, and data-boundary tests
docs/concepts/           Visual/hit dual-box concepts
docs/architecture/       Capability boundaries
docs/deployment/         Local runtime and CloudBase status
docs/project/            Cloud-resource and compliance guidance
MODEL_CARD.md            Frozen-model use and distribution boundary
PUBLIC_RELEASE.md        Public-release review record
release-manifest.json    Machine-readable release inventory
```

## CloudBase configuration

**CloudBase is not integrated in this public release.** There is no environment ID, secret, cloud function, cloud hosting, database, or object-storage configuration, and the local application does not depend on a cloud LLM. Existing functionality requires no CloudBase account or credential.

A future integration must first define static-UI, Python-detector API, identity, tenant isolation, storage, retention, and deletion boundaries. Credentials must be injected through environment variables or a managed secret store. See [CloudBase status](./docs/deployment/cloudbase.md) and the [cloud-resource inventory](./docs/project/cloud-resources.md).

## Checks

```bash
python -m ruff check .
python -m pytest -q
```

GitHub Actions also checks required public-release files and parses key JSON. This README does not pre-claim a passing result; use local output and the [CI page](https://github.com/PowellWells/jingwei/actions/workflows/ci.yml) as the source of truth.

## Roadmap

1. Keep the `clickable-v0-v2.0-frozen` public snapshot consistent with its release manifest.
2. Stabilize the annotation schema, visual/hit dual-box semantics, and human-review boundary.
3. Fix reproducible issues in local annotation, read-only validation, and OpenCV candidates.
4. Improve security, third-party-license, and source-only release audits.
5. Require a separate license, data, and privacy review for any future model or weight distribution.

## Contributing

Focused, reviewable issues and pull requests with validation results are welcome. Read:

- [`CONTRIBUTING.md`](./CONTRIBUTING.md)
- [`CODE_OF_CONDUCT.md`](./CODE_OF_CONDUCT.md)
- [`SECURITY.md`](./SECURITY.md)
- [`CHANGELOG.md`](./CHANGELOG.md)
- [`MODEL_CARD.md`](./MODEL_CARD.md)
- [`THIRD_PARTY_NOTICE.md`](./THIRD_PARTY_NOTICE.md)
- [`docs/project/compliance.md`](./docs/project/compliance.md)

## License

The repository's own source and documentation use the [MIT License](./LICENSE). It grants no rights to external model weights, datasets, screenshots, or third-party frameworks.
