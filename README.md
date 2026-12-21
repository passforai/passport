# PassForAI Passport

[![OpenSSF Best Practices](https://www.bestpractices.dev/projects/18473/badge)](https://www.bestpractices.dev/projects/18473)
[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25443281.svg)](https://doi.org/10.5281/zenodo.25443281)

**AI verification drills from real incidents.**

[PassForAI Passport](https://passforai.org/passport/) is a free, open-source, bilingual (English and Traditional Chinese) public AI literacy program published by **PassForAI Foundation**, a Wyoming public benefit nonprofit corporation.

The program pairs 60 case-based verification drills across six modules with printable checklists, a standalone offline HTML edition, an Educator & Workshop Kit (Markdown and EPUB 3), and a bilingual open dataset.

- **Interactive Web Edition**: [passforai.org/passport/](https://passforai.org/passport/) (English) · [passforai.org/passport/zh/](https://passforai.org/passport/zh/) (繁體中文)
- **Open Dataset**: [huggingface.co/datasets/PassForAI/passport](https://huggingface.co/datasets/PassForAI/passport)
- **Persistent Archive (CERN Zenodo)**: [doi.org/10.5281/zenodo.25443281](https://doi.org/10.5281/zenodo.25443281) · [zenodo.org/communities/passforai](https://zenodo.org/communities/passforai)
- **中文說明**: [README.zh-Hant.md](./README.zh-Hant.md)

---

## Six Modules (60 Case Scenarios)

| # | Module | Stamp | Drill Mechanics | Scenarios |
|---|---|---|---|---|
| 01 | **Truth & Citations** | `PFA-M01` Citation Check | Highlight & Flag, Scenario Triage | 10 |
| 02 | **Framing & Bias** | `PFA-M02` Bias Check | Framing Diff, Scenario Triage | 10 |
| 03 | **Privacy & Data** | `PFA-M03` Data Minimization | Redaction Lab, Scenario Triage | 10 |
| 04 | **Synthetic Media** | `PFA-M04` Provenance Check | Highlight & Flag, Scenario Triage | 10 |
| 05 | **Agent Safety** | `PFA-M05` Permission Limits | Highlight & Flag, Scenario Triage | 10 |
| 06 | **Responsible Use** | `PFA-M06` Human Oversight | Framing Diff, Scenario Triage | 10 |

Each scenario cites a documented public incident, regulatory notice, or peer-reviewed study (`grounded_in`), followed by verification steps and primary references.

---

## Four Open Deliverables

1. **Static Interactive Web App** (`web/`): Built with Astro 5. No login, no third-party fonts or scripts, no cookies set by the site, and local-only progress storage with JSON export/import and print-ready records.
2. **Single-File Offline HTML** (`dist/passforai-passport-offline.html`): All six bilingual modules, four drill engines, local stamps, and checklists packed into one standalone HTML file that runs from a USB drive via `file://` with zero network access.
3. **Educator & Workshop Kit** (`dist/passforai-passport-educator-kit-v1.0.0.zip`): Bilingual student workbooks (Markdown), facilitator answer keys with case citations, and valid EPUB 3 e-books.
4. **Open Bilingual Dataset** (`datasets/`): 120 parallel rows (60 English + 60 Traditional Chinese) in JSONL and Parquet formats, mapped to the UNESCO 2024 AI Competency Framework and SDG 4.

---

## Local Development & Build

Prerequisites: Node.js 20+ and Python 3.10+ (with `pyarrow` and `pandas` for Parquet export).

```bash
# 1. Install root validation dependencies
npm install

# 2. Validate JSON schemas, bilingual parity, psychometrics, and editorial rules
npm run validate

# 3. Validate with live HTTP checks on all external reference URLs
npm run validate:urls

# 4. Export bilingual JSONL + Parquet dataset & Hugging Face Dataset Card
npm run export:datasets

# 5. Build Educator & Workshop Kit (Markdown + EPUB 3 + ZIP)
npm run build:educator-kit

# 6. Build single-file offline HTML & copy download bundles into web/public/downloads/
npm run build:offline

# 7. Install web dependencies and build the static Astro site
npm --prefix web install
npm run build:web
```

---

## Standards, Privacy & Governance

- **UN Digital Public Goods Alignment**: [docs/DPG-ALIGNMENT.md](./docs/DPG-ALIGNMENT.md)
- **UNESCO 2019 OER & 2024 AI Competency Mapping**: [docs/UNESCO-MAPPING.md](./docs/UNESCO-MAPPING.md)
- **Content Quality & Grounding Methodology**: [docs/QUALITY-METHODOLOGY.md](./docs/QUALITY-METHODOLOGY.md)
- **Accessibility Conformance Statement (WCAG 2.2 AA)**: [docs/ACCESSIBILITY.md](./docs/ACCESSIBILITY.md)
- **Privacy Policy**: [PRIVACY.md](./PRIVACY.md)
- **Governance & Editorial Policy**: [GOVERNANCE.md](./GOVERNANCE.md)
- **Contributing (DCO & Translation Guide)**: [CONTRIBUTING.md](./CONTRIBUTING.md)
- **Security Policy**: [SECURITY.md](./SECURITY.md)
- **Code of Conduct**: [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md)

---

## Citation

If you use PassForAI Passport modules, checklists, or datasets in teaching, workshops, or research, please cite:

> Chen, B.-W., & PassForAI Foundation. (2026). *PassForAI Passport: Open Bilingual AI Literacy & Verification Handbook (v1.0.0)*. Zenodo. https://doi.org/10.5281/zenodo.25443281

Machine-readable metadata is provided in [CITATION.cff](./CITATION.cff).

---

## Licensing

- **Source code & tooling**: [MIT License](./LICENSE)
- **Learning modules, checklists, educator kits & datasets**: [Creative Commons Attribution 4.0 International (CC BY 4.0)](./LICENSE-CONTENT)
- **Self-hosted fonts**: SIL Open Font License 1.1 (see [web/public/fonts/FONTS-LICENSE.md](./web/public/fonts/FONTS-LICENSE.md))

Copyright (c) 2026 PassForAI Foundation. Contact: `hello@passforai.org`.
