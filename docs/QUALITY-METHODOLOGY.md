# Quality & Verification Methodology

PassForAI Passport is structured as a public verification handbook. Every module and scenario passes four documented checks before release.

## 1. Documented Incident Grounding

Every scenario cites at least one public incident, court order, regulatory notice, security disclosure, or peer-reviewed study in the `grounded_in` field, paired with a primary URL and a `verified_at` date.

- Characters, organizations, and sample snippets inside exercises use realistic composite settings so no private individual or business is unfairly targeted.
- The underlying failure mode must match a documented incident. Scenarios without a verifiable public source are excluded.

## 2. Primary-Source Fact & Link Verification

- Every factual claim inside explanations and checklists is checked against primary registries, official documentation, or peer-reviewed records (such as Crossref, PubMed, CourtListener, PyPI, C2PA, OWASP, and UNESCO frameworks).
- Questions focus on verification habits and risk analysis that stay valid even as product menus change. Product-specific pages are linked externally with `verified_at` dates for annual review.
- Automated link checks verify that referenced sources resolve cleanly prior to every release.

## 3. Assessment Craft & Anti-Cueing Standards

Scenarios test practical judgment instead of vocabulary recall:

- **Plausible distractors**: Incorrect options reflect common workplace mistakes, not throwaway fillers.
- **Balanced option length**: Within each choice drill, option lengths are constrained (`max / min <= 1.8`), and the correct option is strictly the longest in no more than 35% of choice drills per module.
- **Balanced answer positions**: Correct option positions are evenly distributed across choices, and cheap absolute qualifiers are disallowed as distractor giveaways.
- **Objective flaw marking**: Interactive highlighting and redaction drills use pre-segmented, keyboard-accessible units where every marked flaw corresponds to an explicit contradiction or risk verifiable from the provided record.

## 4. Bilingual Native Editing & Annual Maintenance

- English (`en`) and Traditional Chinese (`zh-Hant`) editions are written natively for natural phrasing while enforcing 100% structural alignment through automated schema validation.
- Public feedback, error reports, and bias flags are accepted through GitHub Issue templates and reviewed by PassForAI Foundation maintainers.
- All modules undergo a scheduled annual verification audit using `verified_at` metadata to keep references current.
