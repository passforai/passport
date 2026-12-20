import type { APIRoute } from 'astro';
import { loadModules } from '../lib/content';

export const GET: APIRoute = () => {
  const enMods = loadModules('en');
  const zhMods = loadModules('zh-Hant');

  const lines = [
    '# PassForAI Passport',
    '',
    '> Free, open-source, bilingual (English and Traditional Chinese) public AI literacy program published by PassForAI Foundation (Wyoming public benefit nonprofit corporation).',
    '',
    '- Main site: https://passforai.org/passport/',
    '- Traditional Chinese site: https://passforai.org/passport/zh/',
    '- Source code (MIT): https://github.com/passforai/passport',
    '- Content & datasets (CC BY 4.0): https://huggingface.co/datasets/PassForAI/passport',
    '- Persistent DOI (CERN Zenodo): https://doi.org/10.5281/zenodo.25443281',
    '- Privacy: No login, no personal data collection, local-only browser progress storage.',
    '',
    '## Modules (English)',
    ...enMods.map(
      (m, i) =>
        `- ${String(i + 1).padStart(2, '0')}. [${m.title}](https://passforai.org/passport/modules/${m.slug}/): ${m.subtitle} (${m.scenarios.length} grounded scenarios)`
    ),
    '',
    '## Modules (Traditional Chinese / 繁體中文)',
    ...zhMods.map(
      (m, i) =>
        `- ${String(i + 1).padStart(2, '0')}. [${m.title}](https://passforai.org/passport/zh/modules/${m.slug}/): ${m.subtitle} (${m.scenarios.length} 道案例練習)`
    ),
    '',
    '## Additional Resources',
    '- [Checklists (EN)](https://passforai.org/passport/checklists/)',
    '- [Checklists (ZH-Hant)](https://passforai.org/passport/zh/checklists/)',
    '- [Offline Kit & Datasets (EN)](https://passforai.org/passport/offline/)',
    '- [Offline Kit & Datasets (ZH-Hant)](https://passforai.org/passport/zh/offline/)',
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
