#!/usr/bin/env node
/**
 * Export PassForAI Passport content/ into Hugging Face dataset artifacts:
 *   - datasets/scenarios.jsonl
 *   - datasets/scenarios.parquet (via Python pyarrow)
 *   - datasets/README.md (Hugging Face Dataset Card)
 */

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'datasets');
fs.mkdirSync(OUT_DIR, { recursive: true });

const LOCALES = ['en', 'zh-Hant'];
const rows = [];
const moduleSummary = new Map();

for (const locale of LOCALES) {
  const modDir = path.join(ROOT, 'content/locales', locale, 'modules');
  if (!fs.existsSync(modDir)) continue;
  const files = fs.readdirSync(modDir).filter((f) => f.endsWith('.json')).sort();

  for (const file of files) {
    const mod = JSON.parse(fs.readFileSync(path.join(modDir, file), 'utf8'));
    if (!moduleSummary.has(mod.id)) {
      moduleSummary.set(mod.id, { id: mod.id, slug: mod.slug, en: '', zh: '', count: 0 });
    }
    const meta = moduleSummary.get(mod.id);
    if (locale === 'en') {
      meta.en = mod.title;
      meta.count = mod.scenarios.length;
    } else {
      meta.zh = mod.title;
    }

    for (const s of mod.scenarios) {
      rows.push({
        row_id: `${s.id}_${locale}`,
        scenario_id: s.id,
        module_id: mod.id,
        module_slug: mod.slug,
        module_title: mod.title,
        locale,
        drill_type: s.drill_type,
        audience: s.audience,
        difficulty: s.difficulty,
        unesco_dimensions: s.unesco_dimensions,
        title: s.title,
        context: s.context,
        question: s.question,
        material_source_origin: s.material?.source_origin ?? '',
        material_json: JSON.stringify(s.material ?? {}),
        options_json: JSON.stringify(s.options ?? []),
        correct_option_id:
          Array.isArray(s.options) ? (s.options.find((o) => o.is_correct)?.id ?? '') : '',
        explanation: s.explanation,
        verification_steps: s.verification_steps,
        grounded_in_event: s.grounded_in.event,
        grounded_in_url: s.grounded_in.url,
        verified_at: s.grounded_in.verified_at,
        references_json: JSON.stringify(s.references ?? []),
        license: 'CC-BY-4.0',
      });
    }
  }
}

const jsonlPath = path.join(OUT_DIR, 'scenarios.jsonl');
fs.writeFileSync(jsonlPath, rows.map((r) => JSON.stringify(r)).join('\n') + '\n', 'utf8');

const parquetPath = path.join(OUT_DIR, 'scenarios.parquet');
execFileSync('python', [path.join(ROOT, 'scripts/jsonl_to_parquet.py'), jsonlPath, parquetPath], {
  stdio: 'inherit',
});

const enRows = rows.filter((r) => r.locale === 'en');
const audCounts = {
  'general-workplace': enRows.filter((r) => r.audience === 'general-workplace').length,
  'education-research': enRows.filter((r) => r.audience === 'education-research').length,
  'independent-agent': enRows.filter((r) => r.audience === 'independent-agent').length,
};
const drillCounts = {
  'highlight-flag': enRows.filter((r) => r.drill_type === 'highlight-flag').length,
  'redact-lab': enRows.filter((r) => r.drill_type === 'redact-lab').length,
  'framing-diff': enRows.filter((r) => r.drill_type === 'framing-diff').length,
  'scenario-triage': enRows.filter((r) => r.drill_type === 'scenario-triage').length,
};

const moduleTable = [...moduleSummary.values()]
  .map((m) => `| \`${m.id}\` | ${m.en} | ${m.zh} | ${m.count} |`)
  .join('\n');

