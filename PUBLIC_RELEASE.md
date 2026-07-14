# Public Release Record

## Release

- Name: `clickable-v0-v2.0-frozen`
- Status: completed and frozen
- License: MIT for this repository's source code and documentation

## Public-content review

Before creating this release snapshot, the package was checked for credentials and for files that should remain private. The public snapshot excludes:

- training screenshots and human annotation files;
- private evaluation assets;
- cloud result archives, logs and cache files;
- local machine paths, chat temporary paths and internal dataset manifests;
- workflow material referring to third-party datasets or internal experiments.

The public snapshot includes only source code, schemas, tests and generic documentation. It does not include model artifacts or model checksums.

## Reproducibility

```bash
python -m pip install -e ".[dev]"
python -m pytest
python -m ruff check .
```

The public package deliberately does not publish private data or model artifacts needed to recreate the training run. See [MODEL_CARD.md](MODEL_CARD.md) and [THIRD_PARTY_NOTICE.md](THIRD_PARTY_NOTICE.md).
