#!/usr/bin/env node
/**
 * Gate 1 Automated Content Validator for PassForAI Passport
 *
 * Checks:
 *  1. JSON Schema compliance (blueprint, localized modules, UI dictionaries)
 *  2. 100% bilingual structural alignment (en <-> zh-Hant) & blueprint alignment
 *  3. Real-world grounding (grounded_in + verified_at) & audience distribution
 *  4. Psychometric anti-cueing (length ratio <= 1.8, correct-longest <= 35%, balanced positions)
 *  5. Layered linting:
 *     - Editorial layer ONLY: em-dash, AI clichés, Mainland-isms (zh-Hant), PR fluff (en)
 *     - Material layer: exempt from cliché/scam-word checks so authentic flaws aren't flagged
 *     - Global: optional external brand-isolation blocklist (via PASSFORAI_BLOCKLIST_PATTERNS env)
 *     - Institutional self-reference: no Academy/School/University/College self-labeling
 *     - Public docs: no AI-assisted authoring claims
 *  6. Optional live HTTP URL verification (--check-urls)
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import yaml from 'js-yaml';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const args = new Set(process.argv.slice(2));
const CHECK_URLS = args.has('--check-urls');
const STRICT_URLS = args.has('--strict');

const errors = [];
const warnings = [];
const stats = {
  blueprintScenarios: 0,
  modulesChecked: 0,
  scenariosChecked: 0,
  urlsChecked: 0,
};

function addError(scope, message) {
  errors.push(`[${scope}] ${message}`);
}

function addWarning(scope, message) {
  warnings.push(`[${scope}] ${message}`);
}

function readJson(relPath) {
  const full = path.join(ROOT, relPath);
  return JSON.parse(fs.readFileSync(full, 'utf8'));
}

function readYaml(relPath) {
  const full = path.join(ROOT, relPath);
  return yaml.load(fs.readFileSync(full, 'utf8'));
}

// ---------- Prohibited Patterns ----------

// Optional private blocklist patterns may be injected via PASSFORAI_BLOCKLIST_PATTERNS (comma-separated)
const COMMERCIAL_ISOLATION_PATTERNS = (process.env.PASSFORAI_BLOCKLIST_PATTERNS || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean)
  .map((s) => new RegExp(s, 'i'));

const SCHOOL_SELF_REF_PATTERNS = [
  /\b(academy|school|university|college)\b/i,
  /(學院|學校|大學)/,
];

const ZH_EDITORIAL_BANNED = [
  { name: '破折號', regex: /——|—/ },
  { name: 'AI 起手式/墊詞', regex: /(在這個\s*AI\s*時代|值得注意的是|總而言之|其實|說實話|顯而易見|不可否認|指向同一件事)/ },
  { name: '不是…而是…套話', regex: /不是.{1,25}而是/ },
  { name: '出戲中國用語/AI口號套話', regex: /(視頻|質量|賦能|抓手|落地|小夥伴|許可權|轉賬|披露|幹活|內卷|省心|實時|踩坑|踩的坑|原始碼倉庫|公開倉庫|官方倉庫|套件倉庫|用戶|返利|補丁|報錯|跑通|翻車|交待|順毛摸|身核|核身|投毒|退避|比肩|問責|帶偏|跑偏|硬傷|刷評|工作階段|代理式瀏覽器|思考負荷外包|防身卡|過這五關|同行評審|活鏈|本應用|免死金牌|一起陪葬|高出百倍|雙倍公關危機|之示意素材|牢牢留在人類手裡)/ },
];

const EN_EDITORIAL_BANNED = [
  { name: 'em-dash', regex: /—/ },
  {
    name: 'AI PR cliché',
    regex: /\b(delve|game[- ]changer|tapestry|in today'?s fast[- ]paced|in today'?s digital age|it'?s not just|it is not just|revolutionize|unleash|unlock the power|seamless(?:ly)?|navigating the|prose instructions|prose rules|prose warnings|prose advice|firmly in human hands|converge on one principle|irreversible verbs|illustrated composite)\b/i,
  },
];

const ZH_CHEAP_ABSOLUTE = /(永遠|絕對|完全不需要|100%\s*不會)/;
const EN_CHEAP_ABSOLUTE = /\b(always|never|100%\s*guaranteed|completely unnecessary)\b/i;

function checkCommercialIsolation(text, scope) {
  for (const rx of COMMERCIAL_ISOLATION_PATTERNS) {
    const m = text.match(rx);
    if (m) addError(scope, `Commercial isolation violation: matched "${m[0]}"`);
  }
}

function checkSchoolSelfRef(text, scope) {
  for (const rx of SCHOOL_SELF_REF_PATTERNS) {
    const m = text.match(rx);
    if (m) addError(scope, `Category-mismatch risk in institutional/brand text: matched "${m[0]}"`);
  }
}

function checkEditorialText(text, locale, scope) {
  if (typeof text !== 'string') return;
  checkCommercialIsolation(text, scope);
  const list = locale === 'zh-Hant' ? ZH_EDITORIAL_BANNED : EN_EDITORIAL_BANNED;
  for (const rule of list) {
    const m = text.match(rule.regex);
    if (m) addError(scope, `Editorial lint (${locale} - ${rule.name}): matched "${m[0]}"`);
  }
}

function measureOptionLength(text, locale) {
  if (locale === 'zh-Hant') {
    return text.replace(/\s+/g, '').length;
  }
  return text.trim().replace(/\s+/g, ' ').length;
}

// ---------- Setup AJV ----------

const ajv = new Ajv({ allErrors: true, strict: false });
addFormats(ajv);

const validateBlueprintSchema = ajv.compile(readJson('content/schema/blueprint.schema.json'));
const validateModuleSchema = ajv.compile(readJson('content/schema/module.schema.json'));
const validateUiSchema = ajv.compile(readJson('content/schema/ui.schema.json'));

const allUrls = new Map(); // url -> Set(scopes)
function registerUrl(url, scope) {
  if (!url) return;
  if (!allUrls.has(url)) allUrls.set(url, new Set());
  allUrls.get(url).add(scope);
}

// ---------- 1. Validate Blueprint ----------

let blueprint = null;
const blueprintById = new Map();
const blueprintPath = path.join(ROOT, 'content/blueprint.yaml');

if (fs.existsSync(blueprintPath)) {
  const rawBlueprint = fs.readFileSync(blueprintPath, 'utf8');
  checkCommercialIsolation(rawBlueprint, 'blueprint.yaml');
  blueprint = readYaml('content/blueprint.yaml');

  if (!validateBlueprintSchema(blueprint)) {
    for (const err of validateBlueprintSchema.errors) {
      addError('blueprint.yaml', `Schema error at ${err.instancePath || '/'}: ${err.message}`);
    }
  } else {
    stats.blueprintScenarios = blueprint.scenarios.length;
    const audienceCounts = {
      'general-workplace': 0,
      'education-research': 0,
      'independent-agent': 0,
    };
    const moduleCounts = {};

    for (const s of blueprint.scenarios) {
      if (blueprintById.has(s.id)) {
        addError('blueprint.yaml', `Duplicate scenario id: ${s.id}`);
      }
      blueprintById.set(s.id, s);
      if (!s.id.startsWith(`${s.module}-`)) {
        addError('blueprint.yaml', `Scenario ${s.id} prefix does not match module ${s.module}`);
      }
      audienceCounts[s.audience]++;
      moduleCounts[s.module] = (moduleCounts[s.module] || 0) + 1;
      registerUrl(s.grounded_in.url, `blueprint:${s.id}`);
    }

    for (const m of blueprint.modules) {
      checkSchoolSelfRef(m.title_en, `blueprint:${m.id}.title_en`);
      checkSchoolSelfRef(m.title_zh_hant, `blueprint:${m.id}.title_zh_hant`);
      if ((moduleCounts[m.id] || 0) !== 10) {
        addError('blueprint.yaml', `Module ${m.id} has ${moduleCounts[m.id] || 0} scenarios (expected 10)`);
      }
    }

    for (const [aud, bounds] of Object.entries(blueprint.target_distribution)) {
      const c = audienceCounts[aud];
      if (c < bounds.min || c > bounds.max) {
        addError(
          'blueprint.yaml',
          `Audience "${aud}" count is ${c}, outside allowed range [${bounds.min}, ${bounds.max}]`
        );
      }
    }
  }
} else {
  addWarning('blueprint.yaml', 'File not found yet (expected before Phase 1 completion).');
}

// ---------- 2. Validate UI Dictionaries ----------

const LOCALES = ['en', 'zh-Hant'];
const uiByLocale = {};

for (const locale of LOCALES) {
  const rel = `content/locales/${locale}/ui.json`;
  const full = path.join(ROOT, rel);
  if (!fs.existsSync(full)) {
    addError(rel, 'Missing UI dictionary.');
    continue;
  }
  const ui = readJson(rel);
  uiByLocale[locale] = ui;

  if (!validateUiSchema(ui)) {
    for (const err of validateUiSchema.errors) {
      addError(rel, `Schema error at ${err.instancePath || '/'}: ${err.message}`);
    }
  }
  if (ui.locale !== locale) {
    addError(rel, `locale field "${ui.locale}" does not match directory "${locale}"`);
  }

  // Editorial + self-ref checks on UI strings
  const walkUi = (obj, prefix) => {
    for (const [k, v] of Object.entries(obj)) {
      const p = prefix ? `${prefix}.${k}` : k;
      if (typeof v === 'string') {
        checkEditorialText(v, locale, `${rel}:${p}`);
        if (p.startsWith('brand.') || p.startsWith('hero.') || p.startsWith('footer.')) {
          checkSchoolSelfRef(v, `${rel}:${p}`);
        }
      } else if (v && typeof v === 'object') {
        walkUi(v, p);
      }
    }
  };
  walkUi(ui, '');
}

// ---------- 3. Validate Localized Modules & Bilingual Parity ----------

function listModuleFiles(locale) {
  const dir = path.join(ROOT, `content/locales/${locale}/modules`);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .sort();
}

const enFiles = listModuleFiles('en');
const zhFiles = listModuleFiles('zh-Hant');

if (enFiles.join(',') !== zhFiles.join(',')) {
  addError('bilingual', `Module file mismatch: en=[${enFiles.join(', ')}] vs zh-Hant=[${zhFiles.join(', ')}]`);
}

for (const file of enFiles) {
  if (!zhFiles.includes(file)) continue;
  const enRel = `content/locales/en/modules/${file}`;
  const zhRel = `content/locales/zh-Hant/modules/${file}`;
  const modEn = readJson(enRel);
  const modZh = readJson(zhRel);

  // Global raw text commercial isolation
  checkCommercialIsolation(fs.readFileSync(path.join(ROOT, enRel), 'utf8'), enRel);
  checkCommercialIsolation(fs.readFileSync(path.join(ROOT, zhRel), 'utf8'), zhRel);

  // Schema checks
  for (const [rel, mod, locale] of [
    [enRel, modEn, 'en'],
    [zhRel, modZh, 'zh-Hant'],
  ]) {
    if (!validateModuleSchema(mod)) {
      for (const err of validateModuleSchema.errors) {
        addError(rel, `Schema error at ${err.instancePath || '/'}: ${err.message}`);
      }
    }
    if (mod.locale !== locale) {
      addError(rel, `locale "${mod.locale}" does not match directory "${locale}"`);
    }

    // Institutional self-reference checks on module headers
    checkSchoolSelfRef(mod.title, `${rel}:title`);
    checkSchoolSelfRef(mod.subtitle, `${rel}:subtitle`);
    checkSchoolSelfRef(mod.stamp?.label || '', `${rel}:stamp.label`);

    // Editorial layer linting ONLY (material raw text exempted)
    checkEditorialText(mod.title, locale, `${rel}:title`);
    checkEditorialText(mod.subtitle, locale, `${rel}:subtitle`);
    if (mod.disclaimer) checkEditorialText(mod.disclaimer, locale, `${rel}:disclaimer`);
    checkEditorialText(mod.briefing?.lead, locale, `${rel}:briefing.lead`);
    checkEditorialText(mod.briefing?.key_takeaway, locale, `${rel}:briefing.key_takeaway`);
    for (const [idx, sec] of (mod.briefing?.sections || []).entries()) {
      checkEditorialText(sec.heading, locale, `${rel}:briefing.sections[${idx}].heading`);
      checkEditorialText(sec.body, locale, `${rel}:briefing.sections[${idx}].body`);
    }
    checkEditorialText(mod.checklist?.title, locale, `${rel}:checklist.title`);
    checkEditorialText(mod.checklist?.intro, locale, `${rel}:checklist.intro`);
    for (const item of mod.checklist?.items || []) {
      checkEditorialText(item.action, locale, `${rel}:checklist.${item.id}.action`);
      checkEditorialText(item.why, locale, `${rel}:checklist.${item.id}.why`);
    }

    // Psychometric tracking per module & locale
    let choiceCount = 0;
    let correctIsLongestCount = 0;
    const answerPosCounts = { a: 0, b: 0, c: 0, d: 0 };
    let highlightCount = 0;
    const flawedPosCounts = {};
    let edgeFlawCount = 0;

    for (const s of mod.scenarios || []) {
      const sp = `${rel}:${s.id}`;
      checkEditorialText(s.title, locale, `${sp}.title`);
      checkEditorialText(s.context, locale, `${sp}.context`);
      checkEditorialText(s.question, locale, `${sp}.question`);
      checkEditorialText(s.explanation, locale, `${sp}.explanation`);
      for (const [vi, step] of (s.verification_steps || []).entries()) {
        checkEditorialText(step, locale, `${sp}.verification_steps[${vi}]`);
      }

      registerUrl(s.grounded_in?.url, `${sp}.grounded_in`);
      for (const [ri, ref] of (s.references || []).entries()) {
        registerUrl(ref.url, `${sp}.references[${ri}]`);
      }

      if (s.drill_type === 'highlight-flag') {
        highlightCount++;
        const segs = s.material?.segments || [];
        const flawed = segs.filter((g) => g.is_flawed).length;
        const sound = segs.length - flawed;
        if (flawed < 1 || sound < 1) {
          addError(sp, `highlight-flag must have >=1 flawed and >=1 sound segment (got flawed=${flawed}, sound=${sound})`);
        }
        segs.forEach((g, idx) => {
          if (g.is_flawed) {
            flawedPosCounts[idx] = (flawedPosCounts[idx] || 0) + 1;
            if (idx === 0 || idx === segs.length - 1) edgeFlawCount++;
          }
          // note is editorial; g.text is material (exempt!)
          checkEditorialText(g.note, locale, `${sp}.${g.id}.note`);
        });
      }

      if (s.drill_type === 'redact-lab') {
        const blks = s.material?.blocks || [];
        const sensitive = blks.filter((b) => b.must_redact).length;
        const safe = blks.length - sensitive;
        if (sensitive < 2 || safe < 1) {
          addError(sp, `redact-lab must have >=2 sensitive and >=1 safe block (got sensitive=${sensitive}, safe=${safe})`);
        }
        for (const b of blks) {
          checkEditorialText(b.note, locale, `${sp}.${b.id}.note`);
        }
        checkEditorialText(s.material?.safe_rewrite_prompt, locale, `${sp}.safe_rewrite_prompt`);
      }

      if (s.drill_type === 'scenario-triage' || s.drill_type === 'framing-diff') {
        choiceCount++;
        const opts = s.options || [];
        const correctOpts = opts.filter((o) => o.is_correct);
        if (correctOpts.length !== 1) {
          addError(sp, `Choice drill must have exactly 1 correct option (got ${correctOpts.length})`);
        } else {
          answerPosCounts[correctOpts[0].id]++;
        }

        const lengths = opts.map((o) => ({
          id: o.id,
          is_correct: o.is_correct,
          len: measureOptionLength(o.text, locale),
        }));
        const maxLen = Math.max(...lengths.map((x) => x.len));
        const minLen = Math.min(...lengths.map((x) => x.len));
        const ratio = minLen > 0 ? maxLen / minLen : 99;
        if (ratio > 1.8) {
          addError(
            sp,
            `Option length ratio ${ratio.toFixed(2)} exceeds 1.80 (${lengths.map((x) => `${x.id}:${x.len}`).join(', ')})`
          );
        }

        const longestIds = lengths.filter((x) => x.len === maxLen).map((x) => x.id);
        if (correctOpts.length === 1 && longestIds.length === 1 && longestIds[0] === correctOpts[0].id) {
          correctIsLongestCount++;
        }

        const absRx = locale === 'zh-Hant' ? ZH_CHEAP_ABSOLUTE : EN_CHEAP_ABSOLUTE;
        for (const o of opts) {
          checkEditorialText(o.text, locale, `${sp}.options.${o.id}.text`);
          checkEditorialText(o.feedback, locale, `${sp}.options.${o.id}.feedback`);
          if (!o.is_correct && absRx.test(o.text)) {
            addError(sp, `Cheap absolute-word giveaway in distractor ${o.id}: "${o.text}"`);
          }
        }
      }
    }

    if (choiceCount > 0) {
      const longestRatio = correctIsLongestCount / choiceCount;
      if (longestRatio > 0.35) {
        addError(
          rel,
          `Correct option is strictly longest in ${correctIsLongestCount}/${choiceCount} (${(longestRatio * 100).toFixed(1)}%), exceeding 35% cap`
        );
      }
      const maxPerPos = Math.max(2, Math.ceil(choiceCount * 0.4));
      for (const [pos, cnt] of Object.entries(answerPosCounts)) {
        if (cnt > maxPerPos) {
          addError(rel, `Answer position "${pos}" used ${cnt}/${choiceCount} times (max allowed ${maxPerPos})`);
        }
      }
    }

    if (highlightCount >= 3) {
      for (const [idx, cnt] of Object.entries(flawedPosCounts)) {
        if (cnt / highlightCount >= 0.8) {
          addError(
            rel,
            `Highlight-flag position bias: segment index ${idx} is flawed in ${cnt}/${highlightCount} drills (>=80%)`
          );
        }
      }
      if (edgeFlawCount === 0) {
        addError(rel, `Highlight-flag edge bias: first and last segments are never flawed across ${highlightCount} drills`);
      }
    }
  }

  // Bilingual 100% structural alignment & blueprint cross-check
  stats.modulesChecked++;
  const pairScope = `parity:${file}`;
  if (modEn.id !== modZh.id) addError(pairScope, `id mismatch: ${modEn.id} vs ${modZh.id}`);
  if (modEn.slug !== modZh.slug) addError(pairScope, `slug mismatch: ${modEn.slug} vs ${modZh.slug}`);
  if (modEn.stamp.code !== modZh.stamp.code) addError(pairScope, 'stamp.code mismatch');
  if (modEn.checklist.items.length !== modZh.checklist.items.length) {
    addError(pairScope, 'checklist length mismatch');
  } else {
    for (let i = 0; i < modEn.checklist.items.length; i++) {
      if (modEn.checklist.items[i].id !== modZh.checklist.items[i].id) {
        addError(pairScope, `checklist item ${i} id mismatch`);
      }
    }
  }

  if (modEn.scenarios.length !== modZh.scenarios.length) {
    addError(pairScope, 'scenario count mismatch');
  } else {
    for (let i = 0; i < modEn.scenarios.length; i++) {
      const se = modEn.scenarios[i];
      const sz = modZh.scenarios[i];
      stats.scenariosChecked++;

      for (const k of ['id', 'drill_type', 'audience', 'difficulty']) {
        if (se[k] !== sz[k]) addError(pairScope, `Scenario ${se.id} "${k}" mismatch: ${se[k]} vs ${sz[k]}`);
      }
      if (se.grounded_in.url !== sz.grounded_in.url) {
        addError(pairScope, `Scenario ${se.id} grounded_in.url mismatch`);
      }

      // Cross-check against blueprint
      if (blueprintById.size > 0) {
        const bp = blueprintById.get(se.id);
        if (!bp) {
          addError(pairScope, `Scenario ${se.id} missing from content/blueprint.yaml`);
        } else {
          if (bp.module !== modEn.id) addError(pairScope, `Scenario ${se.id} module mismatch vs blueprint`);
          if (bp.audience !== se.audience) addError(pairScope, `Scenario ${se.id} audience mismatch vs blueprint`);
          if (bp.drill_type !== se.drill_type) addError(pairScope, `Scenario ${se.id} drill_type mismatch vs blueprint`);
          if (bp.grounded_in.url !== se.grounded_in.url) {
            addError(pairScope, `Scenario ${se.id} grounded_in.url mismatch vs blueprint`);
          }
        }
      }

      if (se.drill_type === 'highlight-flag') {
        const ge = se.material.segments;
        const gz = sz.material.segments;
        if (ge.length !== gz.length) {
          addError(pairScope, `${se.id} highlight-flag segment count mismatch (${ge.length} vs ${gz.length})`);
        } else {
          for (let j = 0; j < ge.length; j++) {
            if (ge[j].id !== gz[j].id || ge[j].is_flawed !== gz[j].is_flawed) {
              addError(pairScope, `${se.id} segment ${j} id/is_flawed mismatch`);
            }
          }
        }
      }

      if (se.drill_type === 'redact-lab') {
        const be = se.material.blocks;
        const bz = sz.material.blocks;
        if (be.length !== bz.length) {
          addError(pairScope, `${se.id} redact-lab block count mismatch`);
        } else {
          for (let j = 0; j < be.length; j++) {
            if (be[j].id !== bz[j].id || be[j].must_redact !== bz[j].must_redact) {
              addError(pairScope, `${se.id} block ${j} id/must_redact mismatch`);
            }
          }
        }
      }

      if (se.drill_type === 'scenario-triage' || se.drill_type === 'framing-diff') {
        for (let j = 0; j < 4; j++) {
          if (se.options[j].id !== sz.options[j].id || se.options[j].is_correct !== sz.options[j].is_correct) {
            addError(pairScope, `${se.id} option ${j} id/is_correct mismatch`);
          }
        }
      }
    }
  }
}

// ---------- 4. Public Docs No-AI-Authoring & Isolation Check ----------

const PUBLIC_AI_AUTHORING_PATTERNS = [
  /AI\s*協助製作|AI\s*輔助撰寫|跨模型盲測|LLM\s*起草/i,
  /\b(AI-assisted authoring|generated with AI|drafted by (an )?LLM|cross-model blind test)\b/i,
];

function checkPublicDocs() {
  const candidates = [
    'README.md',
    'README.zh-Hant.md',
    'CITATION.cff',
    'datasets/README.md',
    'PRIVACY.md',
    'GOVERNANCE.md',
    'CONTRIBUTING.md',
    'SECURITY.md',
    'CODE_OF_CONDUCT.md',
  ];
  const docsDir = path.join(ROOT, 'docs');
  if (fs.existsSync(docsDir)) {
    for (const f of fs.readdirSync(docsDir)) {
      if (f.endsWith('.md')) candidates.push(`docs/${f}`);
    }
  }
  for (const rel of candidates) {
    const full = path.join(ROOT, rel);
    if (!fs.existsSync(full)) continue;
    const text = fs.readFileSync(full, 'utf8');
    checkCommercialIsolation(text, rel);
    for (const rx of PUBLIC_AI_AUTHORING_PATTERNS) {
      const m = text.match(rx);
      if (m) addError(rel, `Public doc must not disclose AI authoring / internal cross-model checks: matched "${m[0]}"`);
    }
  }
}
checkPublicDocs();

// ---------- 5. Optional Live URL Verification ----------

async function probeUrl(url) {
  const headers = {
    'User-Agent':
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  };
  const attempt = async (method) => {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 12000);
    try {
      const res = await fetch(url, { method, redirect: 'follow', headers, signal: ctrl.signal });
      return { ok: res.ok, status: res.status };
    } finally {
      clearTimeout(timer);
    }
  };

  try {
    const head = await attempt('HEAD');
    if (head.ok) return head;
    if (head.status === 405 || head.status === 403 || head.status === 400 || head.status === 501) {
      return await attempt('GET');
    }
    return head;
  } catch {
    try {
      return await attempt('GET');
    } catch (err) {
      return { ok: false, status: 0, error: err?.name === 'AbortError' ? 'TIMEOUT' : err?.message || 'FETCH_ERROR' };
    }
  }
}

async function runUrlChecks() {
  const entries = [...allUrls.entries()];
  stats.urlsChecked = entries.length;
  const CONCURRENCY = 6;
  let idx = 0;

  async function worker() {
    while (idx < entries.length) {
      const current = entries[idx++];
      const [url, scopes] = current;
      const res = await probeUrl(url);
      const scopeLabel = [...scopes].slice(0, 2).join(', ');
      if (res.ok) continue;
      if (res.status === 403 || res.status === 429) {
        const msg = `Bot-walled HTTP ${res.status} for ${url} (${scopeLabel})`;
        if (STRICT_URLS) addError('url-check', msg);
        else addWarning('url-check', msg);
      } else {
        addError('url-check', `Broken URL (${res.status || res.error}) for ${url} (${scopeLabel})`);
      }
    }
  }

  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, entries.length) }, worker));
}

if (CHECK_URLS && allUrls.size > 0) {
  await runUrlChecks();
}

// ---------- Report ----------

console.log('=== PassForAI Passport Gate 1 Validation ===');
console.log(
  `Blueprint scenarios: ${stats.blueprintScenarios} | Modules checked: ${stats.modulesChecked} | Bilingual scenario pairs: ${stats.scenariosChecked} | URLs checked: ${stats.urlsChecked}`
);

if (warnings.length > 0) {
  console.log(`\nWARNINGS (${warnings.length}):`);
  for (const w of warnings) console.log(`  ! ${w}`);
}

if (errors.length > 0) {
  console.error(`\nERRORS (${errors.length}):`);
  for (const e of errors) console.error(`  x ${e}`);
  process.exit(1);
}

console.log('\nPASS: 0 errors.');