const datasetCard = `---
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

# PassForAI Passport Dataset (\`PassForAI/passport\`)

**PassForAI Passport** is an open, bilingual (English and Traditional Chinese) dataset of practical AI literacy, citation verification, privacy redaction, synthetic-media triage, and agent-safety scenarios maintained by **PassForAI Foundation** (Wyoming public benefit nonprofit corporation, Filing ID \`2026-002161198\`).

- **Interactive web edition**: https://passforai.org/passport/
- **Open-source repository**: https://github.com/passforai/passport
- **Permanent archival DOI**: https://doi.org/10.5281/zenodo.25443281 (CERN Zenodo community: https://zenodo.org/communities/passforai)
- **License**: Creative Commons Attribution 4.0 International (\`CC BY 4.0\`)

## Dataset Summary

- **Total rows**: ${rows.length} (${enRows.length} unique scenarios × 2 native-edited language editions: \`en\` and \`zh-Hant\`)
- **Audience distribution** (unique scenarios):
  - General & Workplace (\`general-workplace\`): ${audCounts['general-workplace']}
  - Education & Research (\`education-research\`): ${audCounts['education-research']}
  - Independent & Agent Workflows (\`independent-agent\`): ${audCounts['independent-agent']}
- **Interactive drill types**:
  - \`highlight-flag\`: ${drillCounts['highlight-flag']}
  - \`redact-lab\`: ${drillCounts['redact-lab']}
  - \`framing-diff\`: ${drillCounts['framing-diff']}
  - \`scenario-triage\`: ${drillCounts['scenario-triage']}

## Modules

| ID | English Title | Traditional Chinese Title | Scenarios |
|---|---|---|---|
${moduleTable}

## Schema Fields

| Field | Type | Description |
|---|---|---|
| \`row_id\` | string | Unique key \`<scenario_id>_<locale>\` |
| \`scenario_id\` | string | Canonical scenario identifier (\`m01-s01\` .. \`m06-s10\`) |
| \`module_id\` | string | Module identifier (\`m01\` .. \`m06\`) |
| \`locale\` | string | BCP-47 language tag (\`en\` or \`zh-Hant\`) |
| \`drill_type\` | string | One of \`highlight-flag\`, \`redact-lab\`, \`framing-diff\`, \`scenario-triage\` |
| \`audience\` | string | Target setting (\`general-workplace\`, \`education-research\`, \`independent-agent\`) |
| \`difficulty\` | string | \`core\`, \`applied\`, or \`advanced\` |
| \`unesco_dimensions\` | list[string] | Mapped dimensions from the UNESCO 2024 AI Competency Framework |
| \`title\`, \`context\`, \`question\` | string | Scenario title, operational setup, and learner prompt |
| \`material_json\` | string (JSON) | Structured interactive material (segmented excerpts, redaction blocks, or prompt comparisons) |
| \`options_json\` | string (JSON) | Four options with per-option feedback (for \`scenario-triage\` and \`framing-diff\`) |
| \`correct_option_id\` | string | Correct option letter (\`a\`–\`d\`) for choice drills, empty otherwise |
| \`explanation\` | string | Concise explanation of the verification principle |
| \`verification_steps\` | list[string] | Reusable verification actions |
| \`grounded_in_event\`, \`grounded_in_url\`, \`verified_at\` | string | Publicly documented real-world case anchor and verification date |
| \`references_json\` | string (JSON) | Authoritative verification tools and primary reference links |
| \`license\` | string | \`CC-BY-4.0\` |

## Grounding & Quality Standards

- Every scenario is anchored to a publicly documented court order, regulatory advisory, security disclosure, or peer-reviewed study (\`grounded_in_url\` + \`verified_at\`).
- Characters and illustrative excerpts use realistic composite settings so no private person or firm is targeted, while explanations and verification links are checked against primary official sources.
- Choice drills enforce balanced option lengths (\`max/min <= 1.8\`), balanced answer positions, and plausible distractors grounded in real misconceptions.

## Known Limitations & Scope

- Scenarios test general AI judgment, verification habits, and safety boundaries; they do not provide medical, mental-health, legal, or tax advice.
- External regulatory and platform pages evolve over time; PassForAI Foundation reviews \`verified_at\` references on an annual schedule.

## Citation

> Chen, B.-W., & PassForAI Foundation. (2026). *PassForAI Passport: Open Bilingual AI Literacy & Verification Handbook (v1.0.0)*. Zenodo. https://doi.org/10.5281/zenodo.25443281

Please see \`CITATION.cff\` in the repository for machine-readable citation metadata.
`;

fs.writeFileSync(path.join(OUT_DIR, 'README.md'), datasetCard, 'utf8');
console.log(`Exported ${rows.length} rows to datasets/scenarios.jsonl, datasets/scenarios.parquet, and datasets/README.md.`);
