# Contributing to PassForAI Passport

We welcome factual corrections, accessibility improvements, new real-world case suggestions, and community translations into additional languages.

## Ways to Contribute

1. **Report a factual error, dead link, or bias**: Open an issue with the scenario ID (for example `m01-s03`), the primary source link, and a concise explanation.
2. **Suggest a new real-world scenario**: Every scenario must be grounded in a publicly documented real-world event, court record, security advisory, or peer-reviewed study (`grounded_in.url` + `verified_at`).
3. **Add a new language translation**: Copy the structure of `content/locales/en/` into `content/locales/<bcp47-code>/` and translate naturally for native readers rather than word-for-word literal translation.
4. **Improve code or accessibility**: Open a pull request against `web/` or `scripts/` while preserving WCAG 2.2 AA keyboard navigation and zero external tracking dependencies.

## Local Validation Before Opening a PR

```bash
npm install
npm run validate
npm run validate:urls
```

All pull requests must pass schema validation, bilingual key parity, and editorial formatting checks with zero errors.

## Developer Certificate of Origin (DCO)

To keep ownership and licensing clean for global reuse under `MIT` and `CC BY 4.0`, every commit must include a DCO sign-off line (`git commit -s`):

```text
Signed-off-by: Your Name <your.email@example.com>
```

By signing off, you certify that you have the right to submit the contribution under this repository's open licenses (`MIT` for code and `CC BY 4.0` for content).

## Community Contact

Questions before opening a PR? Reach out to `hello@passforai.org`.
