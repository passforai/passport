---
language:
  - en
  - zh
license: cc-by-4.0
pretty_name: PassForAI Passport
size_categories:
  - n<1K
task_categories:
  - question-answering
  - text-classification
tags:
  - ai-literacy
  - digital-public-good
  - oer
  - unesco
  - hallucination-detection
  - privacy
  - agent-safety
  - bilingual
---

# PassForAI Passport Dataset (`PassForAI/passport`)

**PassForAI Passport** is an open, bilingual (English and Traditional Chinese) dataset of practical AI literacy, citation verification, privacy redaction, synthetic-media triage, and agent-safety scenarios maintained by **PassForAI Foundation** (Wyoming public benefit nonprofit corporation, Filing ID `2026-002161198`).

- **Interactive web edition**: https://passforai.org/passport/
- **Open-source repository**: https://github.com/passforai/passport
- **Permanent archival DOI**: https://doi.org/10.5281/zenodo.25443281 (CERN Zenodo community: https://zenodo.org/communities/passforai)
- **License**: Creative Commons Attribution 4.0 International (`CC BY 4.0`)

## Dataset Summary

- **Total rows**: 120 (60 unique scenarios × 2 native-edited language editions: `en` and `zh-Hant`)
- **Audience distribution** (unique scenarios):
  - General & Workplace (`general-workplace`): 30
  - Education & Research (`education-research`): 15
  - Independent & Agent Workflows (`independent-agent`): 15
- **Interactive drill types**:
  - `highlight-flag`: 12
  - `redact-lab`: 6
  - `framing-diff`: 8
  - `scenario-triage`: 34

## Modules

| ID | English Title | Traditional Chinese Title | Scenarios |
|---|---|---|---|
| `m01` | Truth & Citations | 幻覺與假引用 | 10 |
| `m02` | Framing & Bias | 誘導提問與迎合偏誤 | 10 |
| `m03` | Privacy & Data | 隱私遮蔽與資料最小化 | 10 |
| `m04` | Synthetic Media | 換臉、假音檔與假單據 | 10 |
| `m05` | Agent Safety | AI 助理與權限控管 | 10 |
| `m06` | Responsible Use | 署名、揭露與不能外包的判斷 | 10 |

## Schema Fields

| Field | Type | Description |
|---|---|---|
| `row_id` | string | Unique key `<scenario_id>_<locale>` |
| `scenario_id` | string | Canonical scenario identifier (`m01-s01` .. `m06-s10`) |
| `module_id` | string | Module identifier (`m01` .. `m06`) |
| `locale` | string | BCP-47 language tag (`en` or `zh-Hant`) |
| `drill_type` | string | One of `highlight-flag`, `redact-lab`, `framing-diff`, `scenario-triage` |
| `audience` | string | Target setting (`general-workplace`, `education-research`, `independent-agent`) |
| `difficulty` | string | `core`, `applied`, or `advanced` |
| `unesco_dimensions` | list[string] | Mapped dimensions from the UNESCO 2024 AI Competency Framework |
| `title`, `context`, `question` | string | Scenario title, operational setup, and learner prompt |
| `material_json` | string (JSON) | Structured interactive material (segmented excerpts, redaction blocks, or prompt comparisons) |
| `options_json` | string (JSON) | Four options with per-option feedback (for `scenario-triage` and `framing-diff`) |
| `correct_option_id` | string | Correct option letter (`a`–`d`) for choice drills, empty otherwise |
| `explanation` | string | Concise explanation of the verification principle |
| `verification_steps` | list[string] | Reusable verification actions |
| `grounded_in_event`, `grounded_in_url`, `verified_at` | string | Publicly documented real-world case anchor and verification date |
| `references_json` | string (JSON) | Authoritative verification tools and primary reference links |
| `license` | string | `CC-BY-4.0` |

## Grounding & Quality Standards

- Every scenario is anchored to a publicly documented court order, regulatory advisory, security disclosure, or peer-reviewed study (`grounded_in_url` + `verified_at`).
- Characters and illustrative excerpts use realistic composite settings so no private person or firm is targeted, while explanations and verification links are checked against primary official sources.
- Choice drills enforce balanced option lengths (`max/min <= 1.8`), balanced answer positions, and plausible distractors grounded in real misconceptions.

## Known Limitations & Scope

- Scenarios test general AI judgment, verification habits, and safety boundaries; they do not provide medical, mental-health, legal, or tax advice.
- External regulatory and platform pages evolve over time; PassForAI Foundation reviews `verified_at` references on an annual schedule.

## Citation

> Chen, B.-W., & PassForAI Foundation. (2026). *PassForAI Passport: Open Bilingual AI Literacy & Verification Handbook (v1.0.0)*. Zenodo. https://doi.org/10.5281/zenodo.25443281

Please see `CITATION.cff` in the repository for machine-readable citation metadata.
