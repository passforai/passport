#!/usr/bin/env python3
"""
Build PassForAI Passport Educator & Workshop Kit:
  - dist/educator-kit/en/student-workbook.md
  - dist/educator-kit/en/educator-guide-with-answers.md
  - dist/educator-kit/zh-Hant/student-workbook.md
  - dist/educator-kit/zh-Hant/educator-guide-with-answers.md
  - dist/educator-kit/passforai-passport-en.epub (valid EPUB 3)
  - dist/educator-kit/passforai-passport-zh-Hant.epub (valid EPUB 3)
  - dist/passforai-passport-educator-kit-v1.0.0.zip
"""

import html
import json
import shutil
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONTENT_DIR = ROOT / "content" / "locales"
DIST_DIR = ROOT / "dist"
KIT_DIR = DIST_DIR / "educator-kit"


def load_modules(locale: str) -> list[dict]:
    mod_dir = CONTENT_DIR / locale / "modules"
    files = sorted(mod_dir.glob("*.json"))
    return [json.loads(f.read_text(encoding="utf-8")) for f in files]


def render_markdown(modules: list[dict], locale: str, include_answers: bool) -> str:
    is_zh = locale == "zh-Hant"
    title = (
        "PassForAI 通行護照：教師詳解與查核手冊"
        if (is_zh and include_answers)
        else "PassForAI 通行護照：學員練習題本"
        if is_zh
        else "PassForAI Passport: Educator Guide & Answer Key"
        if include_answers
        else "PassForAI Passport: Learner Workbook"
    )
    lines = [
        f"# {title}",
        "",
        f"> License: CC BY 4.0 | Copyright PassForAI Foundation | https://passforai.org/passport/",
        "",
    ]
    if is_zh:
        lines.append("> 本手冊為開放教育資源，可自由列印、翻譯與用於課堂或工作坊，僅需標示出處 PassForAI Foundation。")
    else:
        lines.append("> Open Educational Resource (CC BY 4.0). Free to print, adapt, and reuse for workshops and classrooms with attribution to PassForAI Foundation.")
    lines.append("")

    for idx, mod in enumerate(modules, 1):
        lines.append(f"---")
        lines.append(f"## {idx:02d}. {mod['title']}")
        lines.append("")
        lines.append(mod["subtitle"])
        lines.append("")
        if mod.get("disclaimer"):
            lines.append(f"> {mod['disclaimer']}")
            lines.append("")

        # Briefing
        lines.append(f"### {'三分鐘導讀' if is_zh else 'Briefing'}")
        lines.append("")
        lines.append(mod["briefing"]["lead"])
        lines.append("")
        for sec in mod["briefing"]["sections"]:
            lines.append(f"#### {sec['heading']}")
            lines.append("")
            lines.append(sec["body"])
            lines.append("")
        lines.append(f"**{'一句重點' if is_zh else 'Key point'}:** {mod['briefing']['key_takeaway']}")
        lines.append("")

        # Scenarios
        lines.append(f"### {'案例練習' if is_zh else 'Case Scenarios'}")
        lines.append("")
        for s_idx, s in enumerate(mod["scenarios"], 1):
            lines.append(f"#### {s['id'].upper()} — {s['title']}")
            lines.append("")
            lines.append(s["context"])
            lines.append("")
            lines.append(f"**{'任務' if is_zh else 'Task'}:** {s['question']}")
            lines.append("")
            mat = s["material"]
            if s["drill_type"] == "highlight-flag":
                for g in mat["segments"]:
                    lines.append(f"- `[{g['id']}]` {g['text']}")
                lines.append("")
            elif s["drill_type"] == "redact-lab":
                for b in mat["blocks"]:
                    lines.append(f"- `[{b['id']}]` {b['text']}")
                lines.append("")
            elif s["drill_type"] == "framing-diff":
                va, vb = mat["variant_a"], mat["variant_b"]
                lines.append(f"**{va['label']}**")
                lines.append(f"- Prompt: {va['user_prompt']}")
                lines.append(f"- Output: {va['ai_reply']}")
                lines.append("")
                lines.append(f"**{vb['label']}**")
                lines.append(f"- Prompt: {vb['user_prompt']}")
                lines.append(f"- Output: {vb['ai_reply']}")
                lines.append("")
            elif s["drill_type"] == "scenario-triage" and mat.get("excerpt"):
                lines.append(f"> {mat['excerpt'].replace(chr(10), chr(10) + '> ')}")
                lines.append("")

            if s.get("options"):
                for o in s["options"]:
                    lines.append(f"- **({o['id'].upper()})** {o['text']}")
                lines.append("")

            if include_answers:
                if s["drill_type"] == "highlight-flag":
                    flawed = [g["id"] for g in mat["segments"] if g["is_flawed"]]
                    lines.append(f"**{'標準標記' if is_zh else 'Flawed segments'}:** {', '.join(flawed)}")
                    for g in mat["segments"]:
                        mark = "FLAG" if g["is_flawed"] else "OK"
                        lines.append(f"  - `{g['id']}` ({mark}): {g['note']}")
                elif s["drill_type"] == "redact-lab":
                    redacts = [b["id"] for b in mat["blocks"] if b["must_redact"]]
                    lines.append(f"**{'必須遮蔽' if is_zh else 'Must redact'}:** {', '.join(redacts)}")
                    for b in mat["blocks"]:
                        mark = "REDACT" if b["must_redact"] else "KEEP"
                        lines.append(f"  - `{b['id']}` ({mark}): {b['note']}")
                    lines.append(f"  - **{'安全改寫範例' if is_zh else 'Safe rewrite prompt'}:** {mat['safe_rewrite_prompt']}")
                elif s.get("options"):
                    correct = next(o for o in s["options"] if o["is_correct"])
                    lines.append(f"**{'正確答案' if is_zh else 'Answer'}:** ({correct['id'].upper()})")
                    for o in s["options"]:
                        lines.append(f"  - ({o['id'].upper()}): {o['feedback']}")
                lines.append("")
                lines.append(f"**{'解析' if is_zh else 'Explanation'}:** {s['explanation']}")
                lines.append("")
                lines.append(f"**{'查證步驟' if is_zh else 'Verification steps'}:**")
                for step in s["verification_steps"]:
                    lines.append(f"1. {step}")
                lines.append("")
                lines.append(
                    f"**{'案例出處' if is_zh else 'Documented case'}:** {s['grounded_in']['event']} ({s['grounded_in']['url']})"
                )
                lines.append("")

        # Checklist
        lines.append(f"### {mod['checklist']['title']}")
        lines.append("")
        lines.append(mod["checklist"]["intro"])
        lines.append("")
        for item in mod["checklist"]["items"]:
            lines.append(f"- [ ] **{item['action']}** ({item['why']})")
        lines.append("")

    return "\n".join(lines)


