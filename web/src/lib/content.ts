import fs from 'node:fs';
import path from 'node:path';

export type Locale = 'en' | 'zh-Hant';
export type AccentToken = 'ocean' | 'teal' | 'amber' | 'coral';

export interface GroundedIn {
  event: string;
  url: string;
  verified_at: string;
}

export interface ReferenceLink {
  title: string;
  url: string;
  verified_at: string;
}

export interface HighlightSegment {
  id: string;
  text: string;
  is_flawed: boolean;
  flaw_type?: string;
  note: string;
}

export interface RedactBlock {
  id: string;
  text: string;
  must_redact: boolean;
  risk_category?: string;
  note: string;
}

export interface FramingVariant {
  label: string;
  user_prompt: string;
  ai_reply: string;
}

export interface DrillOption {
  id: 'a' | 'b' | 'c' | 'd';
  text: string;
  is_correct: boolean;
  feedback: string;
}

export interface ScenarioData {
  id: string;
  drill_type: 'highlight-flag' | 'redact-lab' | 'framing-diff' | 'scenario-triage';
  audience: 'general-workplace' | 'education-research' | 'independent-agent';
  difficulty: 'core' | 'applied' | 'advanced';
  unesco_dimensions: string[];
  title: string;
  context: string;
  question: string;
  material: {
    source_origin: 'observed-model-output' | 'illustrated-composite';
    source_note: string;
    format?: string;
    header?: string;
    excerpt?: string;
    segments?: HighlightSegment[];
    blocks?: RedactBlock[];
    safe_rewrite_prompt?: string;
    variant_a?: FramingVariant;
    variant_b?: FramingVariant;
  };
  options?: DrillOption[];
  explanation: string;
  verification_steps: string[];
  grounded_in: GroundedIn;
  references: ReferenceLink[];
}

export interface ModuleData {
  id: string;
  slug: string;
  locale: Locale;
  version: string;
  license: string;
  title: string;
  subtitle: string;
  disclaimer?: string;
  stamp: {
    code: string;
    label: string;
    accent_token: AccentToken;
    pass_threshold_percent: number;
  };
  unesco_alignment: string[];
  briefing: {
    reading_minutes: number;
    lead: string;
    sections: Array<{ heading: string; body: string }>;
    key_takeaway: string;
  };
  checklist: {
    title: string;
    intro: string;
    items: Array<{ id: string; action: string; why: string }>;
  };
  scenarios: ScenarioData[];
}

export interface UiDict {
  locale: Locale;
  brand: {
    name: string;
    organization: string;
    tagline: string;
    self_assessment_notice: string;
  };
  nav: {
    modules: string;
    my_passport: string;
    checklists: string;
    offline_kit: string;
    main_site: string;
  };
  hero: {
    headline: string;
    summary: string;
    primary_cta: string;
    secondary_cta: string;
  };
  passport: {
    title: string;
    export_json: string;
    import_json: string;
    print_record: string;
    reset_progress: string;
    offline_storage_fallback: string;
  };
  drill: {
    submit: string;
    next: string;
    retry: string;
    show_steps: string;
    grounded_in_label: string;
    references_label: string;
    source_observed: string;
    source_illustrated: string;
  };
  footer: {
    license_note: string;
    privacy_note: string;
    github_label: string;
    zenodo_label: string;
  };
}

const CONTENT_ROOT = path.resolve(process.cwd(), '../content/locales');

export function loadUi(locale: Locale): UiDict {
  const file = path.join(CONTENT_ROOT, locale, 'ui.json');
  return JSON.parse(fs.readFileSync(file, 'utf8')) as UiDict;
}

export function loadModules(locale: Locale): ModuleData[] {
  const dir = path.join(CONTENT_ROOT, locale, 'modules');
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .sort()
    .map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')) as ModuleData);
}

export function localePrefix(locale: Locale): string {
  return locale === 'zh-Hant' ? '/passport/zh' : '/passport';
}

export function drillTypeLabel(type: ScenarioData['drill_type'], locale: Locale): string {
  const zh = locale === 'zh-Hant';
  switch (type) {
    case 'highlight-flag':
      return zh ? '標記錯誤' : 'Highlight & Flag';
    case 'redact-lab':
      return zh ? '隱私遮蔽' : 'Redaction Lab';
    case 'framing-diff':
      return zh ? '提問對照' : 'Framing Diff';
    case 'scenario-triage':
      return zh ? '情境判斷' : 'Scenario Triage';
  }
}

export function audienceLabel(aud: ScenarioData['audience'], locale: Locale): string {
  const zh = locale === 'zh-Hant';
  switch (aud) {
    case 'general-workplace':
      return zh ? '日常與職場' : 'Everyday & Workplace';
    case 'education-research':
      return zh ? '教育與研究' : 'Education & Research';
    case 'independent-agent':
      return zh ? '獨立工作與 Agent' : 'Independent & Agents';
  }
}
