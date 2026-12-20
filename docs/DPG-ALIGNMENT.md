# Digital Public Goods (DPG) Standard Alignment

This document maps **PassForAI Passport** against all nine indicators of the **Digital Public Goods Standard** maintained by the Digital Public Goods Alliance (DPGA).

| # | DPG Standard Indicator | Alignment & Verifiable Evidence |
|---|---|---|
| **1** | **Relevance to SDGs** | Advances **UN SDG 4 (Quality Education)** through free, multilingual, offline-capable AI literacy and verification resources. Detailed mapping in `docs/UNESCO-MAPPING.md`. |
| **2** | **Use of Approved Open Licenses** | Dual-licensed with zero restrictive clauses: software and build scripts under **MIT** (`LICENSE`), educational content and datasets under **CC BY 4.0** (`LICENSE-CONTENT`), and self-hosted fonts under **SIL OFL 1.1** (`web/public/fonts/FONTS-LICENSE.md`). |
| **3** | **Clear Ownership** | Maintained and stewarded by **PassForAI Foundation** (Wyoming public benefit nonprofit corporation, Filing ID `2026-002161198`). Governance and contributor DCO policy documented in `GOVERNANCE.md` and `CONTRIBUTING.md`. |
| **4** | **Platform Independence** | 100% static client-side architecture with zero proprietary backend, database, or vendor API dependency. Runs on any static web host or offline directly from a single local HTML file (`passforai-passport-offline.html`). |
| **5** | **Documentation** | Publicly documented setup, usage, hardware/browser compatibility (any modern desktop or mobile browser, zero server required), verification methodology, and contribution steps in `README.md`, `README.zh-Hant.md`, `CONTRIBUTING.md`, and `docs/QUALITY-METHODOLOGY.md`. |
| **6** | **Mechanism for Extracting Data** | All source modules, briefings, scenarios, and checklists are stored in open UTF-8 JSON/YAML/Markdown and mirrored as JSONL/Parquet datasets (`datasets/`). Learners can export and import their local progress in open JSON format at any time. |
| **7** | **Adherence to Privacy & Applicable Laws** | No user accounts, no personal data collection, and no application cookies; full transparency disclosure of both local-first operation and hosted static delivery in `PRIVACY.md`. |
| **8** | **Adherence to Standards & Best Practices** | Conforms to WCAG 2.2 AA accessibility, Schema.org `LearningResource` metadata, JSON Schema validation, BCP-47 locale tagging, `CITATION.cff`, CERN Zenodo persistent DOI archiving, and UNESCO 2024 AI Competency Framework alignment. |
| **9** | **Do No Harm by Design (9A / 9B / 9C)** | **9A Privacy & Security**: Local-only progress storage, zero PII collection, security reporting via `SECURITY.md`. **9B Content Integrity**: Defensive scenarios only (no actionable exploit payloads or abuse instructions), primary-source anchoring (`grounded_in`), and public error/bias reporting via GitHub Issue templates. **9C Protection from Harassment**: Contributor Covenant v2.1 enforced via `CODE_OF_CONDUCT.md` with maintainer reporting at `admin@passforai.org`. |