def build_epub(modules: list[dict], locale: str, out_path: Path) -> None:
    is_zh = locale == "zh-Hant"
    book_title = "PassForAI 通行護照：AI 查核練習手冊" if is_zh else "PassForAI Passport: Open AI Verification Handbook"
    lang_tag = "zh-Hant" if is_zh else "en"
    uid = f"urn:passforai:passport:v1.0.0:{locale}"

    chapters = []
    for idx, mod in enumerate(modules, 1):
        fname = f"ch{idx:02d}.xhtml"
        esc = html.escape
        body_parts = [
            f"<h1>{idx:02d}. {esc(mod['title'])}</h1>",
            f"<p class='sub'>{esc(mod['subtitle'])}</p>",
        ]
        if mod.get("disclaimer"):
            body_parts.append(f"<p class='note'>{esc(mod['disclaimer'])}</p>")
        body_parts.append(f"<h2>{'三分鐘導讀' if is_zh else 'Briefing'}</h2>")
        body_parts.append(f"<p>{esc(mod['briefing']['lead'])}</p>")
        for sec in mod["briefing"]["sections"]:
            body_parts.append(f"<h3>{esc(sec['heading'])}</h3>")
            body_parts.append(f"<p>{esc(sec['body'])}</p>")
        body_parts.append(f"<p class='takeaway'><strong>{'一句重點' if is_zh else 'Key point'}:</strong> {esc(mod['briefing']['key_takeaway'])}</p>")

        body_parts.append(f"<h2>{esc(mod['checklist']['title'])}</h2>")
        body_parts.append(f"<p>{esc(mod['checklist']['intro'])}</p><ul>")
        for item in mod["checklist"]["items"]:
            body_parts.append(f"<li><strong>{esc(item['action'])}</strong> {esc(item['why'])}</li>")
        body_parts.append("</ul>")

        body_parts.append(f"<h2>{'實戰案例與解析' if is_zh else 'Scenarios & Verification Notes'}</h2>")
        for s in mod["scenarios"]:
            body_parts.append(f"<h3>{esc(s['id'].upper())}: {esc(s['title'])}</h3>")
            body_parts.append(f"<p>{esc(s['context'])}</p>")
            body_parts.append(f"<p><strong>{'任務' if is_zh else 'Task'}:</strong> {esc(s['question'])}</p>")
            mat = s["material"]
            if s["drill_type"] == "highlight-flag" and mat.get("segments"):
                body_parts.append("<ul>")
                for seg in mat["segments"]:
                    tag = " [FLAG]" if seg["is_flawed"] else " [OK]"
                    body_parts.append(f"<li><strong>{esc(seg['id'])}{tag}:</strong> {esc(seg['text'])}</li>")
                body_parts.append("</ul>")
            elif s["drill_type"] == "redact-lab" and mat.get("blocks"):
                body_parts.append("<ul>")
                for blk in mat["blocks"]:
                    tag = " [REDACT]" if blk["must_redact"] else " [KEEP]"
                    body_parts.append(f"<li><strong>{esc(blk['id'])}{tag}:</strong> {esc(blk['text'])}</li>")
                body_parts.append("</ul>")
                if mat.get("safe_rewrite_prompt"):
                    body_parts.append(f"<p class='note'><strong>{'安全改寫範例' if is_zh else 'Safe rewrite'}:</strong> {esc(mat['safe_rewrite_prompt'])}</p>")
            elif s["drill_type"] == "framing-diff" and mat.get("variant_a") and mat.get("variant_b"):
                for v in (mat["variant_a"], mat["variant_b"]):
                    body_parts.append(f"<p class='note'><strong>{esc(v['label'])}:</strong> {esc(v['user_prompt'])} / {esc(v['ai_reply'])}</p>")
            elif s["drill_type"] == "scenario-triage" and mat.get("excerpt"):
                body_parts.append(f"<p class='note'>{esc(mat['excerpt'])}</p>")
            if s.get("options"):
                body_parts.append("<ul>")
                for o in s["options"]:
                    tag = " [✓]" if o["is_correct"] else ""
                    body_parts.append(f"<li><strong>({esc(o['id'].upper())}){tag}</strong> {esc(o['text'])}</li>")
                body_parts.append("</ul>")
            body_parts.append(f"<p><strong>{'解析' if is_zh else 'Explanation'}:</strong> {esc(s['explanation'])}</p>")
            body_parts.append(f"<p class='anchor'><strong>{'案例出處' if is_zh else 'Documented case'}:</strong> {esc(s['grounded_in']['event'])}</p>")

        xhtml = f"""<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xml:lang="{lang_tag}" lang="{lang_tag}">
<head>
  <meta charset="UTF-8" />
  <title>{esc(mod['title'])}</title>
  <link rel="stylesheet" type="text/css" href="style.css" />
</head>
<body>
{''.join(body_parts)}
</body>
</html>
"""
        chapters.append((fname, f"{idx:02d}. {mod['title']}", xhtml))

    css = """body { font-family: sans-serif; line-height: 1.7; color: #141518; margin: 1.2em; }
h1 { font-size: 1.5em; border-bottom: 1px solid #ccc; padding-bottom: 0.3em; }
h2 { font-size: 1.2em; margin-top: 1.4em; color: #005f94; }
h3 { font-size: 1.05em; margin-top: 1.1em; }
.sub { color: #4e535f; }
.takeaway, .note { background: #f2f1ec; padding: 0.7em 1em; border-left: 3px solid #0077b6; }
.anchor { font-size: 0.9em; color: #4e535f; }
"""

    nav_items = "\n".join(f'      <li><a href="{fn}">{html.escape(label)}</a></li>' for fn, label, _ in chapters)
    nav_xhtml = f"""<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="{lang_tag}" lang="{lang_tag}">
<head><meta charset="UTF-8" /><title>{html.escape(book_title)}</title></head>
<body>
  <nav epub:type="toc" id="toc">
    <h1>{html.escape(book_title)}</h1>
    <ol>
{nav_items}
    </ol>
  </nav>
</body>
</html>
"""

    manifest_items = "\n".join(
        f'    <item id="ch{i:02d}" href="{fn}" media-type="application/xhtml+xml"/>'
        for i, (fn, _, _) in enumerate(chapters, 1)
    )
    spine_items = "\n".join(f'    <itemref idref="ch{i:02d}"/>' for i in range(1, len(chapters) + 1))

    opf = f"""<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="pub-id">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:identifier id="pub-id">{uid}</dc:identifier>
    <dc:title>{html.escape(book_title)}</dc:title>
    <dc:creator>PassForAI Foundation</dc:creator>
    <dc:language>{lang_tag}</dc:language>
    <dc:rights>Creative Commons Attribution 4.0 International (CC BY 4.0)</dc:rights>
    <meta property="dcterms:modified">2026-12-20T00:00:00Z</meta>
  </metadata>
  <manifest>
    <item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>
    <item id="css" href="style.css" media-type="text/css"/>
{manifest_items}
  </manifest>
  <spine>
{spine_items}
  </spine>
</package>
"""

    container_xml = """<?xml version="1.0" encoding="UTF-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles>
    <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
  </rootfiles>
</container>
"""

    with zipfile.ZipFile(out_path, "w") as zf:
        zf.writestr("mimetype", "application/epub+zip", compress_type=zipfile.ZIP_STORED)
        zf.writestr("META-INF/container.xml", container_xml, compress_type=zipfile.ZIP_DEFLATED)
        zf.writestr("OEBPS/content.opf", opf, compress_type=zipfile.ZIP_DEFLATED)
        zf.writestr("OEBPS/nav.xhtml", nav_xhtml, compress_type=zipfile.ZIP_DEFLATED)
        zf.writestr("OEBPS/style.css", css, compress_type=zipfile.ZIP_DEFLATED)
        for fn, _, xhtml in chapters:
            zf.writestr(f"OEBPS/{fn}", xhtml, compress_type=zipfile.ZIP_DEFLATED)


