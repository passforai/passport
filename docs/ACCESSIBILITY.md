# Accessibility Statement — PassForAI Passport

PassForAI Foundation is committed to keeping PassForAI Passport usable across keyboards, screen readers, mobile touchscreens, low-bandwidth connections, and print workflows.

## Target Standard

- **WCAG 2.2 Level AA** across all interactive web routes (`https://passforai.org/passport/` and `/passport/zh/`) and the single-file offline HTML edition.

## Implemented Measures

1. **Semantic Landmarks & Headings**: Single `<main>` landmark per page, logical `<h1>`–`<h3>` hierarchy, skip-to-content link targeting `<h1 id="main-heading" tabindex="-1">`, and semantic `<nav>`, `<header>`, and `<footer>`.
2. **Keyboard Operability**: All drill segments, redaction toggles, option choices, module tabs, theme controls, and reset dialogs use native `<button>`, `<a>`, and `<dialog>` elements with visible `:focus-visible` outlines (`2px solid`).
3. **Screen Reader Announcements**: Dynamic drill verdicts, clipboard confirmation, and progress import/reset feedback announce through a centralized `aria-live="polite"` region without trapping or stealing focus.
4. **Color Contrast & Non-Color Signals**: Both light and dark color schemes maintain at least 4.5:1 text contrast. Pass/fail and selected states pair borders, background tints, strikethrough styling (in Redaction Lab), and explicit text explanations rather than relying on color alone.
5. **Motion & Touch Targets**: Respects `prefers-reduced-motion: reduce` and provides minimum `44px` tap height on coarse pointers (`@media (pointer: coarse)`).
6. **Print & Offline Parity**: Dedicated `@media print` rules produce clean ink-saving checklists and progress records; EPUB 3 and Markdown editions support assistive readers offline.

## Reporting Barriers

If you encounter an accessibility barrier on any page, drill, or downloadable kit, please open an issue on [github.com/passforai/passport/issues](https://github.com/passforai/passport/issues) or email `hello@passforai.org`.