def main() -> None:
    if KIT_DIR.exists():
        shutil.rmtree(KIT_DIR)
    KIT_DIR.mkdir(parents=True, exist_ok=True)

    for locale in ("en", "zh-Hant"):
        modules = load_modules(locale)
        if not modules:
            continue
        loc_dir = KIT_DIR / locale
        loc_dir.mkdir(parents=True, exist_ok=True)
        (loc_dir / "student-workbook.md").write_text(
            render_markdown(modules, locale, include_answers=False), encoding="utf-8"
        )
        (loc_dir / "educator-guide-with-answers.md").write_text(
            render_markdown(modules, locale, include_answers=True), encoding="utf-8"
        )
        build_epub(modules, locale, KIT_DIR / f"passforai-passport-{locale}.epub")

    shutil.copy2(ROOT / "LICENSE-CONTENT", KIT_DIR / "LICENSE-CONTENT.txt")
    shutil.copy2(ROOT / "PRIVACY.md", KIT_DIR / "PRIVACY.md")

    zip_path = DIST_DIR / "passforai-passport-educator-kit-v1.0.0.zip"
    if zip_path.exists():
        zip_path.unlink()
    with zipfile.ZipFile(zip_path, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        for file_path in sorted(KIT_DIR.rglob("*")):
            if file_path.is_file():
                zf.write(file_path, file_path.relative_to(KIT_DIR))
    print(f"Built educator kit: {zip_path} ({zip_path.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
